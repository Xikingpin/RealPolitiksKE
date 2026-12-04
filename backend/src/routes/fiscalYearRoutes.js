import express from 'express';
import { getAll, getCurrent, getOne } from '../controllers/fiscalYearController.js';

const router = express.Router();
router.get('/', getAll);
router.get('/current', getCurrent);
router.get('/:identifier', getOne);
export default router;
