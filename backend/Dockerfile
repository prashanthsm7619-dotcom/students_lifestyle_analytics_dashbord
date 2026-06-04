FROM php:8.4-alpine AS builder

RUN apk add --no-cache \
    git curl libpng-dev oniguruma-dev libxml2-dev zip unzip

RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd xml

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

COPY composer.json ./

RUN composer install --no-dev --optimize-autoloader --no-interaction --no-progress --no-scripts

COPY . .

# Runtime stage
FROM php:8.4-alpine

RUN apk add --no-cache libpng oniguruma libxml2

WORKDIR /var/www

COPY --from=builder /var/www /var/www

EXPOSE 8000

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
