import * as service from '../services/countyBudgetPerformanceService.js';

export const getOne = async (req, res, next) => {
  try {
    const data = await service.getByCountyAndFiscalYear(req.params.code, req.query.fiscal_year);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getMap = async (req, res, next) => {
  try {
    const data = await service.getExecutionRateAllCounties(req.query.fiscal_year);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
