import prisma from '../../config/prisma';
import { clearProductCache } from '../../utils/cache';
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

export const getProducts = async (params: GetProductsParams) => {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(100, params.limit || 12));
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};

  if (params.search && params.search.trim() !== '') {
    const searchStr = params.search.trim();
    where.OR = [
      { title: { contains: searchStr } },
      { description: { contains: searchStr } },
    ];
  }

  if (params.min_price !== undefined || params.max_price !== undefined) {
    where.price = {};
    if (params.min_price !== undefined) {
      where.price.gte = params.min_price;
    }
    if (params.max_price !== undefined) {
      where.price.lte = params.max_price;
    }
  }

  if (params.min_rating !== undefined) {
    where.rating = { gte: params.min_rating };
  }

  const allowedSortFields = ['price', 'title'] as const;
  const sortField = params.sort_by && allowedSortFields.includes(params.sort_by)
    ? params.sort_by
    : 'createdAt';
  const sortOrder: Prisma.SortOrder = params.order === 'desc' ? 'desc' : 'asc';

  const [items, totalItems] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortField]: sortOrder },
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.ceil(totalItems / limit);

  return {
    items,
    meta: {
      total_items: totalItems,
      total_pages: totalPages,
      current_page: page,
      limit,
    },
  };
};

export const getProductById = async (id: number) => {
  return prisma.product.findUnique({ where: { id } });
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
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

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
};

export const deleteProduct = async (id: number) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

  await prisma.product.delete({ where: { id } });
  await clearProductCache();
  return true;
};