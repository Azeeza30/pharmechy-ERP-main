import * as purchasesService from './purchases.service.js';

export const getAllPurchases = async (req, res, next) => {
  try {
    const purchases = await purchasesService.getAllPurchases(req.query);
    res.json(purchases);
  } catch (error) {
    next(error);
  }
};

export const getPurchaseById = async (req, res, next) => {
  try {
    const purchase = await purchasesService.getPurchaseById(req.params.id);
    res.json(purchase);
  } catch (error) {
    next(error);
  }
};

export const createPurchase = async (req, res, next) => {
  try {
    const result = await purchasesService.createPurchase(req.body, req.user.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const updatePurchase = async (req, res, next) => {
  try {
    const result = await purchasesService.updatePurchase(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const updatePurchaseStatus = async (req, res, next) => {
  try {
    const result = await purchasesService.updatePurchaseStatus(req.params.id, req.body.status);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
