// Anomaly rules over county fiscal data. Pure functions: (county, context) -> flag|null
const pct = (a, b) => (b > 0 ? (a / b) * 100 : 0)

function median(xs) {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
function std(xs) {
  if (xs.length < 2) return 0
  const mu = xs.reduce((a, b) => a + b, 0) / xs.length
  return Math.sqrt(xs.reduce((a, b) => a + (b - mu) ** 2, 0) / (xs.length - 1))
}

const SEV = { critical: 0, high: 1, medium: 2 }

// Rule 1 — absorption outlier: execution rate far from peer median
export function absorptionOutlier(county, ctx) {
  const rate = pct(county.total_disbursed, county.total_allocation)
  const peers = ctx.rates.filter((r) => Math.abs(r - ctx.median) < 3 * ctx.sigma)
  const z = ctx.sigma > 0 ? (rate - ctx.median) / ctx.sigma : 0
  if (Math.abs(z) < 2) return null
  const low = rate < ctx.median
  return {
    rule: 'absorption_outlier',
    sev: Math.abs(z) >= 3 ? 'critical' : 'medium',
    title: low ? 'Chronically low absorption' : 'Suspiciously high absorption',
    detail: `Execution ${rate.toFixed(1)}% vs national median ${ctx.median.toFixed(1)}% (${z.toFixed(1)}σ)`,
    amount: Math.abs(county.total_allocation * (rate - ctx.median) / 100),
  }
}

// Rule 2 — disbursement lag: money approved but not moving
export function disbursementLag(county) {
  const gap = county.total_allocation - county.total_disbursed
  if (county.total_allocation <= 0 || gap / county.total_allocation < 0.4) return null
  return {
    rule: 'disbursement_lag',
    sev: 'medium',
    title: 'Funds stuck at exchequer/county account',
    detail: `${pct(gap, county.total_allocation).toFixed(0)}% of approved allocation never reached programmes`,
    amount: gap,
  }
}

// Rule 3 — recurrent skew (uses CGBIRR classification when seeded)
export function recurrentSkew(countyCode, cgbirr) {
  const b = cgbirr?.budget_by_classification
  if (!b) return null
  const comp = (b.compensation_of_employees?.executive_expenditure_ksh || 0)
  const total = (b.grand_total?.executive_expenditure_ksh || 0)
  const share = pct(comp, total)
  if (share < 55) return null
  return {
    rule: 'recurrent_skew',
    sev: share > 65 ? 'high' : 'medium',
    title: 'Payroll swallowing the budget',
    detail: `${share.toFixed(0)}% of spend is compensation of employees — development is crowded out`,
    amount: comp,
  }
}

// Rule 4 — development collapse (CGBIRR)
export function developmentCollapse(countyCode, cgbirr) {
  const d = cgbirr?.budget_by_classification?.development_expenditure
  if (!d) return null
  if ((d.executive_absorption_pct ?? 100) >= 45) return null
  return {
    rule: 'development_collapse',
    sev: d.executive_absorption_pct < 30 ? 'high' : 'medium',
    title: 'Development budget not delivering',
    detail: `Development absorption ${d.executive_absorption_pct}% — infrastructure money appropriated but unspent`,
    amount: (d.executive_revised_budget_ksh || 0) - (d.executive_expenditure_ksh || 0),
  }
}

// Engine: score every loaded county, return sorted flags
export function flagCounties(counties, cgbirrByCounty = {}) {
  const rates = counties
    .map((c) => pct(c.total_disbursed, c.total_allocation))
    .filter((r) => r > 0)
  const ctx = { rates, median: median(rates), sigma: std(rates) }
  const out = []
  for (const c of counties) {
    for (const f of [absorptionOutlier(c, ctx), disbursementLag(c)]) {
      if (f) out.push({ ...f, county: c.county_name, county_code: c.county_code })
    }
    const cb = cgbirrByCounty[c.county_code]
    if (cb) {
      for (const f of [recurrentSkew(c.county_code, cb), developmentCollapse(c.county_code, cb)]) {
        if (f) out.push({ ...f, county: c.county_name, county_code: c.county_code })
      }
    }
  }
  return out.sort((a, b) => SEV[a.sev] - SEV[b.sev] || b.amount - a.amount)
}

export function riskScore(county, cgbirrByCounty = {}) {
  const flags = flagCounties([county], cgbirrByCounty)
  const base = 15 + flags.reduce((s, f) => s + ({ critical: 35, high: 22, medium: 12 }[f.sev]), 0)
  return Math.min(100, base)
}