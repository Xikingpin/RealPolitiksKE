import express from 'express';
import { getAll } from '../controllers/nationalProjectController.js';

const router = express.Router();
router.get('/', getAll); // ?fiscal_year=2024/25&department=Water
export default router;
