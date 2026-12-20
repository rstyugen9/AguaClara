'use strict';
// Pruebas de la CLI (issue #5). Usan un archivo SQLite temporal por prueba,
// porque cada llamada a main() abre su propio Repositorio.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { main } = require('../src/cli');

const directorio = fs.mkdtempSync(path.join(os.tmpdir(), 'aguaclara-cli-'));
let contador = 0;

test.after(() => {
  try { fs.rmSync(directorio, { recursive: true, force: true, maxRetries: 3 }); } catch { /* Windows puede mantener el archivo abierto */ }
});

// Devuelve una función "ejecutar" ligada a una base temporal nueva.
function entorno() {
  process.env.AGUACLARA_DB = path.join(directorio, `prueba-${++contador}.db`);
  return (...args) => {
    const salida = [];
    const errores = [];
    const codigo = main(args, (...m) => salida.push(m.join(' ')), (...m) => errores.push(m.join(' ')));
    return { codigo, salida, errores };
  };
}

test('CLI: ayuda muestra los comandos con código 0', () => {
  const ejecutar = entorno();
  const r = ejecutar('ayuda');
  assert.strictEqual(r.codigo, 0);
  assert.ok(r.salida[0].includes('Comandos:'));
});

test('CLI: sin argumentos muestra la ayuda', () => {
  const ejecutar = entorno();
  const r = ejecutar();
  assert.strictEqual(r.codigo, 0);
  assert.ok(r.salida[0].includes('solicitar'));
});

test('CLI: comando desconocido devuelve código 1', () => {
  const ejecutar = entorno();
  const r = ejecutar('inexistente');
  assert.strictEqual(r.codigo, 1);
  assert.deepStrictEqual(r.errores, ['Comando desconocido: inexistente']);
});

test('CLI: flujo completo colonia, pipa, solicitar, asignar, listar y avanzar', () => {
  const ejecutar = entorno();
  assert.deepStrictEqual(ejecutar('colonia', 'Centro', '500').salida, ['Colonia 1']);
  assert.deepStrictEqual(ejecutar('pipa', 'P-1', '10000').salida, ['Pipa 1']);
  assert.deepStrictEqual(ejecutar('solicitar', '1', '4000', '3').salida, ['Solicitud 1']);

  const antes = ejecutar('listar');
  assert.strictEqual(antes.codigo, 0);
  assert.ok(antes.salida[0].includes('#1 colonia=1 4000L prio=3 SOLICITADA'));

  const asignar = ejecutar('asignar');
  assert.strictEqual(asignar.codigo, 0);
  assert.deepStrictEqual(asignar.salida, ['Solicitud 1 -> pipa 1']);

  assert.ok(ejecutar('listar').salida[0].includes('ASIGNADA pipa=1'));

  // el estado se acepta en minúsculas (la CLI lo convierte a mayúsculas)
  assert.deepStrictEqual(ejecutar('avanzar', '1', 'en_ruta').salida, ['OK']);
  assert.deepStrictEqual(ejecutar('avanzar', '1', 'ENTREGADA').salida, ['OK']);
  assert.ok(ejecutar('listar').salida[0].includes('ENTREGADA'));
});

test('CLI: asignar sin solicitudes pendientes no imprime nada y devuelve 0', () => {
  const ejecutar = entorno();
  const r = ejecutar('asignar');
  assert.strictEqual(r.codigo, 0);
  assert.deepStrictEqual(r.salida, []);
});

test('CLI: listar sin solicitudes no imprime nada y devuelve 0', () => {
  const ejecutar = entorno();
  const r = ejecutar('listar');
  assert.strictEqual(r.codigo, 0);
  assert.deepStrictEqual(r.salida, []);
});

test('CLI: transición inválida devuelve código 1', () => {
  const ejecutar = entorno();
  ejecutar('colonia', 'Centro', '500');
  ejecutar('pipa', 'P-1', '10000');
  ejecutar('solicitar', '1', '4000');
  const r = ejecutar('avanzar', '1', 'ENTREGADA'); // SOLICITADA -> ENTREGADA no es válida
  assert.strictEqual(r.codigo, 1);
  assert.ok(r.errores.length > 0);
});

test('CLI: prioridad inválida devuelve código 1', () => {
  const ejecutar = entorno();
  ejecutar('colonia', 'Centro', '500');
  const r = ejecutar('solicitar', '1', '1000', '7');
  assert.strictEqual(r.codigo, 1);
  assert.ok(r.errores.length > 0);
});