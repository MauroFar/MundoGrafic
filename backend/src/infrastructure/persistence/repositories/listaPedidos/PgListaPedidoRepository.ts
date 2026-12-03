import type { Database } from "../../../../db/database";
import { ListaPedidoRepository } from "../../../../domain/repositories/listaPedidos/ListaPedidoRepository";
import { ListaPedido, ListaPedidoCreateInput, ListaPedidoUpdateInput, TipoPedido } from "../../../../domain/entities/listaPedidos/ListaPedido";

export class PgListaPedidoRepository implements ListaPedidoRepository {
  constructor(private readonly client: Database) {}

  async findAll(tipo?: TipoPedido, cotizacionId?: number): Promise<ListaPedido[]> {
    const conditions: string[] = [];
    const params: Array<TipoPedido | number> = [];
    if (tipo) {
      params.push(tipo);
      conditions.push(`lp.tipo = $${params.length}`);
    }
    if (cotizacionId !== undefined) {
      params.push(cotizacionId);
      conditions.push(`lp.cotizacion_id = $${params.length}`);
    }
    const query = `
      SELECT lp.*,
             COALESCE(eoo.titulo, eod.titulo, lp.fase, '') AS fase,
             -- Si la OT tiene artes aprobados, usar su fecha_aprobacion_artes;
             -- de lo contrario conservar el valor manual del pedido.
             CASE
               WHEN ot.artes_aprobados = TRUE AND ot.fecha_aprobacion_artes IS NOT NULL
               THEN ot.fecha_aprobacion_artes::date
               ELSE lp.fecha_aprobacion
             END AS fecha_aprobacion,
             -- Mostrar siempre la fecha_entrega de la OT cuando existe; si no, la del pedido.
             COALESCE(ot.fecha_entrega::date, lp.fecha_entrega) AS fecha_entrega,
             -- Indicador para que el frontend sepa si la aprobación viene de la OT (read-only)
             (ot.artes_aprobados = TRUE AND ot.fecha_aprobacion_artes IS NOT NULL) AS aprobacion_desde_ot
      FROM lista_pedidos lp
      LEFT JOIN orden_trabajo ot ON ot.id = lp.orden_trabajo_id
      LEFT JOIN estado_orden_offset eoo ON eoo.id = ot.estado_orden_offset_id
      LEFT JOIN estado_orden_digital eod ON eod.id = ot.estado_orden_digital_id
      ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ''}
      ORDER BY lp.created_at DESC, lp.id DESC
    `;
    const r = await this.client.query(query, params);
    return r.rows;
  }

  async findById(id: number): Promise<ListaPedido | null> {
    const r = await this.client.query(
      `SELECT lp.*,
              COALESCE(eoo.titulo, eod.titulo, lp.fase, '') AS fase,
              CASE
                WHEN ot.artes_aprobados = TRUE AND ot.fecha_aprobacion_artes IS NOT NULL
                THEN ot.fecha_aprobacion_artes::date
                ELSE lp.fecha_aprobacion
              END AS fecha_aprobacion,
              COALESCE(ot.fecha_entrega::date, lp.fecha_entrega) AS fecha_entrega,
              (ot.artes_aprobados = TRUE AND ot.fecha_aprobacion_artes IS NOT NULL) AS aprobacion_desde_ot
       FROM lista_pedidos lp
       LEFT JOIN orden_trabajo ot ON ot.id = lp.orden_trabajo_id
       LEFT JOIN estado_orden_offset eoo ON eoo.id = ot.estado_orden_offset_id
       LEFT JOIN estado_orden_digital eod ON eod.id = ot.estado_orden_digital_id
       WHERE lp.id = $1`,
      [id]
    );
    return r.rows[0] ?? null;
  }

  async findByOrdenTrabajoId(ordenTrabajoId: number): Promise<ListaPedido | null> {
    const r = await this.client.query(
      `SELECT * FROM lista_pedidos WHERE orden_trabajo_id = $1 LIMIT 1`,
      [ordenTrabajoId],
    );
    return r.rows[0] ?? null;
  }

  async create(input: ListaPedidoCreateInput): Promise<ListaPedido> {
    const r = await this.client.query(
      `INSERT INTO lista_pedidos (
         tipo, fecha_ingreso_pedido, fecha_aprobacion, fecha_entrega, responsable_nombre, cliente, cliente_id, orden_trabajo_id,
         cotizacion_id, descripcion_producto, cantidad, no_oc, no_op, estado, fase,
         no_factura, observaciones, created_by, updated_by
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
       RETURNING *`,
      [
        input.tipo,
        input.fecha_ingreso_pedido, input.fecha_aprobacion ?? null, input.fecha_entrega,
        input.responsable_nombre,
        input.cliente,
        input.cliente_id ?? null,
        input.orden_trabajo_id ?? null,
        input.cotizacion_id ?? null,
        input.descripcion_producto, input.cantidad,
        input.no_oc, input.no_op, input.estado, input.fase,
        input.no_factura, input.observaciones,
        input.created_by ?? null, input.updated_by ?? null,
      ]
    );

    const pedido = r.rows[0];
    if (pedido?.id) {
      await this.client.query(
        `INSERT INTO pedido_orden_trazabilidad_eventos (
           pedido_id, orden_trabajo_id, tipo_evento, evento, descripcion,
           estado_key, estado_titulo, usuario_id, created_at, metadata, origen
         ) VALUES ($1, NULL, 'pedido_creado', 'Pedido creado', 'Pedido registrado en la lista.', NULL, NULL, $2, NOW(), $3, 'system')`,
        [
          pedido.id,
          input.created_by ?? null,
          {
            cliente: pedido.cliente,
            descripcion_producto: pedido.descripcion_producto,
            estado: pedido.estado,
            fase: pedido.fase,
            fecha_ingreso_pedido: pedido.fecha_ingreso_pedido,
            fecha_aprobacion: pedido.fecha_aprobacion,
            fecha_entrega: pedido.fecha_entrega,
          },
        ],
      );
    }

    return pedido;
  }

  async update(input: ListaPedidoUpdateInput): Promise<ListaPedido | null> {
    const r = await this.client.query(
      `UPDATE lista_pedidos
       SET tipo=$1, fecha_ingreso_pedido=$2, fecha_aprobacion=$3, fecha_entrega=$4,
           responsable_nombre=$5, cliente=$6, cliente_id=$7, orden_trabajo_id=$8,
           cotizacion_id=$9, descripcion_producto=$10, cantidad=$11,
           no_oc=$12, no_op=$13, estado=$14, fase=$15, no_factura=$16,
           observaciones=$17, updated_by=$18
       WHERE id=$19
       RETURNING *`,
      [
        input.tipo,
        input.fecha_ingreso_pedido, input.fecha_aprobacion ?? null, input.fecha_entrega,
        input.responsable_nombre,
        input.cliente,
        input.cliente_id ?? null,
        input.orden_trabajo_id ?? null,
        input.cotizacion_id ?? null,
        input.descripcion_producto, input.cantidad,
        input.no_oc, input.no_op, input.estado, input.fase,
        input.no_factura, input.observaciones,
        input.updated_by ?? null, input.id,
      ]
    );
    return r.rows[0] ?? null;
  }

  async delete(id: number): Promise<boolean> {
    const r = await this.client.query(
      "DELETE FROM lista_pedidos WHERE id=$1 RETURNING id",
      [id]
    );
    return (r.rowCount ?? 0) > 0;
  }
}
