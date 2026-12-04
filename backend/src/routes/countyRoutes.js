import express from 'express';
import { getAll, getOne } from '../controllers/countyController.js';

const router = express.Router();
router.get('/', getAll);
router.get('/:code', getOne);
export default router;
