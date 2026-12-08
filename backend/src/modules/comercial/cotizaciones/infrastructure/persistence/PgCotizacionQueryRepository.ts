import type { Database } from "../../../../../db/database";
import type { CotizacionesOrdenesApi } from "../../application/ports/CotizacionesOrdenesApi";
import { CotizacionQueryRepository, ListCotizacionesInput } from "../../domain/repositories/CotizacionQueryRepository";

export class PgCotizacionQueryRepository implements CotizacionQueryRepository, CotizacionesOrdenesApi {
  constructor(private readonly client: Database) {}

  async listCotizaciones(input: ListCotizacionesInput): Promise<any[]> {
    const { busqueda, fechaDesde, fechaHasta, limite, offset = 0, tipo, userId, userRol } = input;
    const paginaLimit = Number.isFinite(limite as number) && Number(limite) > 0 ? Number(limite) : 20;
    const paginaOffset = Number.isFinite(offset as number) && Number(offset) >= 0 ? Number(offset) : 0;
    const tipoNormalizado = typeof tipo === "string" ? tipo.trim().toLowerCase() : null;

    let query = `
      SELECT
        c.id,
        c.cliente_id,
        c.codigo_cotizacion,
        cl.nombre_cliente,
        cl.empresa_cliente,
        cl.email_cliente,
        c.fecha,
        c.estado,
        c.observaciones,
        c.motivo_rechazo,
        c.observacion_aprobacion,
        c.total,
        c.tipo_cotizacion,
        r.ruc,
        r.descripcion as ruc_descripcion,
        COALESCE(c.nombre_ejecutivo, TRIM(CONCAT_WS(' ', u.nombre, u.apellido))) AS nombre_ejecutivo,
        c.created_at,
        c.created_by,
        c.updated_by,
        c.updated_at,
        u1.nombre as created_by_nombre,
        u2.nombre as updated_by_nombre,
        (SELECT detalle FROM detalle_cotizacion WHERE cotizacion_id = c.id ORDER BY id LIMIT 1) as primer_detalle,
        (
          SELECT COUNT(*)::int
          FROM orden_trabajo ot
          WHERE ot.id_cotizacion = c.id
        ) AS cantidad_ordenes_relacionadas,
        (
          SELECT COUNT(*)::int
          FROM lista_pedidos lp
          WHERE lp.cotizacion_id = c.id
        ) AS cantidad_pedidos_relacionados
      FROM cotizaciones c
      JOIN clientes cl ON c.cliente_id = cl.id
      JOIN rucs r ON c.ruc_id = r.id
      JOIN usuarios u ON c.usuario_id = u.id
      LEFT JOIN usuarios u1 ON c.created_by = u1.id
      LEFT JOIN usuarios u2 ON c.updated_by = u2.id
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramCount = 1;

    if (busqueda) {
      query += ` AND (
        translate(lower(CAST(c.codigo_cotizacion AS TEXT)), 'áéíóúüñ', 'aeiouun') LIKE translate(lower($${paramCount}), 'áéíóúüñ', 'aeiouun')
        OR translate(lower(cl.nombre_cliente), 'áéíóúüñ', 'aeiouun') LIKE translate(lower($${paramCount}), 'áéíóúüñ', 'aeiouun')
        OR translate(lower(cl.empresa_cliente), 'áéíóúüñ', 'aeiouun') LIKE translate(lower($${paramCount}), 'áéíóúüñ', 'aeiouun')
        OR translate(lower(u.nombre), 'áéíóúüñ', 'aeiouun') LIKE translate(lower($${paramCount}), 'áéíóúüñ', 'aeiouun')
        OR EXISTS (
          SELECT 1
          FROM detalle_cotizacion dc
          WHERE dc.cotizacion_id = c.id
            AND translate(lower(dc.detalle), 'áéíóúüñ', 'aeiouun') LIKE translate(lower($${paramCount}), 'áéíóúüñ', 'aeiouun')
        )
      )`;
      params.push(`%${busqueda}%`);
      paramCount += 1;
    }

    if (tipoNormalizado && ["offset", "digital"].includes(tipoNormalizado)) {
      query += ` AND c.tipo_cotizacion = $${paramCount}`;
      params.push(tipoNormalizado);
      paramCount += 1;
    }

    if (fechaDesde) {
      query += ` AND DATE(c.fecha) >= DATE($${paramCount})`;
      params.push(fechaDesde);
      paramCount += 1;
    }

    if (fechaHasta) {
      query += ` AND DATE(c.fecha) <= DATE($${paramCount})`;
      params.push(fechaHasta);
      paramCount += 1;
    }

    if (userRol === "ejecutivo" && userId) {
      query += ` AND c.usuario_id = $${paramCount}`;
      params.push(userId);
      paramCount += 1;
    }

    query += ` ORDER BY c.id DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(paginaLimit, paginaOffset);

    const result = await this.client.query(query, params);
    return result.rows;
  }

