import { Router } from 'express';
import multer from 'multer';
import * as productController from './product.controller';
import { authenticateToken, isAdmin } from '../auth/auth.middleware';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // до 5 МБ на файл
});

// Публичные эндпоинты каталога
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

// Защищенные эндпоинты (только ADMIN)
router.post(
  '/',
  authenticateToken,
  isAdmin,
  upload.array('images', 10),
  productController.createProduct
);

router.patch(
  '/:id',
  authenticateToken,
  isAdmin,
  upload.array('images', 10),
  productController.updateProduct
);

router.delete(
  '/:id',
  authenticateToken,
  isAdmin,
  productController.deleteProduct
);

export default router;