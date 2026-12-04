import express from 'express';
import fiscalYearRoutes from './fiscalYearRoutes.js';
import countyRoutes from './countyRoutes.js';
import budgetRoutes from './budgetRoutes.js';
import macroRoutes from './macroRoutes.js';
import countyAllocationRoutes from './countyAllocationRoutes.js';
import gazetteRoutes from './gazetteRoutes.js';
import parliamentRoutes from './parliamentRoutes.js';
import defenseRoutes from './defenseRoutes.js';
import countyEconomyRoutes from './countyEconomyRoutes.js';
import countyHealthRoutes from './countyHealthRoutes.js';
import countyAgricultureRoutes from './countyAgricultureRoutes.js';
import countyBudgetPerformanceRoutes from './countyBudgetPerformanceRoutes.js';
import nationalProjectRoutes from './nationalProjectRoutes.js';
import financeArchiveRoutes from './financeArchiveRoutes.js';

const router = express.Router();

router.use('/fiscal-years', fiscalYearRoutes);
router.use('/counties', countyRoutes);
router.use('/budget', budgetRoutes);
router.use('/macro', macroRoutes);
router.use('/county-allocations', countyAllocationRoutes);
router.use('/gazette', gazetteRoutes);
router.use('/parliament', parliamentRoutes);
router.use('/defense', defenseRoutes);
router.use('/county-economy', countyEconomyRoutes);
router.use('/county-health', countyHealthRoutes);
router.use('/county-agriculture', countyAgricultureRoutes);
router.use('/county-budget-performance', countyBudgetPerformanceRoutes);
router.use('/national-projects', nationalProjectRoutes);
router.use('/finance-archive', financeArchiveRoutes);

export default router;
