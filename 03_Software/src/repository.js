'use strict';
// Patrón Repository: único módulo que conoce SQLite (bajo acoplamiento).
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite'); // SQLite incluido en Node >= 22.13

const ESQUEMA = path.join(__dirname, '..', 'database', 'schema.sql');

class Repositorio {
  constructor(ruta = ':memory:') {
    this.db = new DatabaseSync(ruta);
    this.db.exec(fs.readFileSync(ESQUEMA, 'utf8'));
  }
  agregarColonia(nombre, habitantes) {
    return Number(this.db.prepare('INSERT INTO colonias(nombre, habitantes) VALUES (?, ?)')
      .run(nombre, habitantes).lastInsertRowid);
  }
  agregarPipa(placa, capacidad) {
    return Number(this.db.prepare('INSERT INTO pipas(placa, capacidad_l) VALUES (?, ?)')
      .run(placa, capacidad).lastInsertRowid);
  }
  agregarSolicitud(coloniaId, litros, prioridad) {
    return Number(this.db.prepare(
      "INSERT INTO solicitudes(colonia_id, litros, prioridad, estado) VALUES (?, ?, ?, 'SOLICITADA')")
      .run(coloniaId, litros, prioridad).lastInsertRowid);
  }
  obtenerSolicitud(id) {
    return this.db.prepare('SELECT * FROM solicitudes WHERE id=?').get(id);
  }
  coloniaExiste(id) {
    return this.db.prepare('SELECT 1 FROM colonias WHERE id=?').get(id) !== undefined;
  }
  pendientes() {
    return this.db.prepare(
      "SELECT * FROM solicitudes WHERE estado='SOLICITADA' ORDER BY prioridad DESC, id ASC").all();
  }
  pipasLibres() {
    return this.db.prepare('SELECT * FROM pipas WHERE disponible=1 ORDER BY capacidad_l ASC').all();
  }
  actualizarEstado(id, estado, pipaId = null) {
    this.db.prepare('UPDATE solicitudes SET estado=?, pipa_id=COALESCE(?, pipa_id) WHERE id=?')
      .run(estado, pipaId, id);
  }
  marcarPipa(id, disponible) {
    this.db.prepare('UPDATE pipas SET disponible=? WHERE id=?').run(disponible ? 1 : 0, id);
  }
  listarSolicitudes() {
    return this.db.prepare('SELECT * FROM solicitudes ORDER BY id').all();
  }
}

module.exports = { Repositorio };
