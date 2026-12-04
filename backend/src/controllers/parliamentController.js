import * as service from '../services/parliamentService.js';

export const getByYear = async (req, res, next) => {
  try {
    const data = await service.getRecordsByYear(req.params.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'FISCAL_YEAR_NOT_FOUND', message: 'Fiscal year not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getOne = async (req, res, next) => {
  try {
    const data = await service.getRecordById(req.params.id);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Parliamentary record not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
