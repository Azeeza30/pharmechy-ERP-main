import * as inventoryService from './inventory.service.js';

export const getAllInventory = async (req, res, next) => {
  try {
    const inventory = await inventoryService.getAllInventory(req.query);
    res.json(inventory);
  } catch (error) {
    next(error);
  }
};

export const getExpiryTracker = async (req, res, next) => {
  try {
    const tracker = await inventoryService.getExpiryTracker();
    res.json(tracker);
  } catch (error) {
    next(error);
  }
};

export const getAlerts = async (req, res, next) => {
  try {
    const alerts = await inventoryService.getAlerts();
    res.json(alerts);
  } catch (error) {
    next(error);
  }
};

export const updateInventory = async (req, res, next) => {
  try {
    const result = await inventoryService.updateInventory(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const markAlertRead = async (req, res, next) => {
  try {
    const result = await inventoryService.markAlertRead(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const disposeBatch = async (req, res, next) => {
  try {
    const result = await inventoryService.disposeBatch(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
