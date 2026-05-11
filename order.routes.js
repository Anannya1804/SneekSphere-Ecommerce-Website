import express from 'express';
import { 
  createOrder, 
  getUserOrders, 
  getOrderDetails 
} from '../controllers/order.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);
router.post('/', createOrder);
router.get('/', getUserOrders);
router.get('/:id', getOrderDetails);

export default router;
