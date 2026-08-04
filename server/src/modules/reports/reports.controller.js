import * as reportsService from './reports.service.js';

export const getDashboard = async (req, res, next) => {
  try {
    const data = await reportsService.getDashboardData();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getDailySales = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await reportsService.getDailySales(startDate, endDate);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getMonthlySales = async (req, res, next) => {
  try {
    const data = await reportsService.getMonthlySales();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getStock = async (req, res, next) => {
  try {
    const data = await reportsService.getStock();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getExpired = async (req, res, next) => {
  try {
    const data = await reportsService.getExpired();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getSupplierPurchases = async (req, res, next) => {
  try {
    const data = await reportsService.getSupplierPurchases();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const exportReport = async (req, res, next) => {
  try {
    const { type } = req.params;
    const { startDate, endDate } = req.query;
    const data = await reportsService.exportReport(type, startDate, endDate, req.user.id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
