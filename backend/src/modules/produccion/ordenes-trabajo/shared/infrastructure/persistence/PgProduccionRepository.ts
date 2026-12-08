import type { Database } from "../../../../../../db/database";
import type { IProduccionRepository } from "../../domain/repositories/IProduccionRepository";
/**
 * PgProduccionRepository
 * Encapsula todas las queries del módulo de producción:
 * órdenes en producción, workflow, métricas, trazabilidad.
 */

export class PgProduccionRepository implements IProduccionRepository {
  constructor(private readonly client: Database) {}

  // ─── ÓRDENES EN PRODUCCIÓN (Kanban) ────────────────────────────────────────

  async getOrdenesEnProduccion(): Promise<any[]> {
    const result = await this.client.query(`
      SELECT
        ot.id, ot.numero_orden, ot.nombre_cliente, ot.contacto,
        ot.email, ot.telefono, ot.fecha_creacion, ot.fecha_entrega,
        eoo.key  AS estado, eoo.key  AS estado_offset_key,  eoo.titulo AS estado_offset_titulo,
        NULL::int    AS estado_orden_digital_id,
        NULL::text   AS estado_digital_key, NULL::text AS estado_digital_titulo,
        ot.estado_orden_offset_id, ot.notas_observaciones,
        dot.vendedor, dot.preprensa, dot.prensa, dot.terminados, dot.facturado,
        ot.id_cotizacion, ot.tipo_orden, dot.material, dot.corte_material,
        dot.cantidad_pliegos_compra, dot.exceso, dot.total_pliegos,
        NULL::text AS lote_material, NULL::text AS lote_produccion,
        dot.tamano, dot.tamano_abierto_1, dot.tamano_cerrado_1,
        dot.impresion, dot.instrucciones_impresion, dot.instrucciones_acabados,
        dot.instrucciones_empacado, dot.observaciones, dot.prensa_seleccionada,
        (SELECT concepto FROM productos_orden_offset WHERE orden_trabajo_id = ot.id ORDER BY orden LIMIT 1) AS concepto,
        (SELECT cantidad::text FROM productos_orden_offset WHERE orden_trabajo_id = ot.id ORDER BY orden LIMIT 1) AS cantidad,
        ot.created_at, ot.updated_at
      FROM orden_trabajo ot
      LEFT JOIN detalle_orden_trabajo_offset dot ON ot.id = dot.orden_trabajo_id
      LEFT JOIN estado_orden_offset eoo ON ot.estado_orden_offset_id = eoo.id
      WHERE (ot.tipo_orden IS NULL OR ot.tipo_orden <> 'digital')
        AND EXISTS (
          SELECT 1 FROM estado_orden_offset_historial eooh
          WHERE eooh.orden_trabajo_id = ot.id
            AND lower(coalesce(eooh.nota,'')) LIKE '%enviad%'
            AND lower(coalesce(eooh.nota,'')) LIKE '%producci%'
        )

      UNION ALL

      SELECT
        ot.id, ot.numero_orden, ot.nombre_cliente, ot.contacto,
        ot.email, ot.telefono, ot.fecha_creacion, ot.fecha_entrega,
        eod.key  AS estado, NULL::text AS estado_offset_key, NULL::text AS estado_offset_titulo,
        ot.estado_orden_digital_id,
        eod.key  AS estado_digital_key, eod.titulo AS estado_digital_titulo,
        NULL::int AS estado_orden_offset_id, ot.notas_observaciones,
        dtd.vendedor, dtd.preprensa, dtd.prensa, dtd.terminados, dtd.facturado,
        ot.id_cotizacion, ot.tipo_orden, dtd.material,
        NULL::text AS corte_material, NULL::varchar AS cantidad_pliegos_compra,
        NULL::varchar AS exceso, NULL::varchar AS total_pliegos,
        dtd.lote_material, dtd.lote_produccion,
        NULL::text AS tamano, NULL::text AS tamano_abierto_1, NULL::text AS tamano_cerrado_1,
        dtd.impresion, NULL::text AS instrucciones_impresion,
        NULL::text AS instrucciones_acabados, NULL::text AS instrucciones_empacado,
        dtd.observaciones, NULL::text AS prensa_seleccionada,
        (SELECT producto FROM productos_orden_digital WHERE orden_trabajo_id = ot.id ORDER BY orden LIMIT 1) AS concepto,
        (SELECT cantidad  FROM productos_orden_digital WHERE orden_trabajo_id = ot.id ORDER BY orden LIMIT 1) AS cantidad,
        ot.created_at, ot.updated_at
      FROM orden_trabajo ot
      LEFT JOIN detalle_orden_trabajo_digital dtd ON ot.id = dtd.orden_trabajo_id
      LEFT JOIN estado_orden_digital eod ON ot.estado_orden_digital_id = eod.id
      WHERE ot.tipo_orden = 'digital'
        AND EXISTS (
          SELECT 1 FROM estado_orden_digital_historial eodh
          WHERE eodh.orden_trabajo_id = ot.id
            AND lower(coalesce(eodh.nota,'')) LIKE '%enviad%'
            AND lower(coalesce(eodh.nota,'')) LIKE '%producci%'
        )
      ORDER BY fecha_entrega ASC NULLS LAST, created_at DESC
    `);
    return result.rows;
  }

