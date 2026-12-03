const mongoose = require('mongoose');
const { config } = require('./config');
const { logger } = require('./logger');
const app = require('./app');

async function conectarConReintentos() {
  for (let intento = 1; intento <= config.mongoRetries; intento++) {
    try {
      await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
      logger.info('Conectado a MongoDB');
      return;
    } catch (err) {
      logger.error(
        { intento, maxIntentos: config.mongoRetries, err: err.message },
        'Error al conectar a MongoDB'
      );
      if (intento === config.mongoRetries) throw err;
      await new Promise((r) => setTimeout(r, config.mongoRetryDelayMs));
    }
  }
}

conectarConReintentos()
  .then(() => {
    app.listen(config.port, () => {
      logger.info({ port: config.port }, 'API de TaskFlow escuchando');
    });
  })
  .catch(() => {
    logger.fatal('No se pudo conectar a MongoDB tras varios intentos. Saliendo.');
    process.exit(1);
  });

process.on('SIGTERM', async () => {
  logger.info('SIGTERM recibido, cerrando conexiones...');
  await mongoose.connection.close();
  process.exit(0);
});
