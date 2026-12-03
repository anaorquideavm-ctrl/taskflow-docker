process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/taskflow-test';
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:8080';
process.env.LOG_LEVEL = 'silent';

const test = require('node:test');
const assert = require('node:assert/strict');
const Tarea = require('../src/models/Tarea');
const { cargarConfig } = require('../src/config');
const app = require('../src/app');

test('Tarea model validates required titulo and default values', () => {
  const doc = new Tarea({ titulo: 'Configurar pipeline CI/CD' });
  const err = doc.validateSync();
  assert.equal(err, undefined);
  assert.equal(doc.completada, false);
  assert.equal(doc.prioridad, 'media');
});

test('Tarea model rejects missing titulo', () => {
  const doc = new Tarea({});
  const err = doc.validateSync();
  assert.ok(err);
  assert.ok(err.errors.titulo);
});

test('cargarConfig devuelve la configuración cuando existen las variables requeridas', () => {
  const cfg = cargarConfig({
    MONGO_URI: 'mongodb://localhost:27017/taskflow',
    CORS_ORIGIN: 'https://taskflow.vercel.app,http://localhost:8080',
    PORT: '4000',
  });
  assert.equal(cfg.port, 4000);
  assert.deepEqual(cfg.corsOrigin, ['https://taskflow.vercel.app', 'http://localhost:8080']);
  assert.equal(cfg.logLevel, 'info');
});

test('GET /health responde 503 cuando MongoDB no está conectado', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.status, 'error');
    assert.equal(body.db, 'down');
  } finally {
    server.close();
  }
});