  // ─── WORKFLOW ─────────────────────────────────────────────────────────────

  async getWorkflowDigital(): Promise<any[]> {
    const result = await this.client.query(
      `SELECT id, key, titulo, orden, color, activo
       FROM estado_orden_digital
       WHERE activo = TRUE AND key <> 'pendiente'
       ORDER BY orden ASC`,
    );
    return result.rows;
  }

  async getWorkflowOffset(): Promise<any[]> {
    const result = await this.client.query(
      `SELECT id, key, titulo, orden, color, activo
       FROM estado_orden_offset
       WHERE activo = TRUE AND key <> 'pendiente'
       ORDER BY orden ASC`,
    );
    return result.rows.map((r: any) => ({ id: r.key, db_id: r.id, db_estado: r.key, titulo: r.titulo, color: r.color || 'gray', aliases: [r.key, r.titulo] }));
  }

  // ─── MÉTRICAS ─────────────────────────────────────────────────────────────

  async getMetricas(): Promise<any> {
    const [terminalOffset, terminalDigital, pendienteRes] = await Promise.all([
      this.client.query(`SELECT id FROM estado_orden_offset WHERE key IN ('entregado','facturado')`),
      this.client.query(`SELECT id FROM estado_orden_digital WHERE key IN ('entregado','facturado','liberado')`),
      this.client.query(`SELECT id FROM estado_orden_offset WHERE key = 'pendiente' LIMIT 1`),
    ]);

    const idsTO = terminalOffset.rows.map((r: any) => r.id);
    const idsTD = terminalDigital.rows.map((r: any) => r.id);
    const pendienteId = pendienteRes.rows[0]?.id;

    const notTO = idsTO.length ? `(estado_orden_offset_id IS NULL OR estado_orden_offset_id NOT IN (${idsTO.join(',')}))` : 'TRUE';
    const notTD = idsTD.length ? `estado_orden_digital_id NOT IN (${idsTD.join(',')})` : 'TRUE';

    const envCond = `(
      EXISTS (SELECT 1 FROM estado_orden_digital_historial eodh WHERE eodh.orden_trabajo_id = ot.id AND lower(coalesce(eodh.nota,'')) LIKE '%enviad%' AND lower(coalesce(eodh.nota,'')) LIKE '%producci%')
      OR EXISTS (SELECT 1 FROM estado_orden_offset_historial eooh WHERE eooh.orden_trabajo_id = ot.id AND lower(coalesce(eooh.nota,'')) LIKE '%enviad%' AND lower(coalesce(eooh.nota,'')) LIKE '%producci%')
    )`;
    const activeOffset = `(ot.tipo_orden IS NULL OR ot.tipo_orden <> 'digital') AND ${notTO}`;
    const activeDigital = `ot.tipo_orden = 'digital' AND ${notTD}`;

    const [total, pendientes, enProceso, retrasadas, completadasHoy, hoy, semana, distribucion, promedio] =
      await Promise.all([
        this.client.query(`SELECT COUNT(*) AS total FROM orden_trabajo ot WHERE ${envCond} AND ((${activeOffset}) OR (${activeDigital}))`),
        this.client.query(`SELECT COUNT(*) AS total FROM orden_trabajo ot WHERE ${envCond} AND ((ot.tipo_orden IS NULL OR ot.tipo_orden <> 'digital') AND (ot.estado_orden_offset_id IS NULL OR ot.estado_orden_offset_id = $1))`, [pendienteId]),
        this.client.query(`SELECT COUNT(*) AS total FROM orden_trabajo ot WHERE ${envCond} AND (((ot.tipo_orden IS NULL OR ot.tipo_orden <> 'digital') AND ot.estado_orden_offset_id IS NOT NULL AND ${notTO}) OR (ot.tipo_orden = 'digital' AND ot.estado_orden_digital_id IS NOT NULL AND ${notTD}))`),
        this.client.query(`SELECT COUNT(*) AS total FROM orden_trabajo ot WHERE ${envCond} AND fecha_entrega < CURRENT_DATE AND ((${activeOffset}) OR (${activeDigital}))`),
        this.client.query(`SELECT COUNT(*) AS total FROM orden_trabajo ot WHERE ${envCond} AND DATE(ot.updated_at) = CURRENT_DATE AND (((ot.tipo_orden IS NULL OR ot.tipo_orden <> 'digital') AND ot.estado_orden_offset_id IN (${idsTO.length ? idsTO.join(',') : 'NULL'})) OR (ot.tipo_orden = 'digital' AND ot.estado_orden_digital_id IN (${idsTD.length ? idsTD.join(',') : 'NULL'})))`),
        this.client.query(`SELECT COUNT(*) AS total FROM orden_trabajo ot WHERE ${envCond} AND fecha_entrega = CURRENT_DATE AND ((${activeOffset}) OR (${activeDigital}))`),
        this.client.query(`SELECT COUNT(*) AS total FROM orden_trabajo ot WHERE ${envCond} AND fecha_entrega BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days' AND ((${activeOffset}) OR (${activeDigital}))`),
        this.client.query(`SELECT COALESCE(eoo.titulo, eod.titulo,'Sin estado') AS estado, COUNT(*) AS cantidad FROM orden_trabajo ot LEFT JOIN estado_orden_offset eoo ON ot.estado_orden_offset_id = eoo.id LEFT JOIN estado_orden_digital eod ON ot.estado_orden_digital_id = eod.id WHERE ${envCond} GROUP BY COALESCE(eoo.titulo,eod.titulo,'Sin estado') ORDER BY cantidad DESC`),
        this.client.query(`SELECT AVG(EXTRACT(DAY FROM (CURRENT_TIMESTAMP - created_at))) AS promedio_dias FROM orden_trabajo ot WHERE ${envCond} AND ((${activeOffset}) OR (${activeDigital}))`),
      ]);

    return {
      totalOrdenes: parseInt(total.rows[0].total),
      pendientes: parseInt(pendientes.rows[0].total),
      enProceso: parseInt(enProceso.rows[0].total),
      retrasadas: parseInt(retrasadas.rows[0].total),
      completadasHoy: parseInt(completadasHoy.rows[0].total),
      porEntregarHoy: parseInt(hoy.rows[0].total),
      porEntregarSemana: parseInt(semana.rows[0].total),
      distribucionEstados: distribucion.rows,
      promedioDiasProduccion: parseFloat(promedio.rows[0].promedio_dias || 0).toFixed(1),
    };
  }

