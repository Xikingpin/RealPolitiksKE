import * as service from '../services/macroService.js';

export const getByYear = async (req, res, next) => {
  try {
    const data = await service.getMacroByYear(req.params.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Macro data not found for this fiscal year.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getIndicatorHistory = async (req, res, next) => {
  try {
    const data = await service.getIndicatorHistory(req.params.code);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Indicator not found.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
