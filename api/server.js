import { readFileSync } from 'node:fs';
import express from 'express';
import { MongoClient } from 'mongodb';
import { createClient } from 'redis';

const secret = (name) => readFileSync(`/run/secrets/${name}`, 'utf8').trim();

const mongo = new MongoClient(
  `mongodb://app:${encodeURIComponent(secret('mongo_password'))}@mongo:27017/?authSource=admin`,
);
const redis = createClient({ url: 'redis://redis:6379', password: secret('redis_password') });
redis.on('error', (err) => console.error('redis:', err.message));

await mongo.connect();
await redis.connect();
const items = mongo.db('app').collection('items');

const app = express();
app.use(express.json({ limit: '10kb' }));

app.get('/api/healthz', async (req, res) => {
  await Promise.all([mongo.db('admin').command({ ping: 1 }), redis.ping()]);
  res.send('ok');
});

app.get('/api/items', async (req, res) => {
  const cached = await redis.get('items');
  if (cached) return res.json({ source: 'cache', items: JSON.parse(cached) });
  const list = await items.find({}, { projection: { _id: 0 } }).toArray();
  await redis.set('items', JSON.stringify(list), { EX: 10 });
  res.json({ source: 'db', items: list });
});

app.post('/api/items', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name || name.length > 100) return res.status(400).json({ error: 'name: 1 to 100 characters' });
  await items.insertOne({ name });
  await redis.del('items');
  res.status(201).json({ name });
});

app.listen(3000, () => console.log('API listening on 3000'));
