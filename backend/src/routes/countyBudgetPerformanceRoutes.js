import express from 'express';
import { getMap, getOne } from '../controllers/countyBudgetPerformanceController.js';

const router = express.Router();
router.get('/map', getMap);   // ?fiscal_year=2024/25 — execution rate, all 47 counties (for the map layer)
router.get('/:code', getOne); // ?fiscal_year=2024/25 — full budget classification + arrears, one county
export default router;
