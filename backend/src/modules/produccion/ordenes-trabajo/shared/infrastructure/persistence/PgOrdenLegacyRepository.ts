import type { Database } from "../../../../../../db/database";
import type {
  CreateOrdenLegacyInput,
  IOrdenLegacyRepository,
  ListOrdenLegacyFilters,
  UpdateOrdenLegacyInput,
} from "../../domain/repositories/IOrdenLegacyRepository";
/**
 * PgOrdenLegacyRepository
 * ──────────────────────────────────────────────────────────────────────────
 * Repositorio que trabaja con el esquema real de la tabla orden_trabajo tal
 * como fue construido: nombre_cliente, fecha_creacion, etc.
 * Coexiste con PgOrdenCommandRepository (esquema clean) sin conflicto.
 */

export type {
  CreateOrdenLegacyInput,
  UpdateOrdenLegacyInput,
} from "../../domain/repositories/IOrdenLegacyRepository";

export class PgOrdenLegacyRepository implements IOrdenLegacyRepository {
  constructor(private readonly client: Database) {}

  // ─── CREATE ────────────────────────────────────────────────────────────────

  async create(input: CreateOrdenLegacyInput): Promise<any> {
    const result = await this.client.query(
      `INSERT INTO orden_trabajo (
         nombre_cliente, orden_compra, contacto, email, telefono,
         fecha_creacion, fecha_entrega, fecha_aprobacion_artes, notas_observaciones,
         id_cotizacion, id_detalle_cotizacion, tipo_orden, created_by,
         artes_aprobados, estado_orden_offset_id, estado_orden_digital_id
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING id, numero_orden`,
      [
        input.nombre_cliente,
        input.orden_compra ?? null,
        input.contacto ?? null,
        input.email ?? null,
        input.telefono ?? null,
        input.fecha_creacion ?? null,
        input.fecha_entrega ?? null,
        input.fecha_aprobacion_artes ?? null,
        input.notas_observaciones ?? null,
        input.id_cotizacion ?? null,
        input.id_detalle_cotizacion ?? null,
        input.tipo_orden,
        input.created_by,
        input.artes_aprobados ?? false,
        input.estado_orden_offset_id ?? null,
        input.estado_orden_digital_id ?? null,
      ],
    );
    return result.rows[0];
  }

  // ─── UPDATE ────────────────────────────────────────────────────────────────

  async update(id: number, input: UpdateOrdenLegacyInput): Promise<any> {
    const fields: string[] = [];
    const values: any[] = [];
    let p = 1;

    const add = (col: string, val: any) => { fields.push(`${col} = $${p++}`); values.push(val); };

    if (input.nombre_cliente !== undefined)        add('nombre_cliente', input.nombre_cliente);
    if (input.orden_compra !== undefined)           add('orden_compra', input.orden_compra);
    if (input.contacto !== undefined)               add('contacto', input.contacto);
    if (input.email !== undefined)                  add('email', input.email);
    if (input.telefono !== undefined)               add('telefono', input.telefono);
    if (input.fecha_creacion !== undefined)         add('fecha_creacion', input.fecha_creacion);
    if (input.fecha_entrega !== undefined)          add('fecha_entrega', input.fecha_entrega);
    if (input.fecha_aprobacion_artes !== undefined) add('fecha_aprobacion_artes', input.fecha_aprobacion_artes);
    if (input.notas_observaciones !== undefined)    add('notas_observaciones', input.notas_observaciones);
    if (input.id_detalle_cotizacion !== undefined)  add('id_detalle_cotizacion', input.id_detalle_cotizacion);
    if (input.tipo_orden !== undefined)             add('tipo_orden', input.tipo_orden);
    if (input.artes_aprobados !== undefined)        add('artes_aprobados', input.artes_aprobados);
    if (input.estado_orden_offset_id !== undefined) add('estado_orden_offset_id', input.estado_orden_offset_id);
    if (input.estado_orden_digital_id !== undefined) add('estado_orden_digital_id', input.estado_orden_digital_id);
    if (input.observacion_produccion !== undefined) add('observacion_produccion', input.observacion_produccion);
    if (input.motivo_cancelacion !== undefined)     add('motivo_cancelacion', input.motivo_cancelacion);

    add('updated_by', input.updated_by);
    fields.push('updated_at = CURRENT_TIMESTAMP');

    values.push(id);
    const result = await this.client.query(
      `UPDATE orden_trabajo SET ${fields.join(', ')} WHERE id = $${p} RETURNING *`,
      values,
    );
    return result.rows[0];
  }

