#!/usr/bin/env node
'use strict';
// Interfaz de línea de comandos. Uso: node src/cli.js ayuda
const { Repositorio } = require('./repository');
const { ServicioPipas, ErrorNegocio } = require('./service');
const { TransicionInvalida } = require('./states');

const AYUDA = `Comandos:
  colonia <nombre> <habitantes>
  pipa <placa> <capacidad_l>
  solicitar <colonia_id> <litros> [prioridad 1-3]
  asignar
  avanzar <solicitud_id> <estado>
  listar
Variable AGUACLARA_DB define el archivo de base de datos (por defecto aguaclara.db).`;

function main(argv, salida = console.log, errorSalida = console.error) {
  const [cmd, ...a] = argv;
  if (!cmd || cmd === 'ayuda' || cmd === '--help') { salida(AYUDA); return 0; }
  const repo = new Repositorio(process.env.AGUACLARA_DB || 'aguaclara.db');
  const srv = new ServicioPipas(repo);
  const num = (v) => Number(v);
  try {
    switch (cmd) {
      case 'colonia': salida('Colonia', repo.agregarColonia(a[0], num(a[1]))); break;
      case 'pipa': salida('Pipa', repo.agregarPipa(a[0], num(a[1]))); break;
      case 'solicitar':
        salida('Solicitud', srv.crearSolicitud(num(a[0]), num(a[1]), a[2] ? num(a[2]) : 1)); break;
      case 'asignar':
        for (const [s, p] of srv.asignarPendientes()) salida(`Solicitud ${s} -> pipa ${p}`);
        break;
      case 'avanzar': srv.avanzar(num(a[0]), String(a[1]).toUpperCase()); salida('OK'); break;
      case 'listar':
        for (const r of repo.listarSolicitudes()) {
          salida(`#${r.id} colonia=${r.colonia_id} ${r.litros}L prio=${r.prioridad} ${r.estado} pipa=${r.pipa_id}`);
        }
        break;
      default: errorSalida(`Comando desconocido: ${cmd}`); return 1;
    }
  } catch (e) {
    if (e instanceof ErrorNegocio || e instanceof TransicionInvalida || /constraint/i.test(e.message)) {
      errorSalida('Error:', e.message);
      return 1;
    }
    throw e;
  }
  return 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { main };
