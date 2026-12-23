import dns from 'node:dns';
if (process.platform === 'win32') {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Order } from './models/Order.js';
import { Subscriber } from './models/Subscriber.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

let useMongo = false;
let reelsCache = { ts: 0, data: null };

const FALLBACK_REELS = [
  {
    id: 'reel-1',
    caption: 'Packaging your custom blush initial keychains with love ✨ @thelittlepour.in',
    media_type: 'VIDEO',
    media_url: '/insta/AQPPNspNifBU46I_nufZLyju0X-GuO1Z446tgD153Zvn3MMN6AukXGgq65RUqlXFQXqOlTsAMBehRMoSN0WOuEn_YWllUTkzr7bMSEs.mp4',
    thumbnail_url: '/products/kids-backpack.jpg',
    permalink: 'https://www.instagram.com/thelittlepour.in/',
    tag: 'PACKAGING SO GOOD',
  },
  {
    id: 'reel-2',
    caption: 'Blush Heart & Custom Initial "L" fresh out of the UV cure 🌸',
    media_type: 'VIDEO',
    media_url: '/insta/StorySaver.net-thelittlepour.in-Video-1798020112353.mp4',
    thumbnail_url: '/products/heart-blush.png',
    permalink: 'https://www.instagram.com/thelittlepour.in/',
    tag: 'THE LITTLE POUR FINDS',
  },
  {
    id: 'reel-3',
    caption: 'Pressed cherry blossom & gold leaf medallions ready for school bags 💛',
    media_type: 'IMAGE',
    thumbnail_url: '/products/blossom-disc.png',
    permalink: 'https://www.instagram.com/thelittlepour.in/',
    tag: 'HAND-POURED RESIN',
  },
  {
    id: 'reel-4',
    caption: 'Custom kid name tags & daisy meadow bookmarks made to order 🎀',
    media_type: 'IMAGE',
    thumbnail_url: '/products/daisy-bookmark.jpg',
    permalink: 'https://www.instagram.com/thelittlepour.in/',
    tag: '@THELITTLEPOUR.IN',
  },
];

app.use(cors());
app.use(express.json());

function readLocalDb() {
  try {
    if (!fs.existsSync(DB_FILE)) return { orders: [], subscribers: [] };
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return { orders: [], subscribers: [] };
  }
}

function writeLocalDb(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Instagram Reels feed (live via Instagram Graph API when INSTAGRAM_ACCESS_TOKEN is set)
app.get('/api/instagram/reels', async (_req, res) => {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const handle = process.env.INSTAGRAM_HANDLE || 'thelittlepour.in';

  if (!token) {
    return res.json({
      ok: true,
      source: 'curated',
      handle,
      reels: FALLBACK_REELS,
    });
  }

  // Return 5-minute cached response if fresh
  if (reelsCache.data && Date.now() - reelsCache.ts < 5 * 60 * 1000) {
    return res.json(reelsCache.data);
  }

  try {
    const fields = 'id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp';
    const url = `https://graph.instagram.com/me/media?fields=${fields}&limit=16&access_token=${encodeURIComponent(token)}`;
    const igRes = await fetch(url);
    const igJson = await igRes.json();

    if (!igRes.ok || igJson.error) {
      throw new Error(igJson.error?.message || `Instagram API ${igRes.status}`);
    }

    const allMedia = Array.isArray(igJson.data) ? igJson.data : [];
    const videos = allMedia.filter(
      (m) => m.media_product_type === 'REELS' || m.media_type === 'VIDEO'
    );
    const picked = (videos.length ? videos : allMedia).slice(0, 8);

    const payload = {
      ok: true,
      source: 'instagram',
      handle,
      reels: picked.length ? picked : FALLBACK_REELS,
    };
    reelsCache = { ts: Date.now(), data: payload };
    return res.json(payload);
  } catch (err) {
    console.warn('Instagram Graph API error, serving fallback:', err.message);
    return res.json({
      ok: true,
      source: 'curated',
      handle,
      reels: FALLBACK_REELS,
    });
  }
});

// Root & Health check
app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'little-pour-server' });
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    dbState: useMongo && mongoose.connection.readyState === 1 ? 'connected' : 'local-fallback',
  });
});

