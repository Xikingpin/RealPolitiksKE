import * as service from '../services/countyAgricultureService.js';

export const getCropsForCounty = async (req, res, next) => {
  try {
    const data = await service.getCropsByCountyCode(req.params.code, req.query.crop);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getCropMap = async (req, res, next) => {
  try {
    const data = await service.getCropAllCountiesForYear(req.query.crop, req.query.year);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getLivestockForCounty = async (req, res, next) => {
  try {
    const data = await service.getLivestockByCountyCode(req.params.code);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getNationalCropSeries = async (req, res, next) => {
  try {
    const data = await service.getNationalCropSeries(req.query.crop);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getNationalLivestock = async (req, res, next) => {
  try {
    const data = await service.getNationalLivestock(req.query.year);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
