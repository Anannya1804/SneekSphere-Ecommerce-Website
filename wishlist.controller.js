import * as WishlistModel from '../models/wishlist.model.js';
import { query } from '../config/db.js';

export const getWishlist = async (req, res, next) => {
  try {
    const list = await WishlistModel.getWishlistByUser(req.user.id);
    res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

export const addWishlistItem = async (req, res, next) => {
  try {
    const { product_id } = req.body;
    if (!product_id) {
      return res.status(400).json({ success: false, message: 'product_id is required' });
    }

    // Validate product exists
    const productCheck = await query('SELECT id FROM products WHERE id = $1', [product_id]);
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const item = await WishlistModel.addToWishlist(req.user.id, product_id);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const removeWishlistItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const removed = await WishlistModel.removeFromWishlist(req.user.id, productId);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Item not found in wishlist' });
    }
    res.status(200).json({ success: true, data: { message: 'Item removed from wishlist' } });
  } catch (error) {
    next(error);
  }
};
