'use strict';
const test = require('node:test');
const assert = require('node:assert');

// FALLO CONTROLADO: esta prueba falla a propósito para demostrar que el
// pipeline bloquea un cambio defectuoso. Se retira en el commit siguiente.
test('fallo controlado del pipeline', () => {
  assert.strictEqual(1 + 1, 3);
});
