import * as salesService from './sales.service.js';

export const getAllSales = async (req, res, next) => {
  try {
    const sales = await salesService.getAllSales(req.query);
    res.json(sales);
  } catch (error) {
    next(error);
  }
};

export const getTodaySales = async (req, res, next) => {
  try {
    const sales = await salesService.getTodaySales();
    res.json(sales);
  } catch (error) {
    next(error);
  }
};

export const getSaleById = async (req, res, next) => {
  try {
    const sale = await salesService.getSaleById(req.params.id);
    res.json(sale);
  } catch (error) {
    next(error);
  }
};

export const getSaleReceipt = async (req, res, next) => {
  try {
    const receipt = await salesService.getSaleReceipt(req.params.id);
    res.json(receipt);
  } catch (error) {
    next(error);
  }
};

export const createSale = async (req, res, next) => {
  try {
    const result = await salesService.createSale(req.body, req.user.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};
