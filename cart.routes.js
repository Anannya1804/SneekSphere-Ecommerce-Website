import express from 'express';
import { getCart, addItem, updateItem, removeItem } from '../controllers/cart.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', getCart);
router.post('/', addItem);
router.put('/:id', updateItem);
router.delete('/:id', removeItem);

export default router;
