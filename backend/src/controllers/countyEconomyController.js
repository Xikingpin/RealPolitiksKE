import * as service from '../services/countyEconomyService.js';

export const getOne = async (req, res, next) => {
  try {
    const data = await service.getByCountyCode(req.params.code);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getMap = async (req, res, next) => {
  try {
    const data = await service.getMapMetric(req.query.metric, req.query.year);
    res.json({ success: true, data, meta: { available_metrics: service.METRIC_NAMES } });
  } catch (error) { next(error); }
};
