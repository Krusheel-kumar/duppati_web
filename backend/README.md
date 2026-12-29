# DUPPATI Cozy Home — Standalone Backend (Railway)

Standalone Node.js + Express backend for products, customer registration/login, orders, admin CRUD, and persistent image uploads.

## Deploy to Railway

1. Create a new Railway project from your GitHub repo (`Krusheel-kumar/duppati_web`).
2. In **Service Settings → General → Root Directory**, set:
   ```
   backend
   ```
3. Add a **Railway Volume** mounted at `/data` (this persists `catalog.json`, `orders.json`, `customers.json`, and uploaded product images across deployments).
4. Set **Environment Variables** in Railway:
   - `NODE_ENV=production`
   - `DATA_DIR=/data`
   - `CORS_ORIGIN=https://www.duppati.in,http://localhost:3000`
   - `ADMIN_EMAIL=admin@duppati.com`
   - `ADMIN_PASSWORD=<strong-password>`
   - `SESSION_SECRET=<random-32+-char-string>`
   - `ADMIN_SESSION_SECRET=<random-32+-char-string>`
5. Railway will run `npm install` and `npm start` (`node src/server.js`) and check `/health`.

## Local Run

```bash
cd backend
npm install
npm run dev
```
