import express from 'express';
import cors from 'cors';
import { getDatabase } from './config/database.js';
import missoesRoutes from './routes/missoes.routes.js';
import personagensRoutes from './routes/personagens.routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Garante inicialização do banco SQLite ao subir o servidor
getDatabase();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ servico: 'NextLevel API', banco: 'sqlite', status: 'online' });
});

app.use('/api/personagens', personagensRoutes);
app.use('/api/missoes', missoesRoutes);

app.use((req, res) => {
  res.status(404).json({
    erro: {
      status: 404,
      mensagem: `Rota ${req.method} ${req.originalUrl} não encontrada.`,
      detalhes: []
    }
  });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      erro: {
        status: 400,
        mensagem: 'JSON inválido no corpo da requisição.',
        detalhes: []
      }
    });
  }

  const status = err.status || 500;
  const mensagem = err.message || 'Erro interno no servidor da API.';
  const detalhes = Array.isArray(err.detalhes) ? err.detalhes : [];

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    erro: {
      status,
      mensagem,
      detalhes
    }
  });
});

app.listen(PORT, () => {
  console.log(`NextLevel API (SQLite) rodando em http://localhost:${PORT}`);
});