  // ─── ACTIVIDADES RECIENTES ─────────────────────────────────────────────────

  async getActividades(limit: number = 10): Promise<any[]> {
    const result = await this.client.query(
      `SELECT ot.id, ot.numero_orden, ot.tipo_orden, ot.updated_at,
              COALESCE(eod.titulo, eoo.titulo, 'Sin estado') AS estado,
              COALESCE(eod.key, eoo.key) AS estado_key
       FROM orden_trabajo ot
       LEFT JOIN estado_orden_digital eod ON ot.estado_orden_digital_id = eod.id
       LEFT JOIN estado_orden_offset  eoo ON ot.estado_orden_offset_id  = eoo.id
       ORDER BY ot.updated_at DESC
       LIMIT $1`,
      [Math.max(1, Math.min(50, limit))],
    );
    return result.rows;
  }

  // ─── TRAZABILIDAD COMPLETA ────────────────────────────────────────────────

  async getTrazabilidad(ordenId: number): Promise<any> {
    const [ordenRes, ejecRes, gatesRes, eventosRes] = await Promise.all([
      this.client.query(
        `SELECT ot.id, ot.numero_orden, ot.nombre_cliente, ot.notas_observaciones,
                ot.tipo_orden, ot.fecha_entrega, ot.created_at,
                eod.key AS estado_digital_key,  eod.titulo AS estado_digital_titulo,
                eoo.key AS estado_offset_key,   eoo.titulo AS estado_offset_titulo
         FROM orden_trabajo ot
         LEFT JOIN estado_orden_digital eod ON ot.estado_orden_digital_id = eod.id
         LEFT JOIN estado_orden_offset  eoo ON ot.estado_orden_offset_id  = eoo.id
         WHERE ot.id = $1`,
        [ordenId],
      ),
      this.client.query(
        `SELECT id, etapa_id, etapa_titulo, operario, fecha_inicio, hora_inicio,
                fecha_fin, hora_fin, datos_etapa, reproceso, motivo_reproceso,
                observaciones, created_at, updated_at, created_by
         FROM ejecucion_etapa WHERE orden_trabajo_id = $1 ORDER BY created_at ASC`,
        [ordenId],
      ),
      this.client.query(
        `SELECT qg.id, qg.etapa_id, qg.etapa_titulo, qg.intento, qg.estado,
                qg.resultado_control, qg.inspector, qg.turno, qg.maquina_equipo,
                qg.unidad_medida, qg.lote_version_arte, qg.motivo_no_conformidad,
                qg.accion_correctiva, qg.observaciones, qg.cierre_qa_responsable,
                qg.cierre_qa_fecha, qg.cierre_qa_hora, qg.created_at, qg.updated_at
         FROM qa_gate qg WHERE qg.orden_trabajo_id = $1
         ORDER BY qg.etapa_id, qg.intento ASC`,
        [ordenId],
      ),
      this.client.query(
        `SELECT id, pedido_id, orden_trabajo_id, tipo_evento, evento, descripcion,
                estado_key, estado_titulo, etapa_id, etapa_titulo, usuario_id,
                usuario_nombre, created_at, metadata, origen
         FROM vw_trazabilidad_pedido_orden
         WHERE orden_trabajo_id = $1
         ORDER BY created_at ASC`,
        [ordenId],
      ),
    ]);

    if (!ordenRes.rows.length) return null;

    const etapasMap = new Map<string, any>();
    for (const e of ejecRes.rows) {
      etapasMap.set(e.etapa_id, { etapa_id: e.etapa_id, etapa_titulo: e.etapa_titulo, ejecucion: e, qa_gates: [] });
    }
    for (const g of gatesRes.rows) {
      if (!etapasMap.has(g.etapa_id)) {
        etapasMap.set(g.etapa_id, { etapa_id: g.etapa_id, etapa_titulo: g.etapa_titulo, ejecucion: null, qa_gates: [] });
      }
      etapasMap.get(g.etapa_id).qa_gates.push(g);
    }

    return {
      orden: ordenRes.rows[0],
      etapas: Array.from(etapasMap.values()),
      eventos: eventosRes.rows,
      totalEventos: eventosRes.rowCount,
    };
  }

