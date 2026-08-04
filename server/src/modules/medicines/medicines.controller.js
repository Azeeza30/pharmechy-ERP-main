import * as medicinesService from './medicines.service.js';

export const getAllMedicines = async (req, res, next) => {
  try {
    const medicines = await medicinesService.getAllMedicines(req.query);
    res.json(medicines);
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const stats = await medicinesService.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await medicinesService.getCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

export const getMedicineById = async (req, res, next) => {
  try {
    const medicine = await medicinesService.getMedicineById(req.params.id);
    res.json(medicine);
  } catch (error) {
    next(error);
  }
};

export const createMedicine = async (req, res, next) => {
  try {
    const result = await medicinesService.createMedicine(req.body, req.user.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const updateMedicine = async (req, res, next) => {
  try {
    const result = await medicinesService.updateMedicine(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const deleteMedicine = async (req, res, next) => {
  try {
    const result = await medicinesService.deleteMedicine(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
