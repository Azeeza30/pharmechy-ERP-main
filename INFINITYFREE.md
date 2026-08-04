# InfinityFree deployment guide

This project can be hosted on InfinityFree using a split setup:

- React frontend as a static site
- Laravel backend as a PHP app

## 1) Build the frontend

Run this locally:

```bash
cd client
npm run build
```

The production build will be written to the `client/dist` folder.

## 2) Upload the frontend to InfinityFree

Upload the contents of `client/dist` to the root of your InfinityFree `public_html` folder.

The included `client/public/.htaccess` file enables SPA routing for React.

## 3) Upload the Laravel backend

Upload the contents of the `server-laravel` folder to a subfolder such as `laravel/` on InfinityFree.

Then create a `.htaccess` file in your main domain root with:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteRule ^(.*)$ laravel/public/$1 [L]
</IfModule>
```

This makes the Laravel app respond from your main domain while keeping the frontend in the root.

## 4) Configure the Laravel environment

In InfinityFree, create a MySQL database and update the Laravel `.env` file with:

```env
APP_URL=https://your-domain.com
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=your_database_name
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
```

## 5) Run database migrations

Because InfinityFree does not provide `php artisan` access in the same way as local development, you can either:

- import the SQL schema manually, or
- use a hosting control panel tool if available

For this Laravel app, the migration file is already prepared in:

- `server-laravel/database/migrations/2026_08_04_081050_create_medicines_table.php`

## 6) Point the frontend to your hosted API

Set the frontend API URL in the build environment:

```env
VITE_API_URL=https://your-laravel-domain/api
```

Then rebuild the frontend:

```bash
cd client
npm run build
```
