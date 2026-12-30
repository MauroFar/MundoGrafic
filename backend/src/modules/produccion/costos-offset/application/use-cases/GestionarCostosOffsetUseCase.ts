import { AppError } from "../../../../../shared/errors/AppError";
import type {
  CategoriaCostoOffset,
  MaquinaOffset,
  ParametroCostoOffset,
  TipoMaquinaOffset,
  TipoTrabajoOffset,
  UnidadCobroOffset,
} from "../../domain/entities/OffsetCostos";
import type { OffsetCostosRepository } from "../../domain/repositories/OffsetCostosRepository";

const CATEGORIAS: readonly CategoriaCostoOffset[] = [
  "papel",
  "preprensa",
  "impresion",
  "laminado",
  "stamping_selectivo",
  "troquel_uv",
  "troquelado_corte",
  "pegado",
  "cajas_envio",
];

const UNIDADES: readonly UnidadCobroOffset[] = [
  "pliego",
  "fijo",
  "plancha",
  "millar_impresion",
  "millar_piezas",
  "pieza",
  "caja",
  "cm2_lamina",
  "cm2_x_laminas",
];

const TIPOS_MAQUINA: readonly TipoMaquinaOffset[] = ["prensa", "troqueladora", "pegadora"];
const ESTADOS = ["Activo", "Inactivo"] as const;

const validarId = (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("El identificador debe ser un entero positivo", 400);
  }
};

const validarNombre = (nombre: unknown, campo: string, maxLength: number) => {
  if (typeof nombre !== "string" || !nombre.trim()) {
    throw new AppError(`${campo} es obligatorio`, 400);
  }
  if (nombre.trim().length > maxLength) {
    throw new AppError(`${campo} no puede superar ${maxLength} caracteres`, 400);
  }
};

const validarOrden = (orden: unknown) => {
  if (orden !== undefined && (!Number.isInteger(Number(orden)) || Number(orden) < 0)) {
    throw new AppError("El orden debe ser un entero mayor o igual a cero", 400);
  }
};

const validarEstado = (estado: unknown) => {
  if (estado !== undefined && !ESTADOS.includes(estado as (typeof ESTADOS)[number])) {
    throw new AppError("El estado debe ser Activo o Inactivo", 400);
  }
};

const validarNoNegativo = (valor: unknown, campo: string) => {
  if (valor === undefined || valor === null || valor === "") return;
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero < 0) {
    throw new AppError(`${campo} debe ser un número mayor o igual a cero`, 400);
  }
};

const validarPositivo = (valor: unknown, campo: string) => {
  if (valor === undefined || valor === null || valor === "") return;
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) {
    throw new AppError(`${campo} debe ser un número mayor que cero`, 400);
  }
};

const validarEnteroPositivo = (valor: unknown, campo: string) => {
  if (valor === undefined || valor === null || valor === "") return;
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new AppError(`${campo} debe ser un entero mayor que cero`, 400);
  }
};

const validarTipoTrabajoIds = (ids: unknown) => {
  if (ids === undefined) return;
  if (!Array.isArray(ids) || ids.some((id) => !Number.isInteger(Number(id)) || Number(id) <= 0)) {
    throw new AppError("Los tipos de trabajo seleccionados no son válidos", 400);
  }
};

export class GestionarCostosOffsetUseCase {
  constructor(private readonly repository: OffsetCostosRepository) {}

  listarTiposTrabajo(): Promise<TipoTrabajoOffset[]> {
    return this.repository.listarTiposTrabajo();
  }

