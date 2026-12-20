'use strict';
// Carga datos ficticios y muestra el resultado. Funciona en Windows, Mac y Linux.
const fs = require('fs');
const path = require('path');

const db = path.join(__dirname, '..', 'demo.db');
fs.rmSync(db, { force: true });
process.env.AGUACLARA_DB = db;
const { main } = require('../src/cli');

const pasos = [
  ['colonia', 'Las Palmas', '1200'],
  ['colonia', 'El Mirador', '800'],
  ['pipa', 'ABC-123', '10000'],
  ['pipa', 'XYZ-789', '5000'],
  ['solicitar', '1', '8000', '3'],
  ['solicitar', '2', '4000', '2'],
  ['asignar'],
  ['listar'],
];
for (const paso of pasos) {
  if (main(paso) !== 0) process.exit(1);
}
