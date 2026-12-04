import express from 'express';
import { getByCountyAndYear, getByYear } from '../controllers/countyAllocationController.js';

const router = express.Router();
router.get('/year/:year', getByYear);
router.get('/county/:code/year/:year', getByCountyAndYear);
export default router;
