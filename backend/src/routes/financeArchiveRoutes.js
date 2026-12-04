import express from 'express';
import { getOverview, getDatasets, getDatasetRows, getSources } from '../controllers/financeArchiveController.js';

const router = express.Router();
router.get('/:year/overview', getOverview);
router.get('/:year/datasets', getDatasets);
router.get('/:year/sources', getSources);
router.get('/:year/datasets/:datasetKey', getDatasetRows);
export default router;
