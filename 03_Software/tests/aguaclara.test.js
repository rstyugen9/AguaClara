'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { Repositorio } = require('../src/repository');
const { ServicioPipas, ErrorNegocio } = require('../src/service');
const { validarTransicion, TransicionInvalida } = require('../src/states');
const { main } = require('../src/cli');

function nuevo() {
  const repo = new Repositorio();
  repo.agregarColonia('Centro', 500);
  repo.agregarPipa('P-1', 10000);
  repo.agregarPipa('P-2', 5000);
  return new ServicioPipas(repo);
}

test('crear solicitud válida', () => {
  assert.strictEqual(nuevo().crearSolicitud(1, 3000, 2), 1);
});

test('colonia inexistente', () => {
  assert.throws(() => nuevo().crearSolicitud(99, 3000), ErrorNegocio);
});

for (const litros of [99, 20001, 0, -5, 10.5]) {
  test(`litros inválidos: ${litros}`, () => {
    assert.throws(() => nuevo().crearSolicitud(1, litros), ErrorNegocio);
  });
}

for (const litros of [100, 20000]) {
  test(`litros en el límite válido: ${litros}`, () => {
    assert.ok(nuevo().crearSolicitud(1, litros) > 0);
  });
}

test('prioridad inválida', () => {
  assert.throws(() => nuevo().crearSolicitud(1, 1000, 7), ErrorNegocio);
});

test('asignación por prioridad y capacidad', () => {
  const srv = nuevo();
  const baja = srv.crearSolicitud(1, 4000, 1);
  const alta = srv.crearSolicitud(1, 4000, 3);
  const res = new Map(srv.asignarPendientes());
  assert.strictEqual(res.get(alta), 2); // la prioritaria toma la pipa pequeña adecuada
  assert.strictEqual(res.get(baja), 1);
});

test('sin pipa suficiente queda pendiente', () => {
  const srv = nuevo();
  const id = srv.crearSolicitud(1, 15000);
  assert.deepStrictEqual(srv.asignarPendientes(), []);
  assert.strictEqual(srv.repo.obtenerSolicitud(id).estado, 'SOLICITADA');
});

test('ciclo completo libera la pipa', () => {
  const srv = nuevo();
  const id = srv.crearSolicitud(1, 4000);
  srv.asignarPendientes();
  srv.avanzar(id, 'EN_RUTA');
  srv.avanzar(id, 'ENTREGADA');
  assert.strictEqual(srv.repo.pipasLibres().length, 2);
});

test('transición inválida', () => {
  assert.throws(() => validarTransicion('SOLICITADA', 'ENTREGADA'), TransicionInvalida);
});

test('no se cancela una entrega ya realizada', () => {
  const srv = nuevo();
  const id = srv.crearSolicitud(1, 4000);
  srv.asignarPendientes();
  srv.avanzar(id, 'EN_RUTA');
  srv.avanzar(id, 'ENTREGADA');
  assert.throws(() => srv.avanzar(id, 'CANCELADA'), TransicionInvalida);
});

test('CLI rechaza litros inválidos con código 1', () => {
  process.env.AGUACLARA_DB = ':memory:';
  const errores = [];
  const codigo = main(['solicitar', '1', '50'], () => {}, (...m) => errores.push(m.join(' ')));
  assert.strictEqual(codigo, 1);
  assert.ok(errores.length > 0);
});
