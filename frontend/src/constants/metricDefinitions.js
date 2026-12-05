// Plain-language definitions shown in metric popovers. They describe what the figure IS; the cited
// source, period, unit and notes always come from the record itself (never hardcoded here).
export const METRIC_DEFINITIONS = {
  GDP_GROWTH: {
    label: 'GDP growth',
    definition: 'Percentage change in gross domestic product for the period shown, as reported by the cited source. Check the unit and notes for whether the figure is real or nominal.',
    keys: ['GDP_GROWTH'],
  },
  INFLATION: {
    label: 'Inflation',
    definition: 'Rate of change in consumer prices for the period shown, as reported by the cited source (averaging method per the source notes).',
    keys: ['INFLATION_AVG', 'INFLATION'],
  },
  POPULATION: {
    label: 'Population',
    definition: 'Population figure for the period shown. It may be a projection or estimate rather than a census count; see the source notes.',
    keys: ['POPULATION'],
  },
  DEBT_TO_GDP: {
    label: 'Debt / GDP',
    definition: 'Public debt as a percentage of GDP. The published ratio is shown where the source reports one; otherwise it is calculated by the platform (DERIVED) from public debt ÷ nominal GDP, and the formula is shown.',
    keys: ['DEBT_TO_GDP'],
  },
}
