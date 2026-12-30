import type { Database } from "../../../../../db/database";
import type {
  MaquinaOffset,
  ParametroCostoOffset,
  TipoTrabajoOffset,
} from "../../domain/entities/OffsetCostos";
import type { OffsetCostosRepository } from "../../domain/repositories/OffsetCostosRepository";

const PARAMETER_FIELDS = [
  ["concepto", "concepto"],
  ["categoria", "categoria"],
  ["unidad_cobro", "unidad_cobro"],
  ["precio_general", "precio_general"],
  ["precio_pm", "precio_pm"],
  ["precio_cd", "precio_cd"],
  ["tipo_maquina_precio", "tipo_maquina_precio"],
  ["precio_variable_por_cotizacion", "precio_variable_por_cotizacion"],
  ["descripcion_cobro", "descripcion_cobro"],
  ["estado", "estado"],
  ["orden", "orden"],
] as const;

const MACHINE_FIELDS = [
  ["nombre", "nombre"],
  ["tipo_maquina", "tipo_maquina"],
  ["medida_maxima_ancho_cm", "medida_maxima_ancho_cm"],
  ["medida_maxima_alto_cm", "medida_maxima_alto_cm"],
  ["velocidad_minima_hora", "velocidad_minima_hora"],
  ["velocidad_maxima_hora", "velocidad_maxima_hora"],
  ["costo_operativo_millar", "costo_operativo_millar"],
  ["costo_comercial_millar", "costo_comercial_millar"],
  ["estado", "estado"],
  ["orden", "orden"],
] as const;

export class PgOffsetCostosRepository implements OffsetCostosRepository {
  constructor(private readonly client: Database) {}

  async listarTiposTrabajo(): Promise<TipoTrabajoOffset[]> {
    const result = await this.client.query(
      `SELECT id, codigo, nombre, activo, orden
       FROM tipos_trabajo_offset
       ORDER BY orden ASC, nombre ASC`,
    );
    return result.rows;
  }

  async crearTipoTrabajo(input: Partial<TipoTrabajoOffset>, usuarioId: number | null): Promise<TipoTrabajoOffset> {
    const result = await this.client.query(
      `INSERT INTO tipos_trabajo_offset (codigo, nombre, activo, orden, usuario_creacion_id, usuario_modificacion_id)
       VALUES ($1, $2, $3, $4, $5, $5)
       RETURNING id, codigo, nombre, activo, orden`,
      [input.codigo!.trim(), input.nombre!.trim(), input.activo ?? true, input.orden ?? 9999, usuarioId],
    );
    return result.rows[0];
  }

  async actualizarTipoTrabajo(
    id: number,
    input: Partial<TipoTrabajoOffset>,
    usuarioId: number | null,
  ): Promise<TipoTrabajoOffset | null> {
    const result = await this.client.query(
      `UPDATE tipos_trabajo_offset
       SET nombre = COALESCE($1, nombre),
           activo = COALESCE($2, activo),
           orden = COALESCE($3, orden),
           usuario_modificacion_id = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING id, codigo, nombre, activo, orden`,
      [input.nombre?.trim(), input.activo, input.orden, usuarioId, id],
    );
    return result.rows[0] || null;
  }

  async eliminarTipoTrabajo(id: number): Promise<boolean> {
    const result = await this.client.query(
      `DELETE FROM tipos_trabajo_offset WHERE id = $1 RETURNING id`,
      [id],
    );
    return result.rows.length > 0;
  }

  async listarParametros(): Promise<ParametroCostoOffset[]> {
    const result = await this.client.query(
      `SELECT p.*,
              COALESCE(
                array_agg(r.tipo_trabajo_offset_id ORDER BY r.tipo_trabajo_offset_id)
                  FILTER (WHERE r.tipo_trabajo_offset_id IS NOT NULL),
                ARRAY[]::int[]
              ) AS tipo_trabajo_ids
       FROM parametros_costos_offset p
       LEFT JOIN parametros_costos_offset_tipos_trabajo r
         ON r.parametro_costo_offset_id = p.id
       GROUP BY p.id
       ORDER BY p.orden ASC, p.categoria ASC, p.concepto ASC`,
    );
    return result.rows;
  }

  async crearParametro(
    input: Partial<ParametroCostoOffset>,
    usuarioId: number | null,
  ): Promise<ParametroCostoOffset> {
    return this.client.transaction(async () => {
      const result = await this.client.query(
        `INSERT INTO parametros_costos_offset (
           concepto, categoria, unidad_cobro, precio_general, precio_pm, precio_cd,
           tipo_maquina_precio, precio_variable_por_cotizacion, descripcion_cobro,
           estado, orden, usuario_creacion_id, usuario_modificacion_id
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $12)
         RETURNING id`,
        [
          input.concepto!.trim(),
          input.categoria,
          input.unidad_cobro,
          input.precio_general ?? null,
          input.precio_pm ?? null,
          input.precio_cd ?? null,
          input.tipo_maquina_precio ?? null,
          input.precio_variable_por_cotizacion ?? false,
          input.descripcion_cobro?.trim() || null,
          input.estado ?? "Activo",
          input.orden ?? 9999,
          usuarioId,
        ],
      );
      const id = result.rows[0].id as number;
      await this.sincronizarTiposTrabajo(id, input.tipo_trabajo_ids ?? []);
      return this.obtenerParametro(id);
    });
  }

