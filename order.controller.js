import * as OrderModel from '../models/order.model.js';

export const createOrder = async (req, res, next) => {
  try {
    const { address, items } = req.body;
    if (!address || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'address and items are required' });
    }

    // Validate each item has required fields
    for (const item of items) {
      if (!item.product_id || !item.size || !item.quantity || item.quantity < 1) {
        return res.status(400).json({ success: false, message: 'Each item requires product_id, size, and quantity (>= 1)' });
      }
    }

    const order = await OrderModel.createOrder(req.user.id, address, items);
    res.status(201).json({ success: true, data: order });
  } catch (error) {
    if (
      error.message.includes('Insufficient stock') ||
      error.message.includes('not found')
    ) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const getUserOrders = async (req, res, next) => {
  try {
    const orders = await OrderModel.getOrdersByUser(req.user.id);
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderDetails = async (req, res, next) => {
  try {
    const order = await OrderModel.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
       return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const getAdminAllOrders = async (req, res, next) => {
  try {
    const orders = await OrderModel.getAllOrders();
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getAdminOrderDetails = async (req, res, next) => {
  try {
    const order = await OrderModel.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const adminUpdateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
    }
    const updated = await OrderModel.updateOrderStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ success: false, message: 'Order not found' });
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};
