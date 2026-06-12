import { useEffect, useMemo, useState } from 'react';

const API = '/api';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('user@example.com');
  const [password, setPassword] = useState('user123');
  const [orders, setOrders] = useState([]);
  const [adminMode, setAdminMode] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', category: 'General', stock: '0', image: '' });

  useEffect(() => {
    fetch(`${API}/products`).then((res) => res.json()).then(setProducts);
    fetch(`${API}/orders`).then((res) => res.json()).then(setOrders);
  }, []);

  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2), [cart]);

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) return current.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      return [...current, { ...product, qty: 1 }];
    });
  };

  const login = async () => {
    const res = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message || 'Login failed');
    setUser(data);
    setAdminMode(data.role === 'admin');
  };

  const checkout = async () => {
    if (!cart.length) return alert('Cart is empty');
    const res = await fetch(`${API}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer: user?.email || 'guest@example.com', items: cart, total })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message || 'Checkout failed');
    setOrders((prev) => [data, ...prev]);
    setCart([]);
    alert(`Order placed: ${data.id}`);
  };

  const addProduct = async () => {
    const res = await fetch(`${API}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct)
    });
    const data = await res.json();
    if (!res.ok) return alert(data.message || 'Failed to add product');
    setProducts((prev) => [data, ...prev]);
    setNewProduct({ name: '', price: '', category: 'General', stock: '0', image: '' });
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', background: '#0f172a', color: '#e2e8f0', minHeight: '100vh', padding: 24 }}>
      <h1 style={{ marginBottom: 8 }}>UrbanCart</h1>
      <p style={{ color: '#cbd5e1', marginBottom: 24 }}>Basic online store with product catalog, cart, checkout, and role-based access.</p>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
        <div style={{ background: '#111827', padding: 20, borderRadius: 16 }}>
          <h2>Login</h2>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" style={inputStyle} />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" style={inputStyle} />
          <button onClick={login} style={buttonStyle}>Sign in</button>
          {user && <p style={{ color: '#86efac' }}>Welcome {user.email} ({user.role})</p>}
        </div>

        <div style={{ background: '#111827', padding: 20, borderRadius: 16 }}>
          <h2>Cart</h2>
          {cart.length === 0 ? <p>No items yet.</p> : cart.map((item) => (
            <div key={item.id} style={rowStyle}>
              <span>{item.name} x {item.qty}</span>
              <strong>${(item.price * item.qty).toFixed(2)}</strong>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #334155', marginTop: 12, paddingTop: 12 }}>
            <strong>Total</strong>
            <strong>${total}</strong>
          </div>
          <button onClick={checkout} style={buttonStyle}>Checkout</button>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginTop: 24 }}>
        <div style={{ background: '#111827', padding: 20, borderRadius: 16 }}>
          <h2>Catalog</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {products.map((product) => (
              <article key={product.id} style={{ background: '#1f2937', borderRadius: 16, overflow: 'hidden' }}>
                <img src={product.image || 'https://via.placeholder.com/300x180'} alt={product.name} style={{ width: '100%', height: 130, objectFit: 'cover' }} />
                <div style={{ padding: 12 }}>
                  <h3 style={{ margin: '0 0 4px' }}>{product.name}</h3>
                  <p style={{ color: '#cbd5e1', fontSize: 13, marginBottom: 8 }}>{product.category}</p>
                  <p style={{ marginBottom: 8 }}>${product.price}</p>
                  <button onClick={() => addToCart(product)} style={buttonStyle}>Add to cart</button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside style={{ background: '#111827', padding: 20, borderRadius: 16 }}>
          <h2>Admin Tools</h2>
          <p style={{ color: '#cbd5e1' }}>Use admin credentials: admin@example.com / admin123</p>
          {adminMode ? (
            <>
              <input value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="Product name" style={inputStyle} />
              <input value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} placeholder="Price" style={inputStyle} />
              <input value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} placeholder="Category" style={inputStyle} />
              <input value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} placeholder="Stock" style={inputStyle} />
              <input value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} placeholder="Image URL" style={inputStyle} />
              <button onClick={addProduct} style={buttonStyle}>Add product</button>
            </>
          ) : <p>Sign in as admin to manage products.</p>}

          <h3 style={{ marginTop: 20 }}>Order Tracking</h3>
          {orders.map((order) => (
            <div key={order.id} style={{ background: '#1f2937', borderRadius: 12, padding: 10, marginBottom: 10 }}>
              <strong>#{order.id}</strong>
              <div style={{ color: '#bfdbfe', fontSize: 12 }}>{order.customer}</div>
              <div style={{ color: '#86efac', fontSize: 12 }}>Status: {order.status}</div>
            </div>
          ))}
        </aside>
      </section>
    </div>
  );
}

const inputStyle = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', marginBottom: 10, borderRadius: 10, border: '1px solid #334155', background: '#0f172a', color: '#fff' };
const buttonStyle = { width: '100%', padding: '10px 12px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #22d3ee, #6366f1)', color: '#fff', fontWeight: 700, cursor: 'pointer' };
const rowStyle = { display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: '#e2e8f0' };
