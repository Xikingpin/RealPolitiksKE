import * as service from '../services/gazetteService.js';

export const getByYear = async (req, res, next) => {
  try {
    const data = await service.getGazettesByYear(req.params.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'FISCAL_YEAR_NOT_FOUND', message: 'Fiscal year not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getOne = async (req, res, next) => {
  try {
    const data = await service.getGazetteById(req.params.id);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Gazette record not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
