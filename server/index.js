import express from 'express';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 4000;
app.use(cors());
app.use(express.json());

let productsCache;
let cart = [];
let nextCartId = 1;

async function getProducts() {
  if (!productsCache) {
    const response = await fetch('https://dummyjson.com/products?limit=0');
    if (!response.ok) throw new Error('Product source is unavailable');
    const data = await response.json();
    productsCache = data.products;
  }
  return productsCache;
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/products/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (!q) return res.json([]);
    const products = await getProducts();
    res.json(products.filter(p => `${p.title} ${p.description} ${p.category} ${p.brand || ''}`.toLowerCase().includes(q)));
  } catch (error) { next(error); }
});
app.get('/products', async (_req, res, next) => {
  try { res.json(await getProducts()); } catch (error) { next(error); }
});
app.get('/products/:id', async (req, res, next) => {
  try {
    const product = (await getProducts()).find(p => p.id === Number(req.params.id));
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (error) { next(error); }
});

app.get('/cart', (_req, res) => res.json(cart));
app.get('/cart/summary', (_req, res) => {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ itemCount, subtotal: Number(subtotal.toFixed(2)), shipping: itemCount ? 8 : 0, total: Number((subtotal + (itemCount ? 8 : 0)).toFixed(2)) });
});
app.post('/cart', async (req, res, next) => {
  try {
    const productId = Number(req.body.productId);
    const quantity = Number(req.body.quantity ?? 1);
    if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ error: 'productId and positive integer quantity are required' });
    const product = (await getProducts()).find(p => p.id === productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const existing = cart.find(item => item.productId === productId);
    if (existing) existing.quantity += quantity;
    else cart.push({ id: nextCartId++, productId, title: product.title, thumbnail: product.thumbnail, price: product.price, quantity });
    res.status(201).json(cart.find(item => item.productId === productId));
  } catch (error) { next(error); }
});
app.put('/cart/:id', (req, res) => {
  const item = cart.find(row => row.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Cart item not found' });
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ error: 'quantity must be a positive integer' });
  item.quantity = quantity;
  res.json(item);
});
app.delete('/cart/:id', (req, res) => {
  const before = cart.length;
  cart = cart.filter(item => item.id !== Number(req.params.id));
  if (cart.length === before) return res.status(404).json({ error: 'Cart item not found' });
  res.status(204).end();
});
app.delete('/cart', (_req, res) => { cart = []; res.status(204).end(); });

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(502).json({ error: 'Unable to load products from DummyJSON' });
});

app.listen(port, () => console.log(`Shop API listening on http://localhost:${port}`));
