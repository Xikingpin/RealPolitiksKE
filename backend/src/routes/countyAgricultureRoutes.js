import express from 'express';
import {
  getCropsForCounty, getCropMap, getLivestockForCounty,
  getNationalCropSeries, getNationalLivestock,
} from '../controllers/countyAgricultureController.js';

const router = express.Router();
// Literal routes first, then the :code param routes.
router.get('/crops/map', getCropMap);                 // ?crop=maize&year=2023 — one crop, all 47 counties
router.get('/crops/national', getNationalCropSeries); // ?crop=maize — national totals per year
router.get('/livestock/national', getNationalLivestock); // ?year=2023 — national livestock totals by metric
router.get('/:code/crops', getCropsForCounty);        // ?crop=maize (optional)
router.get('/:code/livestock', getLivestockForCounty);
export default router;
