import * as portalService from './portal.service.js';

export const getOrders = async (req, res, next) => {
  try {
    const orders = await portalService.getOrdersForSupplier(req.user.id);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const getOrderDetails = async (req, res, next) => {
  try {
    const order = await portalService.getOrderDetails(req.params.id, req.user.id);
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const result = await portalService.updateOrderStatus(req.params.id, req.user.id, status);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const profile = await portalService.getProfile(req.user.id);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};
