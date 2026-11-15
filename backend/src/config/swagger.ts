export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'TechStore REST API',
    version: '1.0.0',
    description: 'Документация REST API интернет-магазина (Express + Prisma + MySQL + Memcached)',
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Локальный сервер разработки',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Product: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Беспроводные наушники Sony WH-1000XM5' },
          description: { type: 'string', example: 'Флагманские наушники с активным шумоподавлением' },
          price: { type: 'number', example: 349.99 },
          rating: { type: 'number', example: 4.9 },
          images: {
            type: 'array',
            items: { type: 'string' },
            example: [
              'https://res.cloudinary.com/demo/image/upload/img1.jpg',
              'https://res.cloudinary.com/demo/image/upload/img2.jpg',
              'https://res.cloudinary.com/demo/image/upload/img3.jpg',
            ],
          },
          stockQuantity: { type: 'integer', example: 15 },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      CartItem: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          productId: { type: 'integer', example: 1 },
          quantity: { type: 'integer', example: 2 },
          subtotal: { type: 'number', example: 699.98 },
          product: { $ref: '#/components/schemas/Product' },
        },
      },
      Cart: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          userId: { type: 'integer', example: 1 },
          items: {
            type: 'array',
            items: { $ref: '#/components/schemas/CartItem' },
          },
          totalItems: { type: 'integer', example: 2 },
          totalPrice: { type: 'number', example: 699.98 },
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Регистрация нового пользователя',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'user@example.com' },
                  password: { type: 'string', minLength: 6, example: 'password123' },
                  role: { type: 'string', enum: ['CUSTOMER', 'ADMIN'], example: 'CUSTOMER' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Пользователь успешно зарегистрирован' },
          400: { description: 'Ошибка валидации или email уже занят' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Авторизация и получение JWT-токена',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'user@example.com' },
                  password: { type: 'string', example: 'password123' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Успешный вход, возвращен JWT токен' },
          401: { description: 'Неверный email или пароль' },
        },
      },
    },
    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'Получить список товаров (пагинация, поиск, фильтрация, сортировка, кэширование)',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Номер страницы' },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 }, description: 'Товаров на странице' },
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Поиск по названию или описанию' },
          { name: 'min_price', in: 'query', schema: { type: 'number' }, description: 'Минимальная цена' },
          { name: 'max_price', in: 'query', schema: { type: 'number' }, description: 'Максимальная цена' },
          { name: 'min_rating', in: 'query', schema: { type: 'number' }, description: 'Минимальный рейтинг' },
          { name: 'sort_by', in: 'query', schema: { type: 'string', enum: ['price', 'title'] }, description: 'Поле сортировки' },
          { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] }, description: 'Направление сортировки' },
        ],
        responses: {
          200: {
            description: 'Список товаров с метаданными пагинации',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    items: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
                    meta: {
                      type: 'object',
                      properties: {
                        total_items: { type: 'integer', example: 42 },
                        total_pages: { type: 'integer', example: 4 },
                        current_page: { type: 'integer', example: 1 },
                        limit: { type: 'integer', example: 12 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Products (Admin)'],
        summary: 'Создать новый товар с загрузкой изображений в Cloudinary (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['title', 'description', 'price', 'stock_quantity', 'images'],
                properties: {
                  title: { type: 'string', example: 'MacBook Pro 14' },
                  description: { type: 'string', example: 'Ноутбук Apple на чипе M3 Pro' },
                  price: { type: 'number', example: 1999.99 },
                  rating: { type: 'number', example: 5.0 },
                  stock_quantity: { type: 'integer', example: 10 },
                  images: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                    description: 'Минимум 3 изображения товара',
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Товар успешно создан' },
          400: { description: 'Ошибка валидации (меньше 3 картинок или не заполнены поля)' },
          401: { description: 'Не авторизован' },
          403: { description: 'Доступ запрещен (требуется роль ADMIN)' },
        },
      },
    },
    '/api/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Получить товар по ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: {
            description: 'Данные товара',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } },
          },
          404: { description: 'Товар не найден' },
        },
      },
      patch: {
        tags: ['Products (Admin)'],
        summary: 'Обновить данные товара (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  price: { type: 'number' },
                  rating: { type: 'number' },
                  stock_quantity: { type: 'integer' },
                  images: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Товар успешно обновлен' },
          403: { description: 'Доступ запрещен (требуется роль ADMIN)' },
          404: { description: 'Товар не найден' },
        },
      },
      delete: {
        tags: ['Products (Admin)'],
        summary: 'Удалить товар и очистить кэш каталога (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Товар удален' },
          403: { description: 'Доступ запрещен (требуется роль ADMIN)' },
          404: { description: 'Товар не найден' },
        },
      },
    },
    '/api/cart': {
      get: {
        tags: ['Cart'],
        summary: 'Получить корзину текущего пользователя',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Содержимое корзины',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Cart' } } },
          },
          401: { description: 'Не авторизован' },
        },
      },
    },
    '/api/cart/items': {
      post: {
        tags: ['Cart'],
        summary: 'Добавить товар в корзину',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId'],
                properties: {
                  productId: { type: 'integer', example: 1 },
                  quantity: { type: 'integer', default: 1, example: 1 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Товар добавлен в корзину' },
          400: { description: 'Недостаточно товара на складе или неверные данные' },
          404: { description: 'Товар не найден' },
        },
      },
    },
    '/api/cart/items/{id}': {
      patch: {
        tags: ['Cart'],
        summary: 'Изменить количество товара в корзине',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' }, description: 'ID позиции корзины (CartItem)' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['quantity'],
                properties: {
                  quantity: { type: 'integer', example: 3 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Количество обновлено' },
          400: { description: 'Превышен остаток на складе' },
          404: { description: 'Позиция не найдена' },
        },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Удалить позицию из корзины',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' }, description: 'ID позиции корзины (CartItem)' }],
        responses: {
          200: { description: 'Позиция удалена' },
          404: { description: 'Позиция не найдена' },
        },
      },
    },
    '/api/cart/apply-promo': {
      post: {
        tags: ['Cart'],
        summary: 'Применить промокод к корзине (например, SAVE10)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['code'],
                properties: {
                  code: { type: 'string', example: 'SAVE10' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Промокод успешно применен, рассчитана итоговая стоимость со скидкой' },
          400: { description: 'Недействительный или неактивный промокод' },
        },
      },
    },
  },
};