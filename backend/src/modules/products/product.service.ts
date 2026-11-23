import prisma from '../../config/prisma';
import { getCachedData, setCachedData, clearProductCache } from '../../utils/cache';
import { Prisma } from '@prisma/client';

export interface GetProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  min_price?: number;
  max_price?: number;
  min_rating?: number;
  sort_by?: 'price' | 'title';
  order?: 'asc' | 'desc';
}

export interface CreateProductInput {
  title: string;
  description: string;
  price: number;
  rating?: number;
  images: string[];
  stockQuantity: number;
}

export interface UpdateProductInput {
  title?: string;
  description?: string;
  price?: number;
  rating?: number;
  images?: string[];
  stockQuantity?: number;
}

const LIST_SELECT = {
  id: true,
  title: true,
  price: true,
  rating: true,
  images: true,
  stockQuantity: true,
} satisfies Prisma.ProductSelect;

export const getProducts = async (params: GetProductsParams) => {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(100, params.limit || 12));
  const skip = (page - 1) * limit;

  const cacheKey = `products:list:${JSON.stringify({
    page, limit,
    search: params.search ?? null,
    min_price: params.min_price ?? null,
    max_price: params.max_price ?? null,
    min_rating: params.min_rating ?? null,
    sort_by: params.sort_by ?? null,
    order: params.order ?? null,
  })}`;

  const cached = await getCachedData(cacheKey);
  if (cached) {
    console.log(`[cache] HIT ${cacheKey}`);
    return cached;
  }

  const where: Prisma.ProductWhereInput = {};

  if (params.search && params.search.trim() !== '') {
    const searchStr = params.search.trim();
    where.title = { startsWith: searchStr };
  }

  if (params.min_price !== undefined || params.max_price !== undefined) {
    where.price = {};
    if (params.min_price !== undefined) where.price.gte = params.min_price;
    if (params.max_price !== undefined) where.price.lte = params.max_price;
  }

  if (params.min_rating !== undefined) {
    where.rating = { gte: params.min_rating };
  }

  const allowedSortFields = ['price', 'title'] as const;
  const sortField =
    params.sort_by && allowedSortFields.includes(params.sort_by)
      ? params.sort_by
      : 'createdAt';
  const sortOrder: Prisma.SortOrder = params.order === 'desc' ? 'desc' : 'asc';

  const t0 = performance.now();

  const [items, totalItems] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortField]: sortOrder },
      select: LIST_SELECT,
    }),
    prisma.product.count({ where }).catch((e) => {
      console.error('[getProducts] count failed', e);
      return 0;
    }),
  ]);

  const t1 = performance.now();
  console.log(`[perf] getProducts DB query=${(t1 - t0).toFixed(1)}ms rows=${items.length}`);

  const totalPages = Math.ceil(totalItems / limit);

  const result = {
    items,
    meta: {
      total_items: totalItems,
      total_pages: totalPages,
      current_page: page,
      limit,
    },
  };

  await setCachedData(cacheKey, result);

  return result;
};

export const getProductById = async (id: number) => {
  const cacheKey = `products:item:${id}`;
  
  const cached = await getCachedData(cacheKey);
  if (cached) return cached;

  const product = await prisma.product.findUnique({ where: { id } });
  
  if (product) {
    await setCachedData(cacheKey, product);
  }
  
  return product;
};

export const createProduct = async (data: CreateProductInput) => {
  const product = await prisma.product.create({
    data: {
      title: data.title,
      description: data.description,
      price: data.price,
      rating: data.rating ?? 0,
      images: data.images,
      stockQuantity: data.stockQuantity,
    },
  });

  await clearProductCache();
  return product;
};

export const updateProduct = async (id: number, data: UpdateProductInput) => {
  try {
    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.rating !== undefined && { rating: data.rating }),
        ...(data.images !== undefined && { images: data.images }),
        ...(data.stockQuantity !== undefined && { stockQuantity: data.stockQuantity }),
      },
    });

    await clearProductCache();
    return product;
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2025') {
      return null;
    }
    throw e;
  }
};

export const deleteProduct = async (id: number) => {
  try {
    await prisma.product.delete({ where: { id } });
    await clearProductCache();
    return true;
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2025') {
      return null;
    }
    throw e;
  }
};