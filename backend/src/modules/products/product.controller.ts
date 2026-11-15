import { Request, Response } from 'express';
import * as productService from './product.service';
import { getCachedData, setCachedData } from '../../utils/cache';
import { uploadImageToCloudinary } from '../../config/cloudinary';

const buildCatalogCacheKey = (query: Request['query']): string => {
  const normalized: Record<string, string> = {
    page: String(query.page || 1),
    limit: String(query.limit || 12),
    search: String(query.search || ''),
    min_price: String(query.min_price || ''),
    max_price: String(query.max_price || ''),
    min_rating: String(query.min_rating || ''),
    sort_by: String(query.sort_by || ''),
    order: String(query.order || ''),
  };

  const queryString = Object.keys(normalized)
    .sort()
    .map((key) => `${key}=${normalized[key]}`)
    .join('&');

  return `products:${queryString}`;
};

const parseImagesFromRequest = async (req: Request): Promise<string[]> => {
  const files = req.files as Express.Multer.File[] | undefined;

  if (files && files.length > 0) {
    const uploadPromises = files.map((file) => uploadImageToCloudinary(file.buffer));
    return Promise.all(uploadPromises);
  }

  if (req.body.images) {
    if (Array.isArray(req.body.images)) {
      return req.body.images.map(String);
    }
    if (typeof req.body.images === 'string') {
      try {
        const parsed = JSON.parse(req.body.images);
        if (Array.isArray(parsed)) return parsed.map(String);
      } catch {
        return req.body.images.split(',').map((url: string) => url.trim()).filter(Boolean);
      }
    }
  }

  return [];
};

export const getProducts = async (req: Request, res: Response) => {
  try {
    const cacheKey = buildCatalogCacheKey(req.query);
    const cachedResult = await getCachedData(cacheKey);

    if (cachedResult) {
      return res.json(cachedResult);
    }

    const params: productService.GetProductsParams = {
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 12,
      search: req.query.search ? String(req.query.search) : undefined,
      min_price: req.query.min_price !== undefined ? Number(req.query.min_price) : undefined,
      max_price: req.query.max_price !== undefined ? Number(req.query.max_price) : undefined,
      min_rating: req.query.min_rating !== undefined ? Number(req.query.min_rating) : undefined,
      sort_by: req.query.sort_by === 'price' || req.query.sort_by === 'title' ? req.query.sort_by : undefined,
      order: req.query.order === 'asc' || req.query.order === 'desc' ? req.query.order : undefined,
    };

    const result = await productService.getProducts(params);
    await setCachedData(cacheKey, result);

    return res.json(result);
  } catch (error) {
    console.error('Ошибка при получении каталога:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера при получении товаров' });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Некорректный ID товара' });
    }

    const product = await productService.getProductById(id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    return res.json(product);
  } catch (error) {
    console.error('Ошибка при получении товара:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { title, description, price, rating, stock_quantity, stockQuantity } = req.body;
    const rawStock = stock_quantity ?? stockQuantity;

    if (!title || !description || price === undefined || rawStock === undefined) {
      return res.status(400).json({
        error: 'Обязательные поля: title, description, price, stock_quantity (или stockQuantity)',
      });
    }

    const images = await parseImagesFromRequest(req);
    if (images.length < 3) {
      return res.status(400).json({
        error: 'Необходимо предоставить минимум 3 изображения товара',
      });
    }

    const product = await productService.createProduct({
      title: String(title),
      description: String(description),
      price: Number(price),
      rating: rating !== undefined ? Number(rating) : 0,
      images,
      stockQuantity: Number(rawStock),
    });

    return res.status(201).json(product);
  } catch (error) {
    console.error('Ошибка при создании товара:', error);
    return res.status(500).json({ error: 'Ошибка при создании товара' });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Некорректный ID товара' });
    }

    const { title, description, price, rating, stock_quantity, stockQuantity } = req.body;
    const rawStock = stock_quantity ?? stockQuantity;

    const uploadedImages = await parseImagesFromRequest(req);
    if (uploadedImages.length > 0 && uploadedImages.length < 3) {
      return res.status(400).json({
        error: 'При обновлении изображений необходимо указать минимум 3 ссылки/файла',
      });
    }

    const updated = await productService.updateProduct(id, {
      ...(title !== undefined && { title: String(title) }),
      ...(description !== undefined && { description: String(description) }),
      ...(price !== undefined && { price: Number(price) }),
      ...(rating !== undefined && { rating: Number(rating) }),
      ...(uploadedImages.length >= 3 && { images: uploadedImages }),
      ...(rawStock !== undefined && { stockQuantity: Number(rawStock) }),
    });

    if (!updated) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    return res.json(updated);
  } catch (error) {
    console.error('Ошибка при обновлении товара:', error);
    return res.status(500).json({ error: 'Ошибка при обновлении товара' });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Некорректный ID товара' });
    }

    const deleted = await productService.deleteProduct(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    return res.json({ message: 'Товар успешно удален, кэш каталога очищен' });
  } catch (error) {
    console.error('Ошибка при удалении товара:', error);
    return res.status(500).json({ error: 'Ошибка при удалении товара' });
  }
};