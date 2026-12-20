'use strict';
// Lógica de negocio: validación, asignación y ciclo de vida (RF-01..RF-05).
const { validarTransicion } = require('./states');

const LITROS_MIN = 100;
const LITROS_MAX = 20000;

class ErrorNegocio extends Error {}

class ServicioPipas {
  constructor(repo) {
    this.repo = repo;
  }

  crearSolicitud(coloniaId, litros, prioridad = 1) {
    if (!this.repo.coloniaExiste(coloniaId)) throw new ErrorNegocio('La colonia no existe');
    if (!Number.isInteger(litros) || litros < LITROS_MIN || litros > LITROS_MAX) {
      throw new ErrorNegocio(`Litros debe estar entre ${LITROS_MIN} y ${LITROS_MAX}`);
    }
    if (![1, 2, 3].includes(prioridad)) {
      throw new ErrorNegocio('Prioridad debe ser 1 (baja), 2 (media) o 3 (alta)');
    }
    return this.repo.agregarSolicitud(coloniaId, litros, prioridad);
  }

  // Asigna por prioridad la pipa libre más pequeña que alcance (RF-03).
  asignarPendientes() {
    const asignaciones = [];
    const libres = this.repo.pipasLibres();
    for (const sol of this.repo.pendientes()) {
      const idx = libres.findIndex((p) => p.capacidad_l >= sol.litros);
      if (idx === -1) continue;
      const [pipa] = libres.splice(idx, 1);
      this._cambiar(sol.id, 'ASIGNADA', pipa.id);
      this.repo.marcarPipa(pipa.id, false);
      asignaciones.push([sol.id, pipa.id]);
    }
    return asignaciones;
  }

  avanzar(id, nuevo) {
    const sol = this.repo.obtenerSolicitud(id);
    if (!sol) throw new ErrorNegocio('La solicitud no existe');
    this._cambiar(id, nuevo);
    if ((nuevo === 'ENTREGADA' || nuevo === 'CANCELADA') && sol.pipa_id) {
      this.repo.marcarPipa(sol.pipa_id, true);
    }
  }

  _cambiar(id, nuevo, pipaId = null) {
    const sol = this.repo.obtenerSolicitud(id);
    validarTransicion(sol.estado, nuevo);
    this.repo.actualizarEstado(id, nuevo, pipaId);
  }
}

module.exports = { ServicioPipas, ErrorNegocio, LITROS_MIN, LITROS_MAX };