  // ─── READ BY ID (completo con trazabilidad) ────────────────────────────────

  async findByIdFull(id: number): Promise<any | null> {
    const result = await this.client.query(
      `SELECT ot.*,
              c.codigo_cotizacion  AS numero_cotizacion,
              cl.telefono_cliente,
              cl.email_cliente,
              cl.direccion_cliente,
              u1.nombre AS created_by_nombre,
              u2.nombre AS updated_by_nombre,
              eod.key   AS estado_digital_key,   eod.titulo AS estado_digital_titulo,
              eoo.key   AS estado_offset_key,    eoo.titulo AS estado_offset_titulo,
              (
                EXISTS (
                  SELECT 1 FROM estado_orden_digital_historial eodh
                  WHERE eodh.orden_trabajo_id = ot.id
                    AND lower(coalesce(eodh.nota,'')) LIKE '%enviad%'
                    AND lower(coalesce(eodh.nota,'')) LIKE '%producci%'
                )
                OR EXISTS (
                  SELECT 1 FROM estado_orden_offset_historial eooh
                  WHERE eooh.orden_trabajo_id = ot.id
                    AND lower(coalesce(eooh.nota,'')) LIKE '%enviad%'
                    AND lower(coalesce(eooh.nota,'')) LIKE '%producci%'
                )
              ) AS enviada_produccion
       FROM orden_trabajo ot
       LEFT JOIN cotizaciones c  ON ot.id_cotizacion = c.id
       LEFT JOIN clientes cl     ON c.cliente_id = cl.id
       LEFT JOIN usuarios u1     ON ot.created_by = u1.id
       LEFT JOIN usuarios u2     ON ot.updated_by = u2.id
       LEFT JOIN estado_orden_digital eod ON ot.estado_orden_digital_id = eod.id
       LEFT JOIN estado_orden_offset  eoo ON ot.estado_orden_offset_id  = eoo.id
       WHERE ot.id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  }

  // ─── DELETE ────────────────────────────────────────────────────────────────

  async delete(id: number): Promise<boolean> {
    const result = await this.client.query(
      'DELETE FROM orden_trabajo WHERE id = $1 RETURNING id',
      [id],
    );
    return result.rows.length > 0;
  }

  // ─── NEXT NUMBER ──────────────────────────────────────────────────────────

  async getProximoNumero(): Promise<string> {
    const result = await this.client.query(
      `SELECT MAX(numero_orden) AS max_numero FROM orden_trabajo`,
    );
    const maxNumero = result.rows[0].max_numero || 'OT-000000';
    const match = String(maxNumero).match(/OT-(\d+)/);
    const current = match ? parseInt(match[1], 10) : 0;
    return `OT-${String(current + 1).padStart(6, '0')}`;
  }

  // ─── LISTAR CON FILTROS ────────────────────────────────────────────────────

  async listar(filters: ListOrdenLegacyFilters): Promise<any[]> {
    let query = `
      SELECT ot.id, ot.numero_orden, ot.nombre_cliente,
             COALESCE(
               (SELECT pod.producto FROM productos_orden_digital pod
                WHERE pod.orden_trabajo_id = ot.id ORDER BY pod.orden ASC LIMIT 1),
               (SELECT poo.concepto FROM productos_orden_offset poo
                WHERE poo.orden_trabajo_id = ot.id ORDER BY poo.orden ASC LIMIT 1)
             ) AS concepto,
             ot.fecha_creacion, ot.fecha_entrega, ot.fecha_aprobacion_artes,
             ot.tipo_orden, ot.id_cotizacion, ot.artes_aprobados,
             ot.estado_orden_digital_id,
             eod.key   AS estado_digital_key,   eod.titulo AS estado_digital_titulo,
             ot.estado_orden_offset_id,
             eoo.key   AS estado_offset_key,    eoo.titulo AS estado_offset_titulo,
             (
               EXISTS (
                 SELECT 1 FROM estado_orden_digital_historial eodh
                 WHERE eodh.orden_trabajo_id = ot.id
                   AND lower(coalesce(eodh.nota,'')) LIKE '%enviad%'
                   AND lower(coalesce(eodh.nota,'')) LIKE '%producci%'
               )
               OR EXISTS (
                 SELECT 1 FROM estado_orden_offset_historial eooh
                 WHERE eooh.orden_trabajo_id = ot.id
                   AND lower(coalesce(eooh.nota,'')) LIKE '%enviad%'
                   AND lower(coalesce(eooh.nota,'')) LIKE '%producci%'
               )
             ) AS enviada_produccion
      FROM orden_trabajo ot
      LEFT JOIN estado_orden_digital eod ON ot.estado_orden_digital_id = eod.id
      LEFT JOIN estado_orden_offset  eoo ON ot.estado_orden_offset_id  = eoo.id
    `;

    const where: string[] = [];
    const params: any[] = [];
    let i = 1;

    if (filters.busqueda) {
      where.push(`(CAST(ot.numero_orden AS TEXT) ILIKE $${i} OR ot.nombre_cliente ILIKE $${i})`);
      params.push(`%${filters.busqueda}%`); i++;
    }
    if (filters.concepto) {
      where.push(`(
        EXISTS (SELECT 1 FROM productos_orden_digital pod WHERE pod.orden_trabajo_id = ot.id AND COALESCE(pod.producto,'') ILIKE $${i})
        OR EXISTS (SELECT 1 FROM productos_orden_offset poo WHERE poo.orden_trabajo_id = ot.id AND COALESCE(poo.concepto,'') ILIKE $${i})
      )`);
      params.push(`%${filters.concepto}%`); i++;
    }
    if (filters.material) {
      where.push(`(
        EXISTS (SELECT 1 FROM productos_orden_offset poom WHERE poom.orden_trabajo_id = ot.id
          AND regexp_replace(upper(COALESCE(poom.material,'')), '[[:space:]]+', ' ', 'g')
              LIKE '%' || regexp_replace(upper($${i}), '[[:space:]]+', ' ', 'g') || '%')
        OR EXISTS (SELECT 1 FROM detalle_orden_trabajo_digital dodm WHERE dodm.orden_trabajo_id = ot.id
          AND regexp_replace(upper(COALESCE(dodm.material,'')), '[[:space:]]+', ' ', 'g')
              LIKE '%' || regexp_replace(upper($${i}), '[[:space:]]+', ' ', 'g') || '%')
        OR EXISTS (SELECT 1 FROM detalle_orden_trabajo_offset doom WHERE doom.orden_trabajo_id = ot.id
          AND regexp_replace(upper(COALESCE(doom.material,'')), '[[:space:]]+', ' ', 'g')
              LIKE '%' || regexp_replace(upper($${i}), '[[:space:]]+', ' ', 'g') || '%')
      )`);
      params.push(filters.material); i++;
    }
    if (filters.fechaDesde) { where.push(`fecha_creacion >= $${i}`); params.push(filters.fechaDesde); i++; }
    if (filters.fechaHasta) { where.push(`fecha_creacion <= $${i}`); params.push(filters.fechaHasta); i++; }
    if (filters.tipo_orden) {
      if (filters.tipo_orden.toLowerCase() === 'digital') {
        where.push(`ot.tipo_orden = $${i}`); params.push('digital'); i++;
      } else {
        where.push(`(ot.tipo_orden IS NULL OR ot.tipo_orden <> $${i})`); params.push('digital'); i++;
      }
    }
    if (filters.id_cotizacion) {
      where.push(`ot.id_cotizacion = $${i}`); params.push(filters.id_cotizacion); i++;
    }

    if (where.length) query += ' WHERE ' + where.join(' AND ');
    query += ' ORDER BY ot.id DESC';
    if (filters.limite) { query += ` LIMIT $${i}`; params.push(filters.limite); }

    const result = await this.client.query(query, params);
    return result.rows;
  }

  // ─── ENVIAR A PRODUCCION ───────────────────────────────────────────────────

  async enviarAProduccion(id: number, estadoId: number, tipoOrden: string, observacion: string | null, userId: number | null): Promise<any> {
    const col = tipoOrden === 'digital' ? 'estado_orden_digital_id' : 'estado_orden_offset_id';
    const result = await this.client.query(
      `UPDATE orden_trabajo
         SET ${col} = $1,
             observacion_produccion = $2,
             motivo_cancelacion = NULL,
             updated_by = $3,
             updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [estadoId, observacion, userId, id],
    );
    return result.rows[0] ?? null;
  }

