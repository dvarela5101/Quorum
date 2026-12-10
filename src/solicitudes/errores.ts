/** El mismo error para lo que no existe y para lo que es de otro administrador. */
export class NoEncontrado extends Error {
  constructor() {
    super('no encontrado');
    this.name = 'NoEncontrado';
  }
}

export class TransicionInvalida extends Error {
  constructor(public readonly estado: string, operacion: string) {
    super(`No se puede ${operacion} una solicitud en estado ${estado}`);
    this.name = 'TransicionInvalida';
  }
}

export class DatoInvalido extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'DatoInvalido';
  }
}
