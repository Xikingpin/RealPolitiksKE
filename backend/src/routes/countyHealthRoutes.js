import express from 'express';
import { getAll, getOne } from '../controllers/countyHealthController.js';

const router = express.Router();
router.get('/', getAll); // ?year=2023
router.get('/:code', getOne);
export default router;
