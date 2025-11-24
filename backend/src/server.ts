import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { produtosController } from './controllers/produtosController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGINS = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:3000'];

// Middleware
app.use(cors({
  origin: CORS_ORIGINS,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Routes
app.get('/api/produtos', (req, res) => produtosController.listarTodos(req, res));
app.get('/api/sku/:sku', (req, res) => produtosController.obterPorSKU(req, res));
app.get('/api/produtos/:id', (req, res) => produtosController.obterPorId(req, res));
app.get('/api/produtos/categoria/:categoria', (req, res) => produtosController.obterPorCategoria(req, res));
app.get('/api/buscar', (req, res) => produtosController.buscar(req, res));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Rota não encontrada',
    path: req.path,
  });
});

// Error Handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Erro:', err);
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor',
  });
});

app.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
  console.log(`📁 CORS habilitado para: ${CORS_ORIGINS.join(', ')}`);
  console.log(`📱 WhatsApp: ${process.env.WHATSAPP_NUMBER}`);
});

export default app;
