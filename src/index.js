import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import shipmentsRouter from './routes/shipments.js';
import { connectDB } from './config/db.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Tranship backend activo' });
});

app.use('/api/shipments', shipmentsRouter);

async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`Backend ejecutándose en http://localhost:${port}`);
  });
}

startServer();
