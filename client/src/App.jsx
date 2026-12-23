import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, SlidersHorizontal, Sparkles } from 'lucide-react';
import Header from './components/Header.jsx';
import ProductCard from './components/ProductCard.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Footer from './components/Footer.jsx';

const request = async (path, options) => {
  const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } });
  if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || 'Something went wrong'); }
  return response.status === 204 ? null : response.json();
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ itemCount: 0, subtotal: 0, shipping: 0, total: 0 });
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [cartOpen, setCartOpen] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [addedId, setAddedId] = useState(null);

  const loadCart = useCallback(async () => {
    const [cart, totals] = await Promise.all([request('/cart'), request('/cart/summary')]);
    setItems(cart); setSummary(totals);
  }, []);
  useEffect(() => { request('/products').then(setProducts).catch(e => setError(e.message)).finally(() => setBusy(false)); loadCart().catch(e => setError(e.message)); }, [loadCart]);
  useEffect(() => { const timer = setTimeout(() => { const path = query.trim() ? `/products/search?q=${encodeURIComponent(query.trim())}` : '/products'; request(path).then(setProducts).catch(e => setError(e.message)); }, 220); return () => clearTimeout(timer); }, [query]);
  const categories = useMemo(() => ['All', ...new Set(products.map(p => p.category))], [products]);
  const visible = useMemo(() => products.filter(p => category === 'All' || p.category === category), [products, category]);
  const refresh = async (action) => { try { setError(''); await action(); await loadCart(); } catch (e) { setError(e.message); } };
  const add = product => refresh(() => request('/cart', { method: 'POST', body: JSON.stringify({ productId: product.id, quantity: 1 }) })).then(() => { setAddedId(product.id); setTimeout(() => setAddedId(null), 900); });
  const update = (id, quantity) => refresh(() => request(`/cart/${id}`, { method: 'PUT', body: JSON.stringify({ quantity }) }));
  const remove = id => refresh(() => request(`/cart/${id}`, { method: 'DELETE' }));
  const clear = () => refresh(() => request('/cart', { method: 'DELETE' }));

  return <><div id="top"/><div className="announcement"><Sparkles size={13}/> Complimentary shipping on orders over $75. <a href="#shop">Discover the edit <ArrowRight size={12}/></a></div><Header query={query} setQuery={setQuery} count={summary.itemCount} onCart={() => setCartOpen(true)}/><main><section className="hero"><div className="hero-copy"><span className="eyebrow">THE EVERYDAY EDIT · VOL. 04</span><h1>Good things,<br/><em>well chosen.</em></h1><p>Useful objects, enduring design, and small details that make the everyday feel a little more special.</p><a className="hero-link" href="#shop">Shop the collection <ArrowRight size={16}/></a><span className="hero-index">01 — 04</span></div><div className="hero-visual"><img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1100&q=85" alt="Warm, sunlit modern living room"/><div className="hero-stamp"><span>THOUGHTFULLY</span><b>made for<br/>every day</b><span>EST. WITH INTENTION</span></div><span className="hero-caption">THE HOME, REIMAGINED</span></div></section><section className="collection" id="shop"><div className="section-heading"><div><span className="eyebrow">FIND YOUR NEW FAVORITE</span><h2>The good stuff<span>.</span></h2></div><p>Curated pieces for a life well lived.<br/>Keep what feels like you.</p></div><div className="catalog-toolbar"><span>{visible.length} pieces to explore</span><div className="filters"><SlidersHorizontal size={15}/><span>Filter by</span><select aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select></div></div>{error && <div className="error-banner">{error} <button onClick={() => { setError(''); request('/products').then(setProducts).catch(e => setError(e.message)); }}>Try again</button></div>}{busy ? <div className="loading">Finding good things<span>•••</span></div> : visible.length ? <div className="product-grid">{visible.map(product => <ProductCard key={product.id} product={product} onAdd={add} added={addedId === product.id}/>)}</div> : <div className="no-results">No pieces found. Try a different search.</div>}<div className="more-link">A thoughtful collection, always evolving <ArrowDown size={15}/></div></section><section className="story" id="story"><span className="eyebrow">A BETTER KIND OF EVERYDAY</span><h2>Less, but more <em>meaningful.</em></h2><p>We believe the things you live with should earn their place. A considered edit of pieces made to be used, loved, and kept close.</p></section></main><Footer/><CartDrawer open={cartOpen} items={items} summary={summary} onClose={() => setCartOpen(false)} onUpdate={update} onRemove={remove} onClear={clear}/></>;
}
