import * as CartModel from '../models/cart.model.js';
import { query } from '../config/db.js';

export const getCart = async (req, res, next) => {
  try {
    const items = await CartModel.getCartByUser(req.user.id);
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

export const addItem = async (req, res, next) => {
  try {
    const { product_id, size, quantity } = req.body;
    if (!product_id || !size) {
      return res.status(400).json({ success: false, message: 'product_id and size are required' });
    }

    // Validate product + size exists
    const productCheck = await query(
      'SELECT ps.id FROM product_sizes ps WHERE ps.product_id = $1 AND ps.size = $2',
      [product_id, size]
    );
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product with the specified size not found' });
    }

    const item = await CartModel.addToCart(req.user.id, product_id, size, quantity || 1);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const updateItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (quantity === undefined || quantity < 1) {
      return res.status(400).json({ success: false, message: 'Valid quantity greater than 0 is required' });
    }
    const updated = await CartModel.updateCartItem(req.params.id, req.user.id, quantity);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Cart item not found or unauthorized' });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const removeItem = async (req, res, next) => {
  try {
    const removed = await CartModel.removeCartItem(req.params.id, req.user.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Cart item not found or unauthorized' });
    }
    res.status(200).json({ success: true, data: { message: 'Item removed from cart' } });
  } catch (error) {
    next(error);
  }
};
