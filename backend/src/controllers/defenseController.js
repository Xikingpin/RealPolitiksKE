import * as service from '../services/defenseService.js';

export const getByYear = async (req, res, next) => {
  try {
    const data = await service.getDefenseForYear(req.params.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Defense data not found for this fiscal year.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getHistory = async (req, res, next) => {
  try {
    const data = await service.getDefenseHistory();
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
