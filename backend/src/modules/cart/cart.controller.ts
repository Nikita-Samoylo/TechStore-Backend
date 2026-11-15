import { Request, Response } from 'express';
import * as cartService from './cart.service';

export const getCart = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const cart = await cartService.getOrCreateCart(userId);
    return res.json(cart);
  } catch (error) {
    console.error('Ошибка при получении корзины:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

export const addItem = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { productId, product_id, quantity } = req.body;
    const rawProductId = Number(productId ?? product_id);
    const parsedQuantity = quantity !== undefined ? Number(quantity) : 1;

    if (!rawProductId || isNaN(rawProductId)) {
      return res.status(400).json({ error: 'Необходимо указать корректный productId' });
    }

    if (isNaN(parsedQuantity)) {
      return res.status(400).json({ error: 'Некорректное количество товара' });
    }

    const cart = await cartService.addItemToCart(userId, rawProductId, parsedQuantity);
    return res.status(201).json(cart);
  } catch (error: any) {
    if (error instanceof cartService.CartError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('Ошибка при добавлении товара в корзину:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

export const updateItem = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const itemId = Number(req.params.id);
    const { quantity } = req.body;

    if (isNaN(itemId)) {
      return res.status(400).json({ error: 'Некорректный ID позиции корзины' });
    }

    if (quantity === undefined || isNaN(Number(quantity))) {
      return res.status(400).json({ error: 'Необходимо указать корректное quantity' });
    }

    const cart = await cartService.updateCartItemQuantity(userId, itemId, Number(quantity));
    return res.json(cart);
  } catch (error: any) {
    if (error instanceof cartService.CartError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('Ошибка при обновлении количества в корзине:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

export const deleteItem = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const itemId = Number(req.params.id);

    if (isNaN(itemId)) {
      return res.status(400).json({ error: 'Некорректный ID позиции корзины' });
    }

    const cart = await cartService.removeCartItem(userId, itemId);
    return res.json(cart);
  } catch (error: any) {
    if (error instanceof cartService.CartError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('Ошибка при удалении позиции из корзины:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};