  async crearTipoTrabajo(input: Partial<TipoTrabajoOffset>, usuarioId: number | null) {
    validarNombre(input.codigo, "El código", 30);
    validarNombre(input.nombre, "El nombre", 100);
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(input.codigo!.trim())) {
      throw new AppError("El código solo puede contener minúsculas, números, guion y guion bajo", 400);
    }
    validarOrden(input.orden);
    if (input.activo !== undefined && typeof input.activo !== "boolean") {
      throw new AppError("El campo activo debe ser verdadero o falso", 400);
    }
    return this.repository.crearTipoTrabajo(input, usuarioId);
  }

  async actualizarTipoTrabajo(id: number, input: Partial<TipoTrabajoOffset>, usuarioId: number | null) {
    validarId(id);
    if (input.nombre !== undefined) validarNombre(input.nombre, "El nombre", 100);
    validarOrden(input.orden);
    validarEstadoActivo(input.activo);
    return this.repository.actualizarTipoTrabajo(id, input, usuarioId);
  }

  eliminarTipoTrabajo(id: number) {
    validarId(id);
    return this.repository.eliminarTipoTrabajo(id);
  }

  listarParametros(): Promise<ParametroCostoOffset[]> {
    return this.repository.listarParametros();
  }

  async crearParametro(input: Partial<ParametroCostoOffset>, usuarioId: number | null) {
    validarNombre(input.concepto, "El concepto", 180);
    if (!CATEGORIAS.includes(input.categoria as CategoriaCostoOffset)) {
      throw new AppError("Selecciona una categoría de costo Offset válida", 400);
    }
    if (!UNIDADES.includes(input.unidad_cobro as UnidadCobroOffset)) {
      throw new AppError("Selecciona una unidad de cobro Offset válida", 400);
    }
    validarParametro(input);
    validarOrden(input.orden);
    validarEstado(input.estado);
    validarTipoTrabajoIds(input.tipo_trabajo_ids);
    return this.repository.crearParametro(input, usuarioId);
  }

  async actualizarParametro(id: number, input: Partial<ParametroCostoOffset>, usuarioId: number | null) {
    validarId(id);
    if (input.concepto !== undefined) validarNombre(input.concepto, "El concepto", 180);
    if (input.categoria !== undefined && !CATEGORIAS.includes(input.categoria)) {
      throw new AppError("Selecciona una categoría de costo Offset válida", 400);
    }
    if (input.unidad_cobro !== undefined && !UNIDADES.includes(input.unidad_cobro)) {
      throw new AppError("Selecciona una unidad de cobro Offset válida", 400);
    }
    validarParametro(input);
    validarOrden(input.orden);
    validarEstado(input.estado);
    validarTipoTrabajoIds(input.tipo_trabajo_ids);
    return this.repository.actualizarParametro(id, input, usuarioId);
  }

  eliminarParametro(id: number) {
    validarId(id);
    return this.repository.eliminarParametro(id);
  }

  listarMaquinas(): Promise<MaquinaOffset[]> {
    return this.repository.listarMaquinas();
  }

  async crearMaquina(input: Partial<MaquinaOffset>, usuarioId: number | null) {
    validarNombre(input.nombre, "El nombre de la máquina", 150);
    if (!TIPOS_MAQUINA.includes(input.tipo_maquina as TipoMaquinaOffset)) {
      throw new AppError("Selecciona un tipo de máquina válido", 400);
    }
    validarMaquina(input);
    validarOrden(input.orden);
    validarEstado(input.estado);
    return this.repository.crearMaquina(input, usuarioId);
  }

  async actualizarMaquina(id: number, input: Partial<MaquinaOffset>, usuarioId: number | null) {
    validarId(id);
    if (input.nombre !== undefined) validarNombre(input.nombre, "El nombre de la máquina", 150);
    if (input.tipo_maquina !== undefined && !TIPOS_MAQUINA.includes(input.tipo_maquina)) {
      throw new AppError("Selecciona un tipo de máquina válido", 400);
    }
    validarMaquina(input);
    validarOrden(input.orden);
    validarEstado(input.estado);
    return this.repository.actualizarMaquina(id, input, usuarioId);
  }

  eliminarMaquina(id: number) {
    validarId(id);
    return this.repository.eliminarMaquina(id);
  }
}

const validarEstadoActivo = (activo: unknown) => {
  if (activo !== undefined && typeof activo !== "boolean") {
    throw new AppError("El campo activo debe ser verdadero o falso", 400);
  }
};

const validarParametro = (input: Partial<ParametroCostoOffset>) => {
  validarNoNegativo(input.precio_general, "El precio general");
  validarNoNegativo(input.precio_pm, "El precio PM");
  validarNoNegativo(input.precio_cd, "El precio CD");
  if (
    input.tipo_maquina_precio !== undefined
    && input.tipo_maquina_precio !== null
    && !TIPOS_MAQUINA.includes(input.tipo_maquina_precio)
  ) {
    throw new AppError("El tipo de máquina asociado al precio no es válido", 400);
  }
  if (
    input.precio_variable_por_cotizacion !== undefined
    && typeof input.precio_variable_por_cotizacion !== "boolean"
  ) {
    throw new AppError("El indicador de precio variable debe ser verdadero o falso", 400);
  }
  if (input.descripcion_cobro !== undefined && input.descripcion_cobro !== null) {
    if (typeof input.descripcion_cobro !== "string" || input.descripcion_cobro.length > 300) {
      throw new AppError("La descripción de cobro no puede superar 300 caracteres", 400);
    }
  }
};

const validarMaquina = (input: Partial<MaquinaOffset>) => {
  validarPositivo(input.medida_maxima_ancho_cm, "El ancho máximo");
  validarPositivo(input.medida_maxima_alto_cm, "El alto máximo");
  validarEnteroPositivo(input.velocidad_minima_hora, "La velocidad mínima por hora");
  validarEnteroPositivo(input.velocidad_maxima_hora, "La velocidad máxima por hora");
  validarNoNegativo(input.costo_operativo_millar, "El costo operativo por millar");
  validarNoNegativo(input.costo_comercial_millar, "El costo comercial por millar");

  const min = input.velocidad_minima_hora;
  const max = input.velocidad_maxima_hora;
  if (min !== undefined && max !== undefined && Number(min) > Number(max)) {
    throw new AppError("La velocidad mínima no puede superar la máxima", 400);
  }
};
