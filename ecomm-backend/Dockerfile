# -------------------------------
# BASE IMAGE — PHP 8.3 FPM (ARM)
# -------------------------------
FROM --platform=linux/arm64 php:8.3-fpm AS base

# -------------------------------
# Install System Dependencies
# -------------------------------
RUN apt-get update && apt-get install -y \
    git curl zip unzip bash sudo \
    build-essential autoconf pkg-config \
    libzip-dev libicu-dev libpq-dev \
    libpng-dev libjpeg62-turbo-dev libfreetype6-dev \
    libwebp-dev libxpm-dev libonig-dev \
    chromium chromium-driver \
    libx11-dev libxcomposite-dev libxdamage-dev \
    libxi6 libxtst6 libnss3 libcups2 libxss1 libxrandr2 \
    libasound2 libatk1.0-0 libatk-bridge2.0-0 \
    libgtk-3-0 libgbm-dev libpango-1.0-0 libcairo2 \
    && docker-php-ext-configure gd \
        --with-freetype --with-jpeg --with-webp --with-xpm \
    && docker-php-ext-install \
        pdo pdo_pgsql intl mbstring zip gd pcntl sockets

# -------------------------------
# Install Redis (ARM-safe build)
# -------------------------------
RUN git clone https://github.com/phpredis/phpredis.git /usr/src/php/ext/redis \
    && cd /usr/src/php/ext/redis \
    && phpize \
    && ./configure \
    && make && make install \
    && docker-php-ext-enable redis

# -------------------------------
# Install Node.js 18 + Puppeteer
# -------------------------------
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs

ENV PUPPETEER_SKIP_DOWNLOAD=true
RUN npm install -g puppeteer

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

# -------------------------------
# PHP Memory
# -------------------------------
RUN echo "memory_limit=1024M" > /usr/local/etc/php/conf.d/memory-limit.ini

# -------------------------------
# Install Swoole
# -------------------------------
RUN pecl install swoole && docker-php-ext-enable swoole

WORKDIR /var/www/html

# ===========================================================
# COMPOSER STAGE (vendor)
# ===========================================================
FROM --platform=linux/arm64 php:8.3-cli AS vendor

RUN apt-get update && apt-get install -y \
    git curl zip unzip bash \
    build-essential autoconf pkg-config \
    libzip-dev libicu-dev libpq-dev \
    libpng-dev libjpeg62-turbo-dev libfreetype6-dev \
    libwebp-dev libxpm-dev libonig-dev

RUN docker-php-ext-configure gd \
    --with-freetype --with-jpeg --with-webp --with-xpm \
    && docker-php-ext-install \
       pdo pdo_pgsql intl mbstring zip gd pcntl sockets

# Redis again (vendor needs it)
RUN git clone https://github.com/phpredis/phpredis.git /usr/src/php/ext/redis \
    && cd /usr/src/php/ext/redis \
    && phpize \
    && ./configure \
    && make && make install \
    && docker-php-ext-enable redis

# Composer install
ENV PATH="/usr/local/bin:${PATH}"
RUN curl -sS https://getcomposer.org/installer | php \
    -- --install-dir=/usr/local/bin --filename=composer

WORKDIR /app
COPY . .
RUN COMPOSER_ALLOW_SUPERUSER=1 composer install \
    --no-dev --no-interaction --prefer-dist --optimize-autoloader

# ===========================================================
# RUNTIME STAGE
# ===========================================================
FROM base AS runtime

WORKDIR /var/www/html

# Copy vendor folder
COPY --from=vendor /app/vendor ./vendor

# Copy the full application
COPY . .

# -----------------------------------------------------------
# CRITICAL FIXES FOR STORAGE + URL ACCESS
# -----------------------------------------------------------

# Create storage symlink
RUN php artisan storage:link || true

# Fix permissions (important for queue + exports)
RUN chmod -R 775 storage bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

EXPOSE 8000

CMD ["php", "artisan", "octane:start", "--server=swoole", "--host=0.0.0.0", "--port=8000"]
