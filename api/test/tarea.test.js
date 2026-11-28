const test = require('node:test');
const assert = require('node:assert/strict');
const Tarea = require('../src/models/Tarea');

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
