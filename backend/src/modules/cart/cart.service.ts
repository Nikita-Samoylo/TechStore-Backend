import prisma from '../../config/prisma';

export class CartError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

const formatCartResponse = (cart: any) => {
  const items = cart.items.map((item: any) => {
    const subtotal = Number((item.product.price * item.quantity).toFixed(2));
    return {
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      subtotal,
      product: {
        id: item.product.id,
        title: item.product.title,
        price: item.product.price,
        images: item.product.images,
        stockQuantity: item.product.stockQuantity,
      },
    };
  });

  const totalPrice = Number(
    items.reduce((sum: number, item: any) => sum + item.subtotal, 0).toFixed(2)
  );
  const totalItems = items.reduce((sum: number, item: any) => sum + item.quantity, 0);

  return {
    id: cart.id,
    userId: cart.userId,
    items,
    totalItems,
    totalPrice,
  };
};

export const getOrCreateCart = async (userId: number) => {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { product: true },
        orderBy: { id: 'asc' },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: { product: true },
          orderBy: { id: 'asc' },
        },
      },
    });
  }

  return formatCartResponse(cart);
};

export const addItemToCart = async (userId: number, productId: number, quantity = 1) => {
  if (quantity < 1) {
    throw new CartError('Количество товара должно быть не менее 1', 400);
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new CartError('Товар не найден', 404);
  }

  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }

  const existingItem = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId,
    },
  });

  const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;

  if (newQuantity > product.stockQuantity) {
    throw new CartError(
      `Недостаточно товара на складе. Доступно: ${product.stockQuantity} шт.`,
      400
    );
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: newQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        quantity,
      },
    });
  }

  return getOrCreateCart(userId);
};

export const updateCartItemQuantity = async (
  userId: number,
  cartItemId: number,
  quantity: number
) => {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: {
      cart: true,
      product: true,
    },
  });

  if (!cartItem || cartItem.cart.userId !== userId) {
    throw new CartError('Позиция в корзине не найдена', 404);
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: cartItemId } });
    return getOrCreateCart(userId);
  }

  if (quantity > cartItem.product.stockQuantity) {
    throw new CartError(
      `Недостаточно товара на складе. Доступно: ${cartItem.product.stockQuantity} шт.`,
      400
    );
  }

  await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity },
  });

  return getOrCreateCart(userId);
};

export const removeCartItem = async (userId: number, cartItemId: number) => {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { cart: true },
  });

  if (!cartItem || cartItem.cart.userId !== userId) {
    throw new CartError('Позиция в корзине не найдена', 404);
  }

  await prisma.cartItem.delete({ where: { id: cartItemId } });

  return getOrCreateCart(userId);
};