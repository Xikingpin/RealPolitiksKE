import express from 'express';
import { getByYear, getHistory } from '../controllers/defenseController.js';

const router = express.Router();
router.get('/history', getHistory);
router.get('/:year', getByYear);
export default router;
