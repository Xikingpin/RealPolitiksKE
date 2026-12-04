import * as service from '../services/countyAllocationService.js';

export const getByCountyAndYear = async (req, res, next) => {
  try {
    const data = await service.getByCountyAndFiscalYear(req.params.code, req.params.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'County or fiscal year not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getByYear = async (req, res, next) => {
  try {
    const data = await service.getByFiscalYear(req.params.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'FISCAL_YEAR_NOT_FOUND', message: 'Fiscal year not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
