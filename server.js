const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const products = [
  { id: 1, name: 'Aurora Lamp', price: 39.99, category: 'Home', stock: 8, image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80' },
  { id: 2, name: 'Nova Headphones', price: 89.5, category: 'Electronics', stock: 5, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80' },
  { id: 3, name: 'Terra Backpack', price: 54.0, category: 'Travel', stock: 12, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' }
];

const orders = [];
const users = [
  { id: 1, email: 'admin@example.com', password: 'admin123', role: 'admin' },
  { id: 2, email: 'user@example.com', password: 'user123', role: 'user' }
];

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/products', (req, res) => res.json(products));

app.post('/api/products', (req, res) => {
  const { name, price, category, stock, image } = req.body;
  if (!name || !price) return res.status(400).json({ message: 'Name and price are required.' });

  const product = { id: Date.now(), name, price: Number(price), category: category || 'General', stock: Number(stock || 0), image: image || '' };
  products.push(product);
  res.status(201).json(product);
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((item) => item.email === email && item.password === password);
  if (!user) return res.status(401).json({ message: 'Invalid credentials.' });
  res.json({ id: user.id, email: user.email, role: user.role });
});

app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const { customer, items, total } = req.body;
  if (!customer || !items?.length) return res.status(400).json({ message: 'Customer and items are required.' });

  const order = { id: Date.now(), customer, items, total: Number(total || 0), status: 'Placed' };
  orders.push(order);
  res.status(201).json(order);
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));
