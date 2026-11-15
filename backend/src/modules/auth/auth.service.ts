import prisma from '../../config/prisma';
import bcrypt from 'bcryptjs';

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