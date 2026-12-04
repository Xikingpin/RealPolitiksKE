import * as service from '../services/countyHealthService.js';

export const getOne = async (req, res, next) => {
  try {
    const data = await service.getByCountyCode(req.params.code);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getAll = async (req, res, next) => {
  try {
    const data = await service.getAllForYear(req.query.year);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
