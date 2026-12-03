const pino = require('pino');
const { config } = require('./config');

const logger = pino({
  level: config.logLevel,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      '*.password',
      '*.token',
      '*.mongoUri',
      '*.MONGO_URI',
    ],
    censor: '[REDACTED]',
  },
});

module.exports = { logger };