  // ─── APROBAR ARTES ────────────────────────────────────────────────────────

  async aprobarArtes(id: number, fechaEntrega: string, fechaAprobacion: string | null, userId: number | null): Promise<any> {
    // Si no se proporciona fecha de aprobación, usar la fecha del servidor
    const result = await this.client.query(
      `UPDATE orden_trabajo
         SET artes_aprobados = TRUE,
             fecha_entrega = $1::date,
             fecha_aprobacion_artes = COALESCE($2::date, CURRENT_DATE),
             updated_by = $3,
             updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, numero_orden, artes_aprobados, fecha_entrega,
                 fecha_aprobacion_artes, tipo_orden,
                 estado_orden_digital_id, estado_orden_offset_id`,
      [fechaEntrega, fechaAprobacion, userId, id],
    );
    const orden = result.rows[0] ?? null;

    // Propagar la fecha real de aprobación y la fecha de entrega por separado.
    if (orden) {
      await this.client.query(
        `UPDATE lista_pedidos
           SET fecha_aprobacion = $1::date,
               fecha_entrega    = $2::date,
               updated_at       = NOW()
         WHERE orden_trabajo_id = $3`,
        [orden.fecha_aprobacion_artes, orden.fecha_entrega, id],
      );
    }

    return orden;
  }

