import express from 'express';
import { getBudget, getHistory } from '../controllers/budgetController.js';

const router = express.Router();
router.get('/history', getHistory);
router.get('/:year', getBudget);
export default router;
