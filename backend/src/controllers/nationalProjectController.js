import * as service from '../services/nationalProjectService.js';

export const getAll = async (req, res, next) => {
  try {
    const data = await service.getAll(req.query.fiscal_year, req.query.department);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