  // ─── VINCULAR COTIZACION ──────────────────────────────────────────────────

  async vincularCotizacion(id: number, cotizacionId: number, userId: number | null): Promise<any> {
    const result = await this.client.query(
      `UPDATE orden_trabajo
         SET id_cotizacion = $1, updated_by = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, numero_orden, id_cotizacion`,
      [cotizacionId, userId, id],
    );
    return result.rows[0] ?? null;
  }

  // ─── CHECK ENVIADA A PRODUCCION ───────────────────────────────────────────

  async fueEnviadaAProduccion(id: number): Promise<boolean> {
    const result = await this.client.query(
      `SELECT (
         EXISTS (
           SELECT 1 FROM estado_orden_digital_historial eodh
           WHERE eodh.orden_trabajo_id = $1
             AND lower(coalesce(eodh.nota,'')) LIKE '%enviad%'
             AND lower(coalesce(eodh.nota,'')) LIKE '%producci%'
         )
         OR EXISTS (
           SELECT 1 FROM estado_orden_offset_historial eooh
           WHERE eooh.orden_trabajo_id = $1
             AND lower(coalesce(eooh.nota,'')) LIKE '%enviad%'
             AND lower(coalesce(eooh.nota,'')) LIKE '%producci%'
         )
       ) AS bloqueada`,
      [id],
    );
    return Boolean(result.rows[0]?.bloqueada);
  }

  async getTipoOrden(id: number): Promise<string | null> {
    const result = await this.client.query(
      'SELECT tipo_orden FROM orden_trabajo WHERE id = $1',
      [id],
    );
    return result.rows[0]?.tipo_orden ?? null;
  }

