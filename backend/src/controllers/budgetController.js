import * as service from '../services/budgetService.js';

export const getBudget = async (req, res, next) => {
  try {
    const data = await service.getBudgetForYear(req.params.year);
    if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Budget not found for this fiscal year.' } });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getHistory = async (req, res, next) => {
  try {
    const data = await service.getBudgetHistory();
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