  async getCotizacionById(id: number): Promise<any | null> {
    const query = `
      SELECT
        c.*,
        cl.nombre_cliente,
        cl.empresa_cliente,
        cl.email_cliente,
        r.ruc,
        r.descripcion as ruc_descripcion,
        COALESCE(c.nombre_ejecutivo, TRIM(CONCAT_WS(' ', u.nombre, u.apellido))) AS nombre_ejecutivo,
        u1.nombre as created_by_nombre,
        u2.nombre as updated_by_nombre
      FROM cotizaciones c
      LEFT JOIN clientes cl ON c.cliente_id = cl.id
      LEFT JOIN rucs r ON c.ruc_id = r.id
      LEFT JOIN usuarios u ON c.usuario_id = u.id
      LEFT JOIN usuarios u1 ON c.created_by = u1.id
      LEFT JOIN usuarios u2 ON c.updated_by = u2.id
      WHERE c.id = $1
    `;

    const result = await this.client.query(query, [id]);
    if (result.rows.length === 0) {
      return null;
    }

    const detallesQuery = `
      SELECT
        id,
        cotizacion_id,
        cantidad,
        detalle,
        valor_unitario as precio_unitario,
        valor_total as subtotal
      FROM detalle_cotizacion
      WHERE cotizacion_id = $1
      ORDER BY id
    `;

    const detallesResult = await this.client.query(detallesQuery, [id]);

    return {
      ...result.rows[0],
      detalles: detallesResult.rows,
    };
  }

  async getDatosCotizacion(cotizacionId: number) {
    const result = await this.client.query(
      `
        SELECT
          cl.nombre_cliente AS nombre_cliente,
          cl.empresa_cliente AS empresa_cliente,
          cl.telefono_cliente AS telefono_cliente,
          cl.email_cliente AS email_cliente,
          cl.direccion_cliente AS direccion_cliente,
          c.codigo_cotizacion AS numero_cotizacion,
          c.id AS cotizacion_id
        FROM cotizaciones c
        JOIN clientes cl ON c.cliente_id = cl.id
        WHERE c.id = $1
      `,
      [cotizacionId],
    );

    return result.rows[0] ?? null;
  }

  async getCotizacionesVinculables(busqueda?: string, limite = 10) {
    const params: unknown[] = [];
    let whereBusqueda = "";

    if (busqueda) {
      params.push(`%${busqueda}%`);
      whereBusqueda = `AND (
        translate(lower(CAST(c.codigo_cotizacion AS TEXT)),'áéíóúüñ','aeiouun') LIKE translate(lower($1),'áéíóúüñ','aeiouun')
        OR translate(lower(cl.nombre_cliente),'áéíóúüñ','aeiouun') LIKE translate(lower($1),'áéíóúüñ','aeiouun')
        OR translate(lower(cl.empresa_cliente),'áéíóúüñ','aeiouun') LIKE translate(lower($1),'áéíóúüñ','aeiouun')
        OR EXISTS (
          SELECT 1
          FROM detalle_cotizacion dc
          WHERE dc.cotizacion_id = c.id
            AND translate(lower(dc.detalle),'áéíóúüñ','aeiouun') LIKE translate(lower($1),'áéíóúüñ','aeiouun')
        )
      )`;
    }

    params.push(Math.min(Math.max(limite, 1), 50));
    const result = await this.client.query(
      `
        SELECT
          c.id,
          c.codigo_cotizacion,
          c.fecha,
          c.estado,
          cl.nombre_cliente,
          cl.empresa_cliente,
          (
            SELECT detalle
            FROM detalle_cotizacion
            WHERE cotizacion_id = c.id
            ORDER BY id
            LIMIT 1
          ) AS primer_detalle
        FROM cotizaciones c
        JOIN clientes cl ON c.cliente_id = cl.id
        WHERE 1=1 ${whereBusqueda}
        ORDER BY c.id DESC
        LIMIT $${params.length}
      `,
      params,
    );

    return result.rows;
  }
}
