import * as repo from '../repositories/nationalProjectRepository.js';

export const getAll = async (fiscalYear = '2024/25', stateDepartment) => {
  return repo.getAll(fiscalYear, stateDepartment);
};
