import * as macroRepository from '../repositories/macroRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';
import { classifyStatus } from '../domain/evidence.js';

export const getMacroByYear = async (yearCode) => {
  const fiscalYear = await fiscalYearRepository.getByCode(yearCode);
  if (!fiscalYear) return null;

  const indicators = await macroRepository.getByFiscalYearId(fiscalYear.id);
  const result = { fiscal_year: yearCode };

  for (const indicator of indicators) {
    result[indicator.indicator_code] = {
      value: indicator.value_numeric,
      unit: indicator.unit,
      label: indicator.indicator_name,
      date: indicator.observation_date,
      period_start: indicator.period_start,
      period_end: indicator.period_end,
      source_name: indicator.source_name,
      source_url: indicator.source_url,
      notes: indicator.notes,
      // macro_data records no source_status, so no classification can be assigned (never guessed).
      evidence: classifyStatus(null),
    };
  }

  return result;
};

export const getIndicatorHistory = async (indicatorCode) => {
  const history = await macroRepository.getIndicatorHistory(indicatorCode);
  if (history.length === 0) return null;

  return history.map((item) => ({
    fiscal_year: item.fiscal_year,
    value: item.value_numeric,
    unit: item.unit,
    indicator_code: item.indicator_code,
    indicator_name: item.indicator_name,
    date: item.observation_date,
    period_start: item.period_start,
    period_end: item.period_end,
    source_name: item.source_name,
    source_url: item.source_url,
    notes: item.notes,
  }));
};
