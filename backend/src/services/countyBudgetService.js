import * as repo from '../repositories/countyBudgetRepository.js';
import * as fiscalYearRepository from '../repositories/fiscalYearRepository.js';
import { buildCountyBudgetView, FY13_FILES } from '../domain/countyBudget.js';

export const normaliseCountyCode = (value) => (/^\d{1,3}$/.test(String(value)) ? String(value).padStart(3, '0') : null);
export const isFiscalYearCode = (value) => /^\d{4}\/\d{2}$/.test(String(value));

export const getCountyBudget = async (countyCodeRaw, fiscalYear) => {
  const code = normaliseCountyCode(countyCodeRaw);
  if (!code || !isFiscalYearCode(fiscalYear)) return { error: 'INVALID_PARAMETERS' };
  const county = await repo.getCounty(code);
  if (!county) return { error: 'COUNTY_NOT_FOUND' };
  const fy = await fiscalYearRepository.getByCode(fiscalYear);
  if (!fy) return { error: 'FISCAL_YEAR_NOT_FOUND' };

  let archive = {};
  let snapshot = null;
  if (fiscalYear === '2013/14') {
    const entries = await Promise.all(Object.entries(FY13_FILES).map(async ([key, file]) => [key, await repo.getArchiveRows(fy.id, file)]));
    archive = Object.fromEntries(entries);
  } else if (fiscalYear === '2014/15') {
    snapshot = await repo.getSnapshot(code, fy.id);
  }
  // First pass builds the tree (and the list of source documents); the register lookup then adds link/hash details.
  const first = buildCountyBudgetView({ county, fiscalYear, fiscalYearRecord: fy, archive, snapshot });
  const register = await repo.getSourceRegister(first.sources.map((s) => s.file));
  const data = buildCountyBudgetView({ county, fiscalYear, fiscalYearRecord: fy, archive, snapshot, sourceRegister: register });
  return { data };
};
