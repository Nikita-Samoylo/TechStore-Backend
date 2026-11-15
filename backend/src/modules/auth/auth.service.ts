import prisma from '../../config/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const registerUser = async (email: string, password: string) => {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error('Пользователь с таким email уже существует');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: {
      email,
      passwordHash: hashedPassword,
      role: 'CUSTOMER',
    },
  });

  return { id: newUser.id, email: newUser.email, role: newUser.role };
};

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  
  if (!user) {
    throw new Error('Неверный email или пароль');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  
  if (!isPasswordValid) {
    throw new Error('Неверный email или пароль');
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role }, 
    process.env.JWT_SECRET || 'secret',   
    { expiresIn: '1d' }                   
  );

  return { 
    token, 
    user: { id: user.id, email: user.email, role: user.role } 
  };
};