-- CreateIndex
CREATE INDEX `products_price_idx` ON `products`(`price`);

-- CreateIndex
CREATE INDEX `products_rating_idx` ON `products`(`rating`);

-- CreateIndex
CREATE INDEX `products_created_at_idx` ON `products`(`created_at`);

-- CreateIndex
CREATE INDEX `products_title_idx` ON `products`(`title`);

-- CreateIndex
CREATE INDEX `products_price_title_idx` ON `products`(`price`, `title`);
