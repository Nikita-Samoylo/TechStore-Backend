import prisma from '../src/config/prisma';

const initialProducts = [
  {
    title: 'Portable Bluetooth Speaker',
    description:
      'Take your music anywhere with this powerful portable speaker. Delivers rich, immersive sound with deep bass. Waterproof design perfect for outdoor adventures and pool parties.',
    price: 12999,
    rating: 4.5,
    stockQuantity: 25,
    images: [
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775393/photo-1674303324806-7018a739ed11.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775393/photo-1674303324806-7018a739ed11.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775393/photo-1674303324806-7018a739ed11.jpg',
    ],
  },
  {
    title: 'Premium Wireless Headphones',
    description:
      'Experience premium sound with comfortable over-ear design and active noise canceling. Long battery life and stable Bluetooth connection make them ideal for everyday use and travel.',
    price: 29999,
    rating: 5.0,
    stockQuantity: 15,
    images: [
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775436/photo-1760708368699-69cb9ed56f52.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775436/photo-1760708368699-69cb9ed56f52.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775436/photo-1760708368699-69cb9ed56f52.jpg',
    ],
  },
  {
    title: 'Professional DSLR Camera',
    description:
      'Capture stunning photos and smooth 4K video with a professional-grade DSLR. Designed for creators who need fast autofocus, excellent low-light performance, and reliable build quality.',
    price: 249999,
    rating: 5.0,
    stockQuantity: 8,
    images: [
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775457/photo-1532272278764-53cd1fe53f72.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775457/photo-1532272278764-53cd1fe53f72.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775457/photo-1532272278764-53cd1fe53f72.jpg',
    ],
  },
  {
    title: 'Professional Laptop Pro',
    description:
      'A powerful laptop built for productivity and performance. Enjoy fast multitasking, quick storage, and a premium display—perfect for work, study, and creative tasks.',
    price: 189999,
    rating: 4.5,
    stockQuantity: 12,
    images: [
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775473/photo-1673431738089-c4fc9c2e96a7.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775473/photo-1673431738089-c4fc9c2e96a7.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775473/photo-1673431738089-c4fc9c2e96a7.jpg',
    ],
  },
  {
    title: 'Smart Fitness Watch Ultra',
    description:
      'Track your workouts, heart rate, and daily activity with a lightweight fitness watch. Built-in GPS and water resistance help you stay active indoors and outdoors.',
    price: 44999,
    rating: 4.0,
    stockQuantity: 30,
    images: [
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775488/photo-1665860455418-017fa50d29bc.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775488/photo-1665860455418-017fa50d29bc.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775488/photo-1665860455418-017fa50d29bc.jpg',
    ],
  },
  {
    title: 'Ultra-Thin Tablet Pro',
    description:
      'A sleek, ultra-thin tablet with a vibrant display and plenty of storage. Great for reading, streaming, note-taking, and light creative work on the go.',
    price: 79999,
    rating: 4.5,
    stockQuantity: 18,
    images: [
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775501/photo-1740637977676-c8040b41dc7a.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775501/photo-1740637977676-c8040b41dc7a.jpg',
      'https://res.cloudinary.com/uxzaiwnm/image/upload/v1794775501/photo-1740637977676-c8040b41dc7a.jpg',
    ],
  },
];

async function main() {
  const existingCount = await prisma.product.count();

  if (existingCount === 0) {
    for (const p of initialProducts) {
      await prisma.product.create({ data: p });
    }
    console.log('✅ Товары успешно добавлены в базу');
  } else {
    console.log(`ℹ️ В базе уже есть ${existingCount} товаров, создание пропущено`);
  }

  await prisma.promoCode.upsert({
    where: { code: 'SAVE10' },
    update: {},
    create: {
      code: 'SAVE10',
      discountPercentage: 10,
      isActive: true,
    },
  });

  console.log('✅ Промокод SAVE10 проверен/обновлён');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());