// List all orders & inquiries (newest first)
app.get('/api/orders', async (_req, res) => {
  try {
    if (useMongo) {
      const orders = await Order.find().sort({ createdAt: -1 }).lean();
      return res.json({ ok: true, orders });
    }
    const db = readLocalDb();
    return res.json({ ok: true, orders: db.orders });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Create an inquiry or confirmed order
app.post('/api/orders', async (req, res) => {
  try {
    const { mode, name, mobile, email, product, qty, note, address, city, pincode } = req.body;

    if (!name || !mobile || !email || !product) {
      return res.status(400).json({ ok: false, error: 'Name, mobile, email, and product are required.' });
    }
    if (mode === 'confirm' && (!address || !city || !pincode)) {
      return res.status(400).json({ ok: false, error: 'Address, city, and pincode are required to confirm an order.' });
    }

    const orderId = `LP-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;
    const status = mode === 'confirm' ? 'confirmed' : 'inquiry';
    const payload = {
      orderId,
      mode,
      status,
      name,
      mobile,
      email,
      product,
      qty: Number(qty) || 1,
      note: note || '',
      address: address || '',
      city: city || '',
      pincode: pincode || '',
    };

    if (useMongo) {
      const order = await Order.create(payload);
      return res.status(201).json({ ok: true, order });
    }

    const db = readLocalDb();
    const order = { ...payload, createdAt: new Date().toISOString() };
    db.orders.unshift(order);
    writeLocalDb(db);
    return res.status(201).json({ ok: true, order });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Update order status (admin)
app.patch('/api/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['inquiry', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ ok: false, error: 'Invalid status.' });
    }
    if (useMongo) {
      const order = await Order.findOneAndUpdate(
        { orderId: req.params.id },
        { status },
        { new: true }
      );
      if (!order) return res.status(404).json({ ok: false, error: 'Order not found.' });
      return res.json({ ok: true, order });
    }

    const db = readLocalDb();
    const order = db.orders.find((o) => o.orderId === req.params.id);
    if (!order) return res.status(404).json({ ok: false, error: 'Order not found.' });
    order.status = status;
    writeLocalDb(db);
    return res.json({ ok: true, order });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Cancel an order
app.patch('/api/orders/:id/cancel', async (req, res) => {
  try {
    if (useMongo) {
      const order = await Order.findOneAndUpdate(
        { orderId: req.params.id },
        { status: 'cancelled' },
        { new: true }
      );
      if (!order) return res.status(404).json({ ok: false, error: 'Order not found.' });
      return res.json({ ok: true, order });
    }

    const db = readLocalDb();
    const order = db.orders.find((o) => o.orderId === req.params.id);
    if (!order) return res.status(404).json({ ok: false, error: 'Order not found.' });
    order.status = 'cancelled';
    writeLocalDb(db);
    return res.json({ ok: true, order });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Remove an order
app.delete('/api/orders/:id', async (req, res) => {
  try {
    if (useMongo) {
      const deleted = await Order.findOneAndDelete({ orderId: req.params.id });
      if (!deleted) return res.status(404).json({ ok: false, error: 'Order not found.' });
      return res.json({ ok: true });
    }

    const db = readLocalDb();
    const before = db.orders.length;
    db.orders = db.orders.filter((o) => o.orderId !== req.params.id);
    if (db.orders.length === before) return res.status(404).json({ ok: false, error: 'Order not found.' });
    writeLocalDb(db);
    return res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Clear all orders
app.delete('/api/orders', async (_req, res) => {
  try {
    if (useMongo) {
      await Order.deleteMany({});
      return res.json({ ok: true });
    }
    const db = readLocalDb();
    db.orders = [];
    writeLocalDb(db);
    return res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// List all subscribers (admin)
app.get('/api/subscribers', async (_req, res) => {
  try {
    if (useMongo) {
      const subscribers = await Subscriber.find().sort({ createdAt: -1 }).lean();
      return res.json({ ok: true, subscribers });
    }
    const db = readLocalDb();
    return res.json({ ok: true, subscribers: db.subscribers });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Save subscriber / custom order email
app.post('/api/subscribers', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ ok: false, error: 'Email is required.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    if (useMongo) {
      const subscriber = await Subscriber.findOneAndUpdate(
        { email: cleanEmail },
        { email: cleanEmail },
        { upsert: true, new: true }
      );
      return res.status(201).json({ ok: true, subscriber });
    }

    const db = readLocalDb();
    let subscriber = db.subscribers.find((s) => s.email === cleanEmail);
    if (!subscriber) {
      subscriber = { email: cleanEmail, createdAt: new Date().toISOString() };
      db.subscribers.unshift(subscriber);
      writeLocalDb(db);
    }
    return res.status(201).json({ ok: true, subscriber });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

async function start() {
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 6000 });
      useMongo = true;
      console.log('Connected to MongoDB Atlas (little_pour)');
    } catch (err) {
      useMongo = false;
      console.warn('MongoDB Atlas unavailable (check IP whitelist). Using local JSON fallback:', err.message);
    }
  }
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start();
