import prisma from '../../config/prisma';

export const applyPromoCode = async (code: string, cartTotal: number) => {
  const promo = await prisma.promoCode.findUnique({
    where: { code },
  });

  if (!promo || !promo.isActive) {
    throw new Error('Промокод недействителен или неактивен');
  }

  const discountAmount = cartTotal * (promo.discountPercentage / 100);
  const finalTotal = cartTotal - discountAmount;

  return {
    message: 'Промокод успешно применен',
    code: promo.code,
    discountPercentage: promo.discountPercentage,
    originalTotal: cartTotal,
    discountAmount: discountAmount,
    finalTotal: finalTotal,
  };
};