# Forma shopping cart

A responsive React storefront backed by an Express API. Product data comes from DummyJSON; only the server contacts DummyJSON. The cart is held in server memory for this demo, so it resets when the API process restarts.

## Run locally

1. Install Node.js 18 or newer.
2. From this folder, install dependencies:

   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

3. Start both apps in development:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173`. The Express API listens at `http://localhost:4000`.

To run only the API, use `npm start`. To create a production client build, use `npm run build`.

## API

The client calls these same-origin paths through Vite's development proxy:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/products` | Get all products |
| GET | `/products/:id` | Get one product |
| GET | `/products/search?q=phone` | Search title, description, category, and brand |
| POST | `/cart` | Add `{ "productId": 1, "quantity": 1 }` |
| GET | `/cart` | Get cart items |
| GET | `/cart/summary` | Get item count, subtotal, shipping, and total |
| PUT | `/cart/:id` | Set `{ "quantity": 2 }` |
| DELETE | `/cart/:id` | Remove one cart item |
| DELETE | `/cart` | Clear the cart |

## Structure

- `server/index.js` — Express routes, DummyJSON product fetch/cache, and in-memory cart.
- `client/src/App.jsx` — storefront state, data loading, and cart interactions.
- `client/src/components/` — header, product cards, and cart drawer.
- `client/src/styles.css` — responsive storefront styling.

## How it works

1. Express fetches `https://dummyjson.com/products?limit=0` on the first product request and caches the result in memory.
2. The React app requests `/products`, `/products/search`, and `/cart` routes from Express. Vite proxies those paths to port 4000 while developing.
3. Add, quantity change, remove, clear, and summary actions are handled by Express. The summary includes a flat $8 shipping fee when the cart is non-empty.
4. The cart is intentionally in-memory for this starter app. Add a persistent database and user/session ownership before using it as a multi-user store.
