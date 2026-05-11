import express from 'express';
import { getWishlist, addWishlistItem, removeWishlistItem } from '../controllers/wishlist.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', getWishlist);
router.post('/', addWishlistItem);
router.delete('/:productId', removeWishlistItem);

export default router;