  async actualizarParametro(
    id: number,
    input: Partial<ParametroCostoOffset>,
    usuarioId: number | null,
  ): Promise<ParametroCostoOffset | null> {
    return this.client.transaction(async () => {
      const values: unknown[] = [];
      const setters: string[] = [];
      const inputRecord = input as Record<string, unknown>;

      for (const [field, column] of PARAMETER_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(inputRecord, field)) {
          values.push(field === "concepto" && typeof inputRecord[field] === "string"
            ? inputRecord[field].trim()
            : inputRecord[field]);
          setters.push(`${column} = $${values.length}`);
        }
      }

      values.push(usuarioId);
      setters.push(`usuario_modificacion_id = $${values.length}`);
      setters.push("updated_at = CURRENT_TIMESTAMP");
      values.push(id);

      const result = await this.client.query(
        `UPDATE parametros_costos_offset
         SET ${setters.join(", ")}
         WHERE id = $${values.length}
         RETURNING id`,
        values,
      );

      if (!result.rows[0]) return null;
      if (Array.isArray(input.tipo_trabajo_ids)) {
        await this.sincronizarTiposTrabajo(id, input.tipo_trabajo_ids);
      }
      return this.obtenerParametro(id);
    });
  }

  async eliminarParametro(id: number): Promise<boolean> {
    const result = await this.client.query(
      `DELETE FROM parametros_costos_offset WHERE id = $1 RETURNING id`,
      [id],
    );
    return result.rows.length > 0;
  }

  async listarMaquinas(): Promise<MaquinaOffset[]> {
    const result = await this.client.query(
      `SELECT id, nombre, tipo_maquina, medida_maxima_ancho_cm, medida_maxima_alto_cm,
              velocidad_minima_hora, velocidad_maxima_hora, costo_operativo_millar,
              costo_comercial_millar, estado, orden
       FROM maquinas_offset
       ORDER BY orden ASC, tipo_maquina ASC, nombre ASC`,
    );
    return result.rows;
  }

  async crearMaquina(input: Partial<MaquinaOffset>, usuarioId: number | null): Promise<MaquinaOffset> {
    const result = await this.client.query(
      `INSERT INTO maquinas_offset (
         nombre, tipo_maquina, medida_maxima_ancho_cm, medida_maxima_alto_cm,
         velocidad_minima_hora, velocidad_maxima_hora, costo_operativo_millar,
         costo_comercial_millar, estado, orden, usuario_creacion_id, usuario_modificacion_id
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11)
       RETURNING id, nombre, tipo_maquina, medida_maxima_ancho_cm, medida_maxima_alto_cm,
                 velocidad_minima_hora, velocidad_maxima_hora, costo_operativo_millar,
                 costo_comercial_millar, estado, orden`,
      [
        input.nombre!.trim(),
        input.tipo_maquina,
        input.medida_maxima_ancho_cm ?? null,
        input.medida_maxima_alto_cm ?? null,
        input.velocidad_minima_hora ?? null,
        input.velocidad_maxima_hora ?? null,
        input.costo_operativo_millar ?? null,
        input.costo_comercial_millar ?? null,
        input.estado ?? "Activo",
        input.orden ?? 9999,
        usuarioId,
      ],
    );
    return result.rows[0];
  }

  async actualizarMaquina(
    id: number,
    input: Partial<MaquinaOffset>,
    usuarioId: number | null,
  ): Promise<MaquinaOffset | null> {
    const values: unknown[] = [];
    const setters: string[] = [];
    const inputRecord = input as Record<string, unknown>;

    for (const [field, column] of MACHINE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(inputRecord, field)) {
        values.push(field === "nombre" && typeof inputRecord[field] === "string"
          ? inputRecord[field].trim()
          : inputRecord[field]);
        setters.push(`${column} = $${values.length}`);
      }
    }

    values.push(usuarioId);
    setters.push(`usuario_modificacion_id = $${values.length}`);
    setters.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    const result = await this.client.query(
      `UPDATE maquinas_offset
       SET ${setters.join(", ")}
       WHERE id = $${values.length}
       RETURNING id, nombre, tipo_maquina, medida_maxima_ancho_cm, medida_maxima_alto_cm,
                 velocidad_minima_hora, velocidad_maxima_hora, costo_operativo_millar,
                 costo_comercial_millar, estado, orden`,
      values,
    );
    return result.rows[0] || null;
  }

  async eliminarMaquina(id: number): Promise<boolean> {
    const result = await this.client.query(
      `DELETE FROM maquinas_offset WHERE id = $1 RETURNING id`,
      [id],
    );
    return result.rows.length > 0;
  }

  private async obtenerParametro(id: number): Promise<ParametroCostoOffset> {
    const result = await this.client.query(
      `SELECT p.*,
              COALESCE(
                array_agg(r.tipo_trabajo_offset_id ORDER BY r.tipo_trabajo_offset_id)
                  FILTER (WHERE r.tipo_trabajo_offset_id IS NOT NULL),
                ARRAY[]::int[]
              ) AS tipo_trabajo_ids
       FROM parametros_costos_offset p
       LEFT JOIN parametros_costos_offset_tipos_trabajo r
         ON r.parametro_costo_offset_id = p.id
       WHERE p.id = $1
       GROUP BY p.id`,
      [id],
    );
    return result.rows[0];
  }

  private async sincronizarTiposTrabajo(parametroId: number, tipoTrabajoIds: number[]) {
    const ids = [...new Set(tipoTrabajoIds.map(Number))];
    await this.client.query(
      `DELETE FROM parametros_costos_offset_tipos_trabajo
       WHERE parametro_costo_offset_id = $1`,
      [parametroId],
    );
    if (ids.length === 0) return;

    const values = ids.map((_, index) => `($1, $${index + 2})`).join(", ");
    await this.client.query(
      `INSERT INTO parametros_costos_offset_tipos_trabajo
         (parametro_costo_offset_id, tipo_trabajo_offset_id)
       VALUES ${values}`,
      [parametroId, ...ids],
    );
  }
}