  async getTipoYEstado(ordenId: number): Promise<any | null> {
    const result = await this.client.query(
      `SELECT ot.tipo_orden, ot.artes_aprobados,
              eod.key AS estado_digital_key, eoo.key AS estado_offset_key
       FROM orden_trabajo ot
       LEFT JOIN estado_orden_digital eod ON ot.estado_orden_digital_id = eod.id
       LEFT JOIN estado_orden_offset eoo ON ot.estado_orden_offset_id = eoo.id
       WHERE ot.id = $1`,
      [ordenId],
    );
    return result.rows[0] ?? null;
  }

  async ensurePendienteDigital(): Promise<number> {
    const result = await this.client.query(`
      WITH existente AS (SELECT id FROM estado_orden_digital WHERE key = 'pendiente' LIMIT 1),
           insertado AS (
             INSERT INTO estado_orden_digital (key, titulo, orden, color, activo)
             SELECT 'pendiente','Pendiente',0,'#6b7280',TRUE
             WHERE NOT EXISTS (SELECT 1 FROM existente) RETURNING id
           )
      SELECT id FROM insertado UNION ALL SELECT id FROM existente LIMIT 1`);
    const estadoId = result.rows[0]?.id;
    if (!estadoId) throw new Error('No se pudo inicializar el estado digital pendiente.');
    await this.client.query('UPDATE estado_orden_digital SET activo = TRUE WHERE id = $1', [estadoId]);
    return estadoId;
  }

  async ensureCancelado(tipo: 'digital' | 'offset'): Promise<number> {
    const table = tipo === 'digital' ? 'estado_orden_digital' : 'estado_orden_offset';
    const result = await this.client.query(`
      WITH existente AS (SELECT id FROM ${table} WHERE key = 'cancelado' LIMIT 1),
           insertado AS (
             INSERT INTO ${table} (key, titulo, orden, color, activo)
             SELECT 'cancelado','Cancelado',999,'#dc2626',TRUE
             WHERE NOT EXISTS (SELECT 1 FROM existente) RETURNING id
           )
      SELECT id FROM insertado UNION ALL SELECT id FROM existente LIMIT 1`);
    const estadoId = result.rows[0]?.id;
    await this.client.query(`UPDATE ${table} SET activo = TRUE WHERE id = $1`, [estadoId]);
    return estadoId;
  }

