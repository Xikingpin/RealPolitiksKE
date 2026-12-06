import express from 'express';
import { getCountyBudget } from '../controllers/countyBudgetController.js';

const router = express.Router();
router.get('/:countyCode/:fiscalYear', getCountyBudget); // read-only
export default router;
