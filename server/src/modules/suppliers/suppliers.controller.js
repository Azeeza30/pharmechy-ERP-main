import * as suppliersService from './suppliers.service.js';

export const getAllSuppliers = async (req, res, next) => {
  try {
    const suppliers = await suppliersService.getAllSuppliers(req.query);
    res.json(suppliers);
  } catch (error) {
    next(error);
  }
};

export const getSupplierById = async (req, res, next) => {
  try {
    const supplier = await suppliersService.getSupplierById(req.params.id);
    res.json(supplier);
  } catch (error) {
    next(error);
  }
};

export const createSupplier = async (req, res, next) => {
  try {
    const result = await suppliersService.createSupplier(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const updateSupplier = async (req, res, next) => {
  try {
    const result = await suppliersService.updateSupplier(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const deleteSupplier = async (req, res, next) => {
  try {
    const result = await suppliersService.deleteSupplier(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
