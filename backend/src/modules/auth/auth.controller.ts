import { Request, Response } from 'express';
import * as authService from './auth.service';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email и пароль обязательны' });
    }

    const user = await authService.registerUser(email, password);

    res.status(201).json({
      message: 'Пользователь успешно зарегистрирован',
      user,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email и пароль обязательны' });
    }

    const data = await authService.loginUser(email, password);

    res.status(200).json({
      message: 'Успешный вход',
      ...data,
    });
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
};