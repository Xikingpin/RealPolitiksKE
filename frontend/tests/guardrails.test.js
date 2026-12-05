// Static guardrails: fail the build if a retired pattern is reintroduced into the active frontend source.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.resolve(__dirname, '../src')
const files = []
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : /\.(vue|js)$/.test(e.name) && files.push(p) } }
walk(SRC)
// Comments may legitimately mention retired names (e.g. "no numberOrZero"); only executable/template text is scanned.
const text = (f) => fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, '')
const offenders = (re) => files.filter((f) => re.test(text(f))).map((f) => path.relative(SRC, f))

describe('guardrails on active frontend source', () => {
  it('does not use numberOrZero()', () => expect(offenders(/numberOrZero\s*\(/)).toEqual([]))
  it('does not coerce API values with Number(x) || 0 or parse… || 0', () => expect(offenders(/(Number|parseFloat|parseInt)\([^)]*\)\s*\|\|\s*0\b/)).toEqual([]))
  it('has no riskScore or judgemental anomaly vocabulary', () => {
    expect(offenders(/riskScore|suspiciously|swallowing|Payroll swallowing|Funds stuck|never reached/i)).toEqual([])
  })
  it('has no fake LIVE pill or hardcoded system-status claims', () => {
    expect(offenders(/class="live-pill"|SYSTEMS NOMINAL|POSTGIS<|\bONLINE<|\|\| 14\b/)).toEqual([])
  })
  it('does not request Defence, Gazette or Parliament endpoints', () => {
    expect(offenders(/['"`]\/(defense|defence|gazette|parliament)\b/)).toEqual([])
  })
  it('does not render a treasury balance headline', () => expect(offenders(/treasuryBalance|TREASURY BAL/i)).toEqual([]))
})
