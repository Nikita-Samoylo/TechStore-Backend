import express, { Request, Response } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './config/swagger';
import authRoutes from './modules/auth/auth.routes';
import promoRoutes from './modules/promo/promo.routes';
import cartRoutes from './modules/cart/cart.routes';
import productRoutes from './modules/products/product.routes';
import prisma from './config/prisma';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/promo', promoRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/products', productRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', message: 'TechStore Backend is running' });
});

app.listen(PORT, async () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);

  try {
    await prisma.$queryRaw`SELECT 1`;
    await prisma.product.findMany({ take: 1, select: { id: true } });
    console.log('🔥 База данных прогрета и готова к работе');
  } catch (error) {
    console.error('⚠️ Ошибка при прогреве базы данных:', error);
  }
  setInterval(async () => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
    }
  }, 60000);
});