function cargarConfig(env = process.env) {
  const required = ['MONGO_URI', 'CORS_ORIGIN'];
  const missing = required.filter((k) => !env[k] || !String(env[k]).trim());

  if (missing.length) {
    console.error(`[taskflow-api] Faltan variables de entorno obligatorias: ${missing.join(', ')}`);
    process.exit(1);
  }

  return {
    port: Number(env.PORT ?? 3000),
    mongoUri: env.MONGO_URI,
    corsOrigin: env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean),
    logLevel: env.LOG_LEVEL ?? 'info',
    mongoRetries: Number(env.MONGO_RETRIES ?? 5),
    mongoRetryDelayMs: Number(env.MONGO_RETRY_DELAY_MS ?? 3000),
  };
}

const config = cargarConfig();

module.exports = { config, cargarConfig };
