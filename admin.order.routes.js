import express from 'express';
import { 
  getAdminAllOrders, 
  getAdminOrderDetails,
  adminUpdateOrderStatus 
} from '../controllers/order.controller.js';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken, isAdmin);
router.get('/', getAdminAllOrders);
router.get('/:id', getAdminOrderDetails);
router.put('/:id/status', adminUpdateOrderStatus);

export default router;
