import express from 'express';
import { getByYear, getIndicatorHistory } from '../controllers/macroController.js';

const router = express.Router();
router.get('/indicators/:code/history', getIndicatorHistory);
router.get('/:year', getByYear);
export default router;
