import * as repository from '../repositories/financeArchiveRepository.js';

const validateYear = (year) => {
  if (!/^\d{4}\/\d{2}$/.test(year)) {
    const error = new Error('Fiscal year must use the YYYY/YY format.');
    error.status = 400;
    error.code = 'INVALID_FISCAL_YEAR';
    throw error;
  }
};

export const getOverview = async (req, res, next) => {
  try {
    validateYear(req.params.year);
    const data = await repository.getOverview(req.params.year);
    if (!data || Number(data.dataset_count) === 0) {
      return res.status(404).json({ success: false, error: { code: 'ARCHIVE_NOT_FOUND', message: `No finance archive is loaded for ${req.params.year}.` } });
    }
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getDatasets = async (req, res, next) => {
  try {
    validateYear(req.params.year);
    const data = await repository.getDatasets(req.params.year);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getDatasetRows = async (req, res, next) => {
  try {
    validateYear(req.params.year);
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(200, Math.max(1, Number.parseInt(req.query.page_size, 10) || 50));
    const search = String(req.query.search || '').trim().slice(0, 150);
    const data = await repository.getDatasetRows(req.params.year, req.params.datasetKey, { page, pageSize, search });
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getSources = async (req, res, next) => {
  try {
    validateYear(req.params.year);
    const data = await repository.getSources(req.params.year);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
