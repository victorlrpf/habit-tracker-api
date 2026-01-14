import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import routes from './routes';
import { errorHandler } from './middlewares/error.middleware';

const app: any = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/', (req: any, res: any) => {
  res.json({
    message: '🧠 Habit Tracker API',
    version: '1.0.0',
    status: 'online',
    motto: 'Disciplina não nasce. Ela se versiona.',
  });
});

app.get('/health', (req: any, res: any) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api', routes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req: any, res: any) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Start server
app.listen(env.port, () => {
  console.log(`🚀 Servidor rodando na porta ${env.port}`);
  console.log(`📝 Ambiente: ${env.nodeEnv}`);
  console.log(`🧠 Habit Tracker API - "Disciplina não nasce. Ela se versiona."`);
});

export default app;
