import express from 'express';
import { getByYear, getOne } from '../controllers/parliamentController.js';

const router = express.Router();
router.get('/year/:year', getByYear);
router.get('/:id', getOne);
export default router;
