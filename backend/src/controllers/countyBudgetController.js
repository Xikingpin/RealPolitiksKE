import * as service from '../services/countyBudgetService.js';

const ERRORS = {
  INVALID_PARAMETERS: [400, 'County code must be 1–3 digits and fiscal year must look like 2013/14.'],
  COUNTY_NOT_FOUND: [404, 'County not found.'],
  FISCAL_YEAR_NOT_FOUND: [404, 'Fiscal year not found.'],
};

export const getCountyBudget = async (req, res, next) => {
  try {
    const result = await service.getCountyBudget(req.params.countyCode, req.params.fiscalYear);
    if (result.error) {
      const [status, message] = ERRORS[result.error];
      return res.status(status).json({ success: false, error: { code: result.error, message } });
    }
    res.json({ success: true, data: result.data });
  } catch (error) { next(error); }
};
