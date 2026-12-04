import * as service from '../services/countyService.js';

export const getAll = async (req, res, next) => {
  try {
    const data = await service.getAllCounties(req.query.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'FISCAL_YEAR_NOT_FOUND', message: 'Fiscal year not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getOne = async (req, res, next) => {
  try {
    const data = await service.getCountyByCode(req.params.code, req.query.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'County or fiscal year not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