  async cancelarOrden(
    id: number,
    estadoCanceladoId: number,
    tipo: 'digital' | 'offset',
    motivo: string,
    userId: number | null,
  ): Promise<any | null> {
    const estadoColumn =
      tipo === 'digital' ? 'estado_orden_digital_id' : 'estado_orden_offset_id';
    const result = await this.client.query(
      `UPDATE orden_trabajo
         SET ${estadoColumn} = $1, motivo_cancelacion = $2,
             observacion_produccion = NULL,
             updated_by = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 RETURNING *`,
      [estadoCanceladoId, motivo, userId, id],
    );
    return result.rows[0] ?? null;
  }

  async registrarHistorial(
    tabla: 'digital' | 'offset',
    ordenId: number,
    estadoId: number,
    userId: number | null,
    nota: string | null,
  ): Promise<void> {
    const historyTable =
      tabla === 'digital'
        ? 'estado_orden_digital_historial'
        : 'estado_orden_offset_historial';
    await this.client.query(
      `INSERT INTO ${historyTable} (orden_trabajo_id, estado_id, usuario_id, nota)
       VALUES ($1,$2,$3,$4)`,
      [ordenId, estadoId, userId, nota ?? null],
    );

    const stateTable =
      tabla === 'digital' ? 'estado_orden_digital' : 'estado_orden_offset';
    const stateResult = await this.client.query(
      `SELECT key, titulo FROM ${stateTable} WHERE id = $1 LIMIT 1`,
      [estadoId],
    );
    const state = stateResult.rows[0] ?? null;
    const pedidoResult = await this.client.query(
      'SELECT id FROM lista_pedidos WHERE orden_trabajo_id = $1 LIMIT 1',
      [ordenId],
    );
    const pedidoId = pedidoResult.rows[0]?.id ?? null;
    const descripcion = (nota && nota.trim()) || `Cambio de estado a ${state?.titulo ?? 'estado'}`;
    const tipoEvento =
      descripcion.toLowerCase().includes('artes') && descripcion.toLowerCase().includes('aprob')
        ? 'artes_aprobados'
        : descripcion.toLowerCase().includes('enviad') && descripcion.toLowerCase().includes('producci')
          ? 'enviado_produccion'
          : 'estado_cambiado';

    await this.client.query(
      `INSERT INTO pedido_orden_trazabilidad_eventos (
         pedido_id, orden_trabajo_id, tipo_evento, evento, descripcion,
         estado_key, estado_titulo, usuario_id, created_at, metadata, origen
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW(),$9,'system')`,
      [
        pedidoId,
        ordenId,
        tipoEvento,
        state?.titulo ?? 'Estado actualizado',
        descripcion,
        state?.key ?? null,
        state?.titulo ?? null,
        userId,
        {
          estado_id: estadoId,
          nota: nota ?? null,
          tipo_orden: tabla,
        },
      ],
    );
  }

  async updateEstadoOrden(
    id: number,
    estadoId: number,
    isDigital: boolean,
  ): Promise<any | null> {
    const estadoColumn =
      isDigital ? 'estado_orden_digital_id' : 'estado_orden_offset_id';
    const result = await this.client.query(
      `UPDATE orden_trabajo
       SET ${estadoColumn} = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 RETURNING *`,
      [estadoId, id],
    );
    return result.rows[0] ?? null;
  }

  async updateResponsablesOffset(
    id: number,
    campos: { preprensa?: string; prensa?: string; terminados?: string },
  ): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];
    let parameterIndex = 1;
    if (campos.preprensa !== undefined) {
      fields.push(`preprensa = $${parameterIndex++}`);
      values.push(campos.preprensa);
    }
    if (campos.prensa !== undefined) {
      fields.push(`prensa = $${parameterIndex++}`);
      values.push(campos.prensa);
    }
    if (campos.terminados !== undefined) {
      fields.push(`terminados = $${parameterIndex++}`);
      values.push(campos.terminados);
    }
    if (!fields.length) return;

    values.push(id);
    await this.client.query(
      `UPDATE detalle_orden_trabajo_offset
       SET ${fields.join(', ')}, updated_at=NOW()
       WHERE orden_trabajo_id = $${parameterIndex}`,
      values,
    );
  }
}
