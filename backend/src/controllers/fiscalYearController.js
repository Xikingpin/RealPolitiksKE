import * as service from '../services/fiscalYearService.js';

export const getAll = async (req, res, next) => {
  try {
    const data = await service.getAllFiscalYears();
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getCurrent = async (req, res, next) => {
  try {
    const data = await service.getCurrentFiscalYear();
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Current fiscal year not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getOne = async (req, res, next) => {
  try {
    const data = await service.getFiscalYear(req.params.identifier);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Fiscal year not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
