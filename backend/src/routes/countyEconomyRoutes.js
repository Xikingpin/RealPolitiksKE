import express from 'express';
import { getMap, getOne } from '../controllers/countyEconomyController.js';

const router = express.Router();
router.get('/map', getMap); // ?metric=population|gdp_current|gdp_constant|gdp_per_capita|poverty|working_population&year=2023
router.get('/:code', getOne);
export default router;
