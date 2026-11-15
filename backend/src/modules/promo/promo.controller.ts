import { Response } from 'express';
import { AuthRequest } from '../../types/auth.types';
import * as promoService from './promo.service';

export const applyPromo = async (req: AuthRequest, res: Response) => {
  try {
    const { code, cartTotal } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Введите промокод' });
    }

    const total = cartTotal || 1000; 

    const result = await promoService.applyPromoCode(code, total);

    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};