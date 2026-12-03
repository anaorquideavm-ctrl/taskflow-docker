const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const pinoHttp = require('pino-http');
const { config } = require('./config');
const { logger } = require('./logger');
const tareasRouter = require('./routes/tareas');

const app = express();

app.use(
  cors({
    origin: config.corsOrigin,
  })
);
app.use(express.json());
app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === '/health',
    },
  })
);

app.get('/health', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
      return res.status(503).json({ status: 'error', db: 'down' });
    }
    await mongoose.connection.db.admin().ping();
    return res.json({ status: 'ok', db: 'connected', uptime: Math.round(process.uptime()) });
  } catch (err) {
    logger.error({ err: err.message }, 'Error en healthcheck de MongoDB');
    return res.status(503).json({ status: 'error', db: 'down' });
  }
});

app.use('/api/tareas', tareasRouter);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

module.exports = app;