  async linkPedidoToOrden(
    pedidoId: number,
    ordenId: number,
    numeroOrden: string,
    fechaAprobacion: string | null,
    fechaEntrega: string | null,
  ): Promise<void> {
    await this.client.query(
      `UPDATE lista_pedidos
       SET orden_trabajo_id = $1,
           no_op = $2,
           fecha_aprobacion = COALESCE($3::date, fecha_aprobacion),
           fecha_entrega = COALESCE($4::date, fecha_entrega),
           updated_at = NOW()
       WHERE id = $5`,
      [ordenId, numeroOrden, fechaAprobacion, fechaEntrega, pedidoId],
    );
  }

  async getTrazabilidadRaw(id: number): Promise<{
    envioRow: any | null;
    artesRow: any | null;
    inicioRow: any | null;
  }> {
    const [envioRes, artesRes, inicioRes] = await Promise.all([
      this.client.query(
        `SELECT created_at, usuario FROM (
           SELECT COALESCE((to_jsonb(h)->>'created_at')::timestamptz,(to_jsonb(h)->>'fecha_cambio')::timestamptz) AS created_at,
                  COALESCE(u.nombre,'Sistema') AS usuario
           FROM estado_orden_digital_historial h
           LEFT JOIN usuarios u ON u.id = h.usuario_id
           WHERE h.orden_trabajo_id = $1
             AND lower(coalesce(h.nota,'')) LIKE '%enviad%'
             AND lower(coalesce(h.nota,'')) LIKE '%producci%'
           UNION ALL
           SELECT COALESCE((to_jsonb(h)->>'created_at')::timestamptz,(to_jsonb(h)->>'fecha_cambio')::timestamptz) AS created_at,
                  COALESCE(u.nombre,'Sistema') AS usuario
           FROM estado_orden_offset_historial h
           LEFT JOIN usuarios u ON u.id = h.usuario_id
           WHERE h.orden_trabajo_id = $1
             AND lower(coalesce(h.nota,'')) LIKE '%enviad%'
             AND lower(coalesce(h.nota,'')) LIKE '%producci%'
         ) x ORDER BY created_at ASC LIMIT 1`,
        [id],
      ),
      this.client.query(
        `SELECT created_at, usuario FROM (
           SELECT COALESCE((to_jsonb(h)->>'created_at')::timestamptz,(to_jsonb(h)->>'fecha_cambio')::timestamptz) AS created_at,
                  COALESCE(u.nombre,'Sistema') AS usuario
           FROM estado_orden_digital_historial h
           LEFT JOIN usuarios u ON u.id = h.usuario_id
           WHERE h.orden_trabajo_id = $1
             AND lower(coalesce(h.nota,'')) LIKE '%artes%'
             AND lower(coalesce(h.nota,'')) LIKE '%aprob%'
           UNION ALL
           SELECT COALESCE((to_jsonb(h)->>'created_at')::timestamptz,(to_jsonb(h)->>'fecha_cambio')::timestamptz) AS created_at,
                  COALESCE(u.nombre,'Sistema') AS usuario
           FROM estado_orden_offset_historial h
           LEFT JOIN usuarios u ON u.id = h.usuario_id
           WHERE h.orden_trabajo_id = $1
             AND lower(coalesce(h.nota,'')) LIKE '%artes%'
             AND lower(coalesce(h.nota,'')) LIKE '%aprob%'
         ) x ORDER BY created_at ASC LIMIT 1`,
        [id],
      ),
      this.client.query(
        `SELECT created_at, created_by, etapa_titulo, fecha_inicio, hora_inicio
         FROM ejecucion_etapa WHERE orden_trabajo_id = $1 ORDER BY created_at ASC LIMIT 1`,
        [id],
      ),
    ]);

    return {
      envioRow: envioRes.rows[0] ?? null,
      artesRow: artesRes.rows[0] ?? null,
      inicioRow: inicioRes.rows[0] ?? null,
    };
  }

}
