'use strict';
// Patrón State: transiciones válidas del ciclo de vida de una solicitud (RF-04).
const TRANSICIONES = {
  SOLICITADA: ['ASIGNADA', 'CANCELADA'],
  ASIGNADA: ['EN_RUTA', 'CANCELADA'],
  EN_RUTA: ['ENTREGADA'],
  ENTREGADA: [],
  CANCELADA: [],
};

class TransicionInvalida extends Error {}

function validarTransicion(actual, nuevo) {
  if (!(actual in TRANSICIONES)) throw new TransicionInvalida(`Estado desconocido: ${actual}`);
  if (!TRANSICIONES[actual].includes(nuevo)) {
    throw new TransicionInvalida(`No se puede pasar de ${actual} a ${nuevo}`);
  }
}

module.exports = { TRANSICIONES, TransicionInvalida, validarTransicion };
