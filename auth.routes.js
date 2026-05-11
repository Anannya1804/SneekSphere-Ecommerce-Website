import express from 'express';
import { register, login, refresh, logout } from '../controllers/auth.controller.js';
import { validateRegisterInput, validateLoginInput } from '../middlewares/validateAuth.js';

const router = express.Router();

router.post('/register', validateRegisterInput, register);
router.post('/login', validateLoginInput, login);
router.post('/refresh', refresh);
router.post('/logout', logout);

export default router;
