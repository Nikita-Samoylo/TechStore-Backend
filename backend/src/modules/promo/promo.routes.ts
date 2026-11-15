import { Router } from 'express';
import * as promoController from './promo.controller';
import { authenticateToken } from '../auth/auth.middleware';

const router = Router();

router.post('/apply-promo', authenticateToken, promoController.applyPromo);

export default router;