import type { Database } from "../../../../../../db/database";
import type { OrdenPdfGenerator } from "../../application/ports/OrdenTrabajoServices";
/**
 * OrdenPdfService
 * Genera PDFs de órdenes de trabajo (offset y digital) usando Puppeteer.
 * Extraído del legacy ordenTrabajo.ts.
 */
import path from 'path';
import fs from 'fs/promises';

const loadPuppeteer = async () => (await import('puppeteer')).default;

export class OrdenPdfService implements OrdenPdfGenerator {
  constructor(private readonly client: Database) {}

  // ─── OBTENER DATOS ────────────────────────────────────────────────────────

  async getOrdenConDetalle(id: number): Promise<{ orden: any; detalle: any } | null> {
    const result = await this.client.query(
      `SELECT ot.*, c.codigo_cotizacion AS numero_cotizacion
       FROM orden_trabajo ot
       LEFT JOIN cotizaciones c ON ot.id_cotizacion = c.id
       WHERE ot.id = $1`,
      [id],
    );
    if (!result.rows.length) return null;

    const orden = result.rows[0];
    const tipoOrden = orden.tipo_orden || 'offset';
    let detalle: any = {};

    if (tipoOrden === 'digital') {
      const dr = await this.client.query(
        `SELECT * FROM detalle_orden_trabajo_digital WHERE orden_trabajo_id = $1`, [id],
      );
      detalle = dr.rows[0] || {};
      const pr = await this.client.query(
        `SELECT * FROM productos_orden_digital WHERE orden_trabajo_id = $1 ORDER BY orden ASC`, [id],
      );
      detalle.productos_digital = pr.rows;
    } else {
      const dr = await this.client.query(
        `SELECT * FROM detalle_orden_trabajo_offset WHERE orden_trabajo_id = $1`, [id],
      );
      detalle = dr.rows[0] || {};
      const pr = await this.client.query(
        `SELECT * FROM productos_orden_offset WHERE orden_trabajo_id = $1 ORDER BY orden ASC`, [id],
      );
      detalle.productos_offset = pr.rows;
    }
    return { orden, detalle };
  }

  // ─── LEER ASSETS ─────────────────────────────────────────────────────────

  private async readAssetBase64(relativePath: string): Promise<string> {
    try {
      const fullPath = path.join(process.cwd(), 'public', relativePath);
      const buffer = await fs.readFile(fullPath);
      const ext = path.extname(relativePath).replace('.', '');
      return `data:image/${ext};base64,${buffer.toString('base64')}`;
    } catch {
      return '';
    }
  }

  private escapeHtml(value: any): string {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  private parseEstiloInfoTecnica(raw: any): { color: string; bold: boolean; underline: boolean } {
    const base = { color: '#111827', bold: false, underline: false };
    if (!raw) return base;

    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        color: typeof parsed.color === 'string' && parsed.color ? parsed.color : base.color,
        bold: Boolean(parsed.bold),
        underline: Boolean(parsed.underline),
      };
    } catch {
      return base;
    }
  }

  private parseEstilosInfoTecnica(raw: any): Record<string, { color: string; bold: boolean; underline: boolean }> {
    if (!raw) return {};

    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return {};

      return Object.fromEntries(
        Object.entries(parsed).map(([key, value]) => {
          const estilo = value && typeof value === 'object' ? value as any : {};
          return [key, {
            color: typeof estilo.color === 'string' && estilo.color ? estilo.color : '#111827',
            bold: Boolean(estilo.bold),
            underline: Boolean(estilo.underline),
          }];
        }),
      );
    } catch {
      return {};
    }
  }

  private sanitizeHtmlPreservingStyles(html: string): string {
    return html
      .replace(/<script[^>]*>.*?<\/script>/gis, '')
      .replace(/<iframe[^>]*>.*?<\/iframe>/gis, '')
      .replace(/<object[^>]*>.*?<\/object>/gis, '')
      .replace(/<embed[^>]*>/gi, '')
      .replace(/on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/style\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (_match, doubleQuoted, singleQuoted, bare) => {
        const rawValue = String(doubleQuoted ?? singleQuoted ?? bare ?? '')
          .replace(/<|>/g, '')
          .replace(/javascript:/gi, '');
        return `style="${this.escapeHtml(rawValue)}"`;
      });
  }

  private renderValorInfoTecnica(raw: any, estilo: { color: string; bold: boolean; underline: boolean }): string {
    const value = raw ?? '';
    const asString = String(value);

    if (!asString.trim()) return '';

    const hasHtml = /<[^>]+>/.test(asString);
    if (hasHtml) {
      return this.sanitizeHtmlPreservingStyles(asString);
    }

    const safeValue = this.escapeHtml(asString);
    const color = this.escapeHtml(estilo.color || '#111827');
    const fontWeight = estilo.bold ? 700 : 400;
    const textDecoration = estilo.underline ? 'underline' : 'none';
    return `<span style="color:${color};font-weight:${fontWeight};text-decoration:${textDecoration}">${safeValue}</span>`;
  }

  private parseEstiloSeccionOffset(raw: any): Record<string, { color: string; bold: boolean; underline: boolean }> {
    const base = { trabajo: { color: '#111827', bold: false, underline: false }, material: { color: '#111827', bold: false, underline: false }, pliegos: { color: '#111827', bold: false, underline: false }, impresion: { color: '#111827', bold: false, underline: false }, prensa: { color: '#111827', bold: false, underline: false } };
    if (!raw) return base;

    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return base;

      return {
        trabajo: { ...base.trabajo, ...(parsed.trabajo || {}) },
        material: { ...base.material, ...(parsed.material || {}) },
        pliegos: { ...base.pliegos, ...(parsed.pliegos || {}) },
        impresion: { ...base.impresion, ...(parsed.impresion || {}) },
        prensa: { ...base.prensa, ...(parsed.prensa || {}) },
      };
    } catch {
      return base;
    }
  }

  private renderValorOffset(raw: any, estilo: { color: string; bold: boolean; underline: boolean }): string {
    const value = raw ?? '';
    const asString = String(value);
    if (!asString.trim()) return '';

    const hasHtml = /<[^>]+>/.test(asString);
    if (hasHtml) {
      return this.sanitizeHtmlPreservingStyles(asString);
    }

    const safeValue = this.escapeHtml(asString);
    const color = this.escapeHtml(estilo.color || '#111827');
    const fontWeight = estilo.bold ? 700 : 400;
    const textDecoration = estilo.underline ? 'underline' : 'none';
    return `<span style="color:${color};font-weight:${fontWeight};text-decoration:${textDecoration}">${safeValue}</span>`;
  }

  async generateEtiquetaPdfFromPayload(payload: any): Promise<Buffer> {
    const safePayload = {
      ...(payload || {}),
      numeroEtiquetas: Math.max(1, Number(payload?.numeroEtiquetas ?? payload?.cantidadEtiquetas ?? 1) || 1),
    };
    const logoBase64 = await this.readAssetBase64('images/logo-mundografic.png');
    const html = this.buildEtiquetaHtml(safePayload, logoBase64);

    const puppeteer = await loadPuppeteer();
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html);
      await page.waitForNetworkIdle({ idleTime: 500 });
      const pdfBuffer = await page.pdf({
        format: 'A4',
        landscape: false,
        printBackground: true,
        preferCSSPageSize: true,
        margin: {
          top: '1cm',
          right: '1cm',
          bottom: '1cm',
          left: '1cm',
        },
      });
      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }

  private buildEtiquetaHtml(payload: any, logoBase64: string): string {
    const isOffsetLabel = payload?.tipoOrden === 'offset';
    const formatLabelDate = (value: unknown) => {
      const rawValue = String(value ?? '');
      const match = rawValue.match(/^(\d{4})-(\d{2})-(\d{2})/);
      return match ? `${match[3]}/${match[2]}/${match[1]}` : rawValue;
    };
    const numeroOrden = this.escapeHtml(payload?.numero_orden ?? '');
    const cliente = this.escapeHtml(payload?.cliente ?? '');
    const producto = this.escapeHtml(payload?.producto ?? '');
    const tamano = this.escapeHtml(payload?.tamano ?? '');
    const oc = this.escapeHtml(payload?.oc ?? '');
    const numeroCaja = this.escapeHtml(payload?.numeroCaja ?? '');
    const core = this.escapeHtml(payload?.core ?? '');
    const pesoNeto = this.escapeHtml(payload?.pesoNeto ?? '');
    const pesoBruto = this.escapeHtml(payload?.pesoBruto ?? '');
    const miniCore = this.escapeHtml(payload?.miniCore ?? '');
    const miniPesoNeto = this.escapeHtml(payload?.miniPesoNeto ?? '');
    const miniPesoBruto = this.escapeHtml(payload?.miniPesoBruto ?? '');
    const cantidad = this.escapeHtml(payload?.cantidad ?? '');
    const miniCantidad = this.escapeHtml(payload?.miniCantidad ?? '');
    const formato = this.escapeHtml(payload?.formato ?? '');
    const paquete1 = this.escapeHtml(payload?.paquete1 ?? '');
    const paquete2 = this.escapeHtml(payload?.paquete2 ?? '');
    const paquete3 = this.escapeHtml(payload?.paquete3 ?? '');
    const unidad1 = this.escapeHtml(payload?.unidad1 ?? '');
    const unidad2 = this.escapeHtml(payload?.unidad2 ?? '');
    const unidad3 = this.escapeHtml(payload?.unidad3 ?? '');
    const codigo = this.escapeHtml(payload?.codigo ?? '');
    const lote = this.escapeHtml(payload?.lote ?? '');
    const fecha = this.escapeHtml(payload?.fecha ?? '');
    const fechaOffset = this.escapeHtml(formatLabelDate(payload?.fecha));
    const fechaElaboracion = this.escapeHtml(formatLabelDate(payload?.fechaElaboracion));
    const fechaCaducidad = this.escapeHtml(formatLabelDate(payload?.fechaCaducidad));
    const peso = this.escapeHtml(String(payload?.peso ?? '').trim());
    const lugarEntrega = this.escapeHtml(payload?.lugarEntrega ?? '');
    const ciudad = this.escapeHtml(payload?.ciudad ?? '');

    const generalChecked = payload?.generalChecked === true || payload?.tipoEtiqueta === 'general';
    const miniChecked = payload?.miniChecked === true || payload?.tipoEtiqueta === 'mini';
    const vincularNumeroCajaEtiquetas = payload?.vincularNumeroCajaEtiquetas === true;
    const numeroCajaValor = Number(payload?.numeroCaja ?? '');
    const numeroCajaEnteroValido = Number.isInteger(numeroCajaValor) && numeroCajaValor > 0;
    const totalGeneral = generalChecked ? Math.max(1, Number(payload?.numeroEtiquetasGeneral ?? payload?.numeroEtiquetas ?? payload?.cantidadEtiquetas ?? 1) || 1) : 0;
    const totalMini = miniChecked ? Math.max(1, Number(payload?.numeroEtiquetasMini ?? payload?.numeroEtiquetas ?? payload?.cantidadEtiquetas ?? 1) || 1) : 0;

    const logo = logoBase64 ? `<img src="${logoBase64}" alt="Mundografic" />` : '<span class="brand-fallback">MUNDOGRAFIC</span>';
    const buildFormatoHtml = (variant: 'general' | 'mini') => {
      if (variant !== 'general') return '';

      const paqueteValues = [paquete1, paquete2, paquete3].filter((v) => v && String(v).trim() !== '');
      const unidadValues = [unidad1, unidad2, unidad3].filter((v) => v && String(v).trim() !== '');
      if (!paqueteValues.length && !unidadValues.length) return '';

      const renderBoxes = (values: string[]) => values.length
        ? values.map((value) => `<div class="formato-box">${value}</div>`).join('')
        : '';

      const paqueteHtml = renderBoxes(paqueteValues);
      const unidadHtml = renderBoxes(unidadValues);

      return `
        <div class="formato-row">
          ${paqueteHtml ? `
            <div class="formato-group">
              <div class="formato-title">PAQUETE</div>
              <div class="formato-boxes">${paqueteHtml}</div>
            </div>
          ` : ''}
          ${paqueteHtml && unidadHtml ? '<div class="formato-x">x</div>' : ''}
          ${unidadHtml ? `
            <div class="formato-group">
              <div class="formato-title">UNIDAD</div>
              <div class="formato-boxes">${unidadHtml}</div>
            </div>
          ` : ''}
        </div>
      `;
    };

    const renderField = (title: string, value: string, extraClass = '', showEmpty = false) => {
      if (!value && !showEmpty) return '';
      const classes = ['field', extraClass].filter(Boolean).join(' ');
      return `<div class="${classes}"><span class="title">${title}</span><span class="value">${value || '—'}</span></div>`;
    };

    const renderMiniWeightField = (title: string, value: string) => {
      if (!value) return '';
      return `
        <div class="field mini-weight-field">
          <span class="title">${title}</span>
          <span class="value">${value}</span>
        </div>
      `;
    };

    const buildSingleLabel = (variant: 'general' | 'mini', index = 0) => {
      const ocFields = variant === 'mini'
        ? [
            miniCore ? renderField('Core:', miniCore) : '',
            miniPesoNeto ? renderMiniWeightField('Peso Neto:', miniPesoNeto) : '',
            miniPesoBruto ? renderMiniWeightField('Peso Bruto:', miniPesoBruto) : '',
          ].filter(Boolean).join('')
        : [
            core ? renderField('Core:', core) : '',
            pesoNeto ? renderField('Peso Neto:', pesoNeto) : '',
            pesoBruto ? renderField('Peso Bruto:', pesoBruto) : '',
          ].filter(Boolean).join('');

      const rightColumnContent = variant === 'mini'
        ? `
            <div class="right-stack">
              <div class="row">
                ${renderField(isOffsetLabel ? 'Código producto:' : 'Código:', codigo)}
                ${renderField('Lote:', lote)}
                ${renderField('Fecha:', fecha)}
              </div>
            </div>
          `
        : `
            <div class="right-stack">
              <div class="row">
                ${renderField(isOffsetLabel ? 'Código producto:' : 'Código:', codigo)}
                ${renderField('Lote:', lote)}
                ${renderField(isOffsetLabel ? 'Fecha de entrega:' : 'Fecha:', isOffsetLabel ? fechaOffset : fecha, '', isOffsetLabel)}
                ${isOffsetLabel ? renderField('Fecha de elaboración:', fechaElaboracion, '', true) : ''}
                ${isOffsetLabel ? renderField('Fecha de caducidad:', fechaCaducidad, '', true) : ''}
                ${isOffsetLabel ? '' : renderField('Lugar Entrega:', lugarEntrega)}
                ${isOffsetLabel ? '' : renderField('Ciudad:', ciudad)}
              </div>
            </div>
          `;

      const cantidadValue = variant === 'mini' ? (miniCantidad || cantidad ? `${miniCantidad || cantidad} U` : '') : (cantidad ? `${cantidad} U` : '');
      const numeroCajaFinal = variant === 'general'
        ? (vincularNumeroCajaEtiquetas && numeroCajaEnteroValido ? `${index + 1}/${totalGeneral}` : numeroCaja)
        : '';

      const offsetGeneralContent = `
        <div class="offset-header">
          <div class="offset-header-field">
            <span class="offset-header-title">Orden de producción</span>
            <strong>${numeroOrden || '—'}</strong>
          </div>
          <div class="offset-header-field offset-code">
            <span class="offset-header-title">Código producto</span>
            <strong>${codigo || '—'}</strong>
          </div>
          <div class="offset-brand">${logo}</div>
        </div>

        <div class="offset-product">
          <div class="offset-client">
            <span class="offset-header-title">Cliente:</span>
            <strong>${cliente || '—'}</strong>
          </div>
          <div class="offset-product-name">
            <span class="offset-header-title">Producto:</span>
            <strong>${producto || '—'}</strong>
            ${tamano ? `<span class="offset-size">${tamano}</span>` : ''}
          </div>
        </div>

        <div class="offset-details">
          <section class="offset-section offset-content">
            ${renderField('Cantidad:', cantidadValue, 'cantidad-field', true)}
            <div class="offset-format-title">Paquetes × unidades</div>
            ${buildFormatoHtml('general') || '<div class="offset-empty-format"></div>'}
            ${numeroCajaFinal ? `<div class="offset-box-number"><span>Caja</span><strong>${numeroCajaFinal}</strong></div>` : ''}
          </section>

          <section class="offset-section">
            ${renderField('Orden de compra:', oc, '', true)}
            ${renderField('Lote:', lote, 'lote-field', true)}
            ${renderField('Fecha de elaboración:', fechaElaboracion, 'fecha-elaboracion-field', true)}
            ${renderField('Fecha de caducidad:', fechaCaducidad, 'fecha-caducidad-field', true)}
            ${ocFields}
          </section>

          <section class="offset-section">
            ${renderField('Fecha de entrega:', fechaOffset, '', true)}
            ${renderField('Lugar de entrega:', lugarEntrega, '', true)}
            ${renderField('Ciudad:', ciudad, '', true)}
            ${renderField('Peso:', peso)}
          </section>
        </div>

        <div class="label-note"><strong>DECLARACIÓN DE ALMACENAMIENTO:</strong> MANTENER EN UN LUGAR SECO Y DE AMBIENTE CONTROLADO.</div>
      `;

      const standardContent = `
        <div class="topbar">
          <div class="orden-numero">${numeroOrden}</div>
          <div class="cliente">${cliente}</div>
          <div class="brand">${logo}</div>
        </div>

        <div class="producto">${producto}</div>
        ${tamano ? `<div class="tamano">${tamano}</div>` : ''}

        <div class="meta">
          <div class="column">
            <div class="row1">
              ${renderField('OC:', oc)}
              ${ocFields}
            </div>
            ${numeroCajaFinal ? `<div class="numero-caja">${numeroCajaFinal}</div>` : ''}
          </div>

          <div class="column">
            <div class="row2">
              ${renderField('Cantidad:', cantidadValue, 'cantidad-field')}
              ${buildFormatoHtml(variant)}
              ${isOffsetLabel && variant === 'general' ? renderField('Lugar Entrega:', lugarEntrega) : ''}
              ${isOffsetLabel && variant === 'general' ? renderField('Ciudad:', ciudad) : ''}
            </div>
          </div>

          <div class="column">
            ${rightColumnContent}
          </div>
        </div>
      `;

      return `
      <div class="label ${variant}${isOffsetLabel ? ' offset' : ''}">
        ${isOffsetLabel && variant === 'general' ? offsetGeneralContent : standardContent}
      </div>
    `;
    };

    const generalEtiquetas = Array.from({ length: totalGeneral }, (_, index) => buildSingleLabel('general', index)).join('');
    const miniEtiquetas = Array.from({ length: totalMini }, (_, index) => buildSingleLabel('mini', index)).join('');

    return `<!DOCTYPE html>
      <html lang="es" class="${isOffsetLabel ? 'offset-label-pdf' : ''}">
        <head>
          <meta charset="UTF-8" />
          <style>
            @page {
              size: A4 portrait;
              margin: 1cm;
            }
            * { box-sizing: border-box; }
            html, body {
              margin: 0;
              padding: 0;
              background: #f3f3f3;
              font-family: Arial, Helvetica, sans-serif;
              width: 100%;
              height: 100%;
            }
            body {
              margin: 0;
              padding: 0;
              display: flex;
              align-items: flex-start;
              justify-content: flex-start;
            }
            .sheet {
              width: 100%;
              height: auto;
              display: flex;
              flex-wrap: wrap;
              align-content: flex-start;
              gap: 0;
              background: #f3f3f3;
            }
            .offset-label-pdf,
            .offset-label-pdf body,
            .offset-label-pdf .sheet {
              background: #ffffff;
            }
            .label {
              width: 95mm;
              height: 65mm;
              background: #ffffff;
              border: 1.2px solid #2f2f2f;
              display: flex;
              flex-direction: column;
              overflow: hidden;
              margin: 0;
              padding: 0;
              page-break-inside: avoid;
              break-inside: avoid;
            }
            .label.general.offset {
              width: 150mm;
              height: 90mm;
              border: 1.2px solid #1e3a5f;
              border-radius: 2mm;
            }
            .offset-header {
              display: grid;
              grid-template-columns: 0.9fr 1fr 1fr;
              align-items: center;
              gap: 3mm;
              flex: 0 0 12mm;
              padding: 1.5mm 3mm;
              background: #f1f5f9;
              border-bottom: 1.2px solid #1e3a5f;
            }
            .offset-header-field {
              display: flex;
              flex-direction: column;
              min-width: 0;
              gap: 0.5mm;
              color: #1e3a5f;
              font-size: 14px;
              overflow-wrap: anywhere;
            }
            .offset-header-title {
              color: #64748b;
              font-size: 10px;
              font-weight: 700;
              letter-spacing: 0.06em;
              text-transform: uppercase;
            }
            .offset-code {
              padding-left: 2mm;
              border-left: 1px solid #cbd5e1;
            }
            .offset-brand {
              display: flex;
              align-items: center;
              justify-content: flex-end;
              min-width: 0;
            }
            .offset-brand img {
              width: 34mm;
              height: 8mm;
              max-width: 100%;
              object-fit: contain;
            }
            .offset-product {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: space-evenly;
              gap: 0;
              flex: 0 0 17mm;
              padding: 0.4mm 3mm;
              border-bottom: 1px solid #cbd5e1;
            }
            .offset-client,
            .offset-product-name {
              display: flex;
              flex-direction: row;
              align-items: baseline;
              justify-content: center;
              width: 100%;
              min-width: 0;
              max-width: 100%;
              gap: 1.5mm;
              text-align: center;
            }
            .offset-client .offset-header-title,
            .offset-product-name .offset-header-title {
              flex: 0 0 auto;
              white-space: nowrap;
            }
            .offset-client strong {
              display: block;
              flex: 0 1 auto;
              max-width: calc(100% - 20mm);
              min-width: 0;
              color: #1e3a5f;
              font-size: 26px;
              white-space: nowrap;
              overflow-wrap: normal;
              word-break: normal;
              text-align: center;
            }
            .offset-product-name {
              text-align: center;
            }
            .offset-product-name strong {
              display: block;
              flex: 0 1 auto;
              max-width: calc(100% - 20mm);
              min-width: 0;
              color: #123253;
              font-size: 29px;
              line-height: 1.1;
              white-space: nowrap;
              overflow-wrap: normal;
              word-break: normal;
              text-transform: uppercase;
              text-align: center;
            }
            .offset-size {
              flex: 0 0 auto;
              color: #475569;
              font-size: 10px;
              white-space: nowrap;
            }
            .offset-details {
              display: grid;
              grid-template-columns: 1fr 1.05fr 1fr;
              flex: 1;
              min-height: 0;
              gap: 2mm;
              padding: 2mm 2.5mm 1.5mm;
            }
            .offset-section {
              display: flex;
              flex-direction: column;
              min-width: 0;
              min-height: 0;
              gap: 0.7mm;
              padding: 1.3mm;
              overflow: hidden;
              border: 1px solid #d5dfe8;
              border-radius: 1.5mm;
              background: #ffffff;
            }
            .offset-section .field {
              display: flex;
              flex-direction: column;
              align-items: flex-start;
              justify-content: center;
              flex: 0 0 auto;
              min-width: 0;
              min-height: 5.5mm;
              gap: 0.2mm;
              padding: 0.5mm 0.8mm;
            }
            .offset-section .title {
              color: #64748b;
              font-size: 10px;
              font-weight: 700;
              letter-spacing: 0.03em;
              text-transform: uppercase;
            }
            .offset-section .value {
              color: #161f2b;
              font-size: 20px;
              font-weight: 700;
              line-height: 1.15;
              overflow-wrap: anywhere;
              word-break: break-word;
            }
            .offset-section .field.cantidad-field {
              min-height: 8mm;
            }
            .label.general.offset .offset-section .field.cantidad-field > .value {
              color: #123253;
              font-size: 30px;
            }
            .offset-section .field.lote-field > .value,
            .offset-section .field.fecha-elaboracion-field > .value,
            .offset-section .field.fecha-caducidad-field > .value {
              font-size: 23px;
            }
            .offset-format-title {
              margin-top: 0.5mm;
              color: #64748b;
              font-size: 10px;
              font-weight: 700;
              letter-spacing: 0.03em;
              text-transform: uppercase;
            }
            .offset-section .formato-row {
              margin: 0;
              gap: 1.5mm;
            }
            .offset-section .formato-title {
              font-size: 10px;
            }
            .offset-section .formato-boxes {
              gap: 0.7mm;
            }
            .offset-section .formato-box {
              min-height: 5mm;
              padding: 0.3mm 0.8mm;
              border-color: #94a3b8;
              background: #f8fafc;
              font-size: 11px;
            }
            .offset-section .formato-x {
              padding-bottom: 2mm;
              font-size: 14px;
            }
            .offset-empty-format {
              padding: 1mm 0;
              color: #64748b;
              font-size: 10px;
            }
            .offset-box-number {
              display: flex;
              align-items: baseline;
              justify-content: space-between;
              gap: 1mm;
              margin-top: auto;
              padding: 1mm;
              border-radius: 1mm;
              background: #f1f5f9;
              color: #1e3a5f;
              font-size: 12px;
            }
            .offset-box-number strong {
              font-size: 15px;
            }
            .label-note {
              display: flex;
              align-items: center;
              justify-content: center;
              flex: 0 0 6mm;
              gap: 1mm;
              margin: 0 3mm;
              padding: 0.5mm 0;
              border-top: 1px solid #cbd5e1;
              color: #334155;
              font-size: 9.5px;
              text-align: center;
            }
            .label.mini {
              width: 63mm;
              height: 35mm;
            }
            .topbar {
              display: grid;
              grid-template-columns: 1fr auto 1fr;
              align-items: center;
              border-bottom: 1px solid #2f2f2f;
              height: 11mm;
              padding: 1.4mm 3.5mm 1.0mm;
              font-size: 7px;
              font-weight: 700;
              letter-spacing: 0.1em;
              text-transform: uppercase;
            }
            .label.mini .topbar {
              height: 6mm;
              padding: 1mm 2mm 0.8mm;
            }
            .orden-numero {
              font-size: 11px;
              font-weight: 800;
              color: #111827;
              justify-self: start;
              white-space: nowrap;
            }
            .topbar .cliente {
              color: #1f1f1f;
              font-size: clamp(6px, 1.7vw, 15px);
              font-weight: 700;
              max-width: 52mm;
              white-space: normal;
              overflow-wrap: anywhere;
              line-height: 1.1;
              text-align: center;
              justify-self: center;
            }
            .label.mini .topbar .cliente {
              font-size: clamp(5px, 2.3vw, 8px);
              max-width: 24mm;
              white-space: normal;
              overflow-wrap: anywhere;
              line-height: 1.15;
            }
            .brand {
              display: flex;
              align-items: center;
              justify-content: flex-end;
              gap: 1mm;
              color: #e11d2f;
              font-weight: 900;
              font-size: 7px;
              flex-shrink: 0;
              justify-self: end;
            }
            .brand img {
              width: 30mm;
              height: 8mm;
              max-width: 100%;
              object-fit: contain;
              display: block;
            }
            .label.mini .brand img {
              width: 18mm;
              height: 5mm;
            }
            .brand-fallback {
              font-size: 7px;
              letter-spacing: 0.08em;
            }
            .producto {
              text-align: center;
              font-size: 17px;
              font-weight: 900;
              padding: 2.5mm 3mm 0;
              text-transform: uppercase;
              letter-spacing: 0.04em;
              line-height: 1.1;
              min-height: 8mm;
            }
            .label.mini .producto {
              font-size: 10px;
              padding: 1.2mm 2mm 0;
              min-height: 5mm;
            }
            .tamano {
              text-align: center;
              font-size: 15px;
              font-weight: 700;
              text-transform: uppercase;
              padding-top: 1mm;
              color: #1d1d1d;
            }
            .label.mini .tamano {
              font-size: 8px;
              padding-top: 0.5mm;
            }
            .meta {
              display: grid;
              grid-template-columns: 1fr 1fr 1.4fr;
              gap: 0;
              border-top: 1px solid #2f2f2f;
              margin-top: 2mm;
              flex: 1;
              min-height: 0;
            }
            .label.mini .meta {
              margin-top: 1mm;
            }
            .column {
              border-right: 1px solid #969696;
              padding: 1.8mm 2mm 1mm;
              display: flex;
              flex-direction: column;
              gap: 1.6mm;
              min-width: 0;
            }
            .label.mini .column {
              padding: 1mm 1.2mm 0.8mm;
              gap: 1mm;
            }
            .column:last-child {
              border-right: none;
            }
            .row1,
            .row2,
            .row {
              display: flex;
              flex-direction: column;
              justify-content: flex-start;
              height: 100%;
              gap: 3px;
            }
            .label.mini .row,
            .label.mini .row1,
            .label.mini .row2 {
              gap: 2px;
            }
            .field {
              display: flex;
              align-items: baseline;
              gap: 0.4em;
              flex-wrap: wrap;
            }
            .label.general .title {
              font-size: 11px;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: 0.04em;
              color: #111827;
            }
            .label.general .value {
              font-size: 14px;
              font-weight: 400;
              color: #161616;
              overflow-wrap: anywhere;
              word-break: break-word;
            }
            .label.mini .title {
              font-size: 7px;
              font-weight: 800;
              letter-spacing: 0.02em;
              color: #111827;
            }
            .label.mini .value {
              font-size: 8px;
              font-weight: 400;
              color: #161616;
              overflow-wrap: anywhere;
              word-break: break-word;
            }
            .label.general .field.cantidad-field > .value {
              font-size: 17px;
              font-weight: 700;
            }
            .label.mini .field.cantidad-field > .value {
              font-size: 11px;
              font-weight: 700;
            }
            .mini-weight-field {
              display: flex;
              align-items: baseline;
              gap: 0.25em;
              flex-wrap: wrap;
              width: 100%;
              max-width: 100%;
            }
            .numero-caja {
              margin-top: auto;
              padding-top: 2mm;
              font-size: 13px;
              font-weight: 800;
              text-align: left;
              color: #111827;
              letter-spacing: 0.03em;
              line-height: 1.1;
            }
            .label.mini .numero-caja {
              font-size: 8px;
              padding-top: 1mm;
            }
            .sub-value {
              font-size: 11px;
              font-weight: 700;
              color: #1f2937;
              margin-top: 1mm;
              text-transform: uppercase;
            }
            .formato-row {
              display: flex;
              align-items: flex-end;
              gap: 2mm;
              margin-top: 1.5mm;
              width: 100%;
            }
            .formato-group {
              display: flex;
              flex: 1;
              flex-direction: column;
              gap: 1mm;
              min-width: 0;
            }
            .formato-title {
              font-size: 6px;
              font-weight: 700;
              letter-spacing: 0.08em;
              text-transform: uppercase;
              color: #475569;
              text-align: center;
            }
            .formato-boxes {
              display: flex;
              flex-direction: column;
              gap: 1mm;
            }
            .formato-box {
              min-height: 5mm;
              min-width: 0;
              border: 1px solid #2f2f2f;
              background: #ffffff;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 8px;
              font-weight: 700;
              color: #111827;
              padding: 0.5mm 1mm;
              text-align: center;
            }
            .formato-x {
              font-size: 12px;
              font-weight: 800;
              color: #111827;
              text-align: center;
              line-height: 1;
              padding-bottom: 3mm;
            }
            .label.mini .value {
              font-size: 8px;
            }
            .label.mini .sub-value {
              font-size: 7px;
            }
            .label.mini .formato-box {
              min-height: 4mm;
              font-size: 6px;
            }
            .label.mini .formato-title {
              font-size: 5px;
            }
            .label.mini .formato-x {
              font-size: 10px;
              padding-bottom: 2.2mm;
            }
            .right-stack {
              display: flex;
              flex-direction: column;
              gap: 1.2mm;
            }
          </style>
        </head>
        <body>
          <div class="sheet">${generalEtiquetas}${miniEtiquetas}</div>
          <script>
            (() => {
              const fitSingleLine = (element) => {
                let fontSize = Number.parseFloat(window.getComputedStyle(element).fontSize);
                element.style.fontSize = fontSize + 'px';
                while (element.scrollWidth > element.clientWidth && fontSize > 4) {
                  fontSize = Math.max(4, fontSize - 0.5);
                  element.style.fontSize = fontSize + 'px';
                }
              };
              document.querySelectorAll('.offset-label-pdf .offset-client strong, .offset-label-pdf .offset-product-name strong')
                .forEach(fitSingleLine);
            })();
          </script>
        </body>
      </html>`;
  }

  // ─── GENERAR PDF ──────────────────────────────────────────────────────────

  async generatePdf(id: number): Promise<Buffer | null> {
    const data = await this.getOrdenConDetalle(id);
    if (!data) return null;

    const [logoBase64, salidaBase64] = await Promise.all([
      this.readAssetBase64('images/logo-mundografic.png'),
      this.readAssetBase64('img/salidas.png'),
    ]);

    const tipoOrden = data.orden.tipo_orden || 'offset';
    const html = tipoOrden === 'digital'
      ? this.buildHtmlDigital(data.orden, data.detalle, logoBase64, salidaBase64)
      : this.buildHtmlOffset(data.orden, data.detalle, logoBase64, salidaBase64);

    const puppeteer = await loadPuppeteer();
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setContent(html);
    await page.waitForNetworkIdle({ idleTime: 500 });
    const pdfBuffer = await page.pdf({
      format: 'A4', printBackground: true,
      margin: { top: '8mm', right: '8mm', bottom: '8mm', left: '8mm' },
      scale: 1,
      preferCSSPageSize: true,
    });
    await browser.close();
    return Buffer.from(pdfBuffer);
  }

  async generateOffsetPdfFromPayload(orden: any, detalle: any): Promise<Buffer> {
    const [logoBase64] = await Promise.all([
      this.readAssetBase64('images/logo-mundografic.png'),
    ]);
    const html = this.buildHtmlOffset(orden, detalle, logoBase64, '');
    const puppeteer = await loadPuppeteer();
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setContent(html);
    await page.waitForNetworkIdle({ idleTime: 500 });
    const pdfBuffer = await page.pdf({
      format: 'A4', printBackground: true,
      margin: { top: '8mm', right: '8mm', bottom: '8mm', left: '8mm' },
      scale: 1,
      preferCSSPageSize: true,
    });
    await browser.close();
    return Buffer.from(pdfBuffer);
  }

  async generateDigitalPdfFromPayload(orden: any, detalle: any): Promise<Buffer> {
    const [logoBase64, salidaBase64] = await Promise.all([
      this.readAssetBase64('images/logo-mundografic.png'),
      this.readAssetBase64('img/salidas.png'),
    ]);
    const html = this.buildHtmlDigital(orden, detalle, logoBase64, salidaBase64);
    const puppeteer = await loadPuppeteer();
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setContent(html);
    await page.waitForNetworkIdle({ idleTime: 500 });
    const pdfBuffer = await page.pdf({
      format: 'A4', printBackground: true,
      margin: { top: '8mm', right: '8mm', bottom: '8mm', left: '8mm' },
      scale: 1,
      preferCSSPageSize: true,
    });
    await browser.close();
    return Buffer.from(pdfBuffer);
  }

  // ─── HELPERS TRAZABILIDAD ────────────────────────────────────────────────

  private parseTrazabilidad(raw: any): any {
    const base: Record<string, any> = {};
    const keys = [
      'preprensa','guillotinado','impresion','barnizado','plastificado','troquelado','pegado',
      'encolado','grapado','anillado','estampado','terminado','terminados_externos','laminado',
      'troquelado_flexible','troquelado_plano','rebobinado','refilado_termoencogible','sellado_termoencogible',
      'corte_termoencogible','liberacion_producto'
    ];
    const empty = { fecha_inicio:'', hora_inicio:'', fecha_fin:'', hora_fin:'', cantidad:'', observaciones:'', firma:'' };
    keys.forEach(k => { base[k] = { ...empty }; });
    if (!raw) return { ...base, procesos_seleccionados: [], mostrar_total_cantidades: true, mostrar_total_metros: true, mostrar_observaciones_info_tecnica: true };
    let parsed = raw;
    if (typeof raw === 'string') { try { parsed = JSON.parse(raw); } catch { parsed = {}; } }
    const result: any = {};
    keys.forEach(k => { result[k] = { ...empty, ...(parsed[k] || {}) }; });
    result.troquelado = { ...empty, ...(parsed.troquelado_flexible || parsed.troquelado || {}) };
    result.terminados = { ...empty, ...(parsed.terminado || parsed.terminados || {}) };
    result.responsables_offset_personalizados = parsed.responsables_offset_personalizados && typeof parsed.responsables_offset_personalizados === 'object'
      ? parsed.responsables_offset_personalizados
      : {};
    result.procesos_seleccionados = Array.isArray(parsed.procesos_seleccionados)
      ? parsed.procesos_seleccionados.filter((k: any) => keys.includes(k))
      : [];
    result.mostrar_total_cantidades = parsed.mostrar_total_cantidades === undefined || parsed.mostrar_total_cantidades === null
      ? true
      : parsed.mostrar_total_cantidades === true || parsed.mostrar_total_cantidades === 'true';
    result.mostrar_total_metros = parsed.mostrar_total_metros === undefined || parsed.mostrar_total_metros === null
      ? true
      : parsed.mostrar_total_metros === true || parsed.mostrar_total_metros === 'true';
    result.mostrar_observaciones_info_tecnica = parsed.mostrar_observaciones_info_tecnica !== false && parsed.mostrar_observaciones_info_tecnica !== 'false' && parsed.mostrar_observaciones_info_tecnica !== 0 && parsed.mostrar_observaciones_info_tecnica !== '0';
    return result;
  }

  private buildTrazabilidadRows(detalle: any, procesos: any[]): string {
    const traza = this.parseTrazabilidad(detalle?.trazabilidad_proceso);
    const responsablesPersonalizados = traza.responsables_offset_personalizados || {};
    const selected = Array.isArray(traza.procesos_seleccionados) ? new Set(traza.procesos_seleccionados) : new Set();

    return procesos
      .filter((p: any) => selected.size === 0 ? false : selected.has(p.key))
      .map((p: any) => {
        const t = traza[p.key] || {};
        const responsable =
          responsablesPersonalizados[p.key]
          || detalle?.[`${p.key}_responsable`]
          || detalle?.[p.key]
          || p.responsable
          || '';

        return `<tr>
          <td class="tc tp">${p.titulo}</td><td class="tc">${responsable}</td>
          <td class="tc">${t.fecha_inicio||''}</td><td class="tc">${t.hora_inicio||''}</td>
          <td class="tc">${t.fecha_fin||''}</td><td class="tc">${t.hora_fin||''}</td>
          <td class="tc">${t.cantidad||p.cantidadFinal||''}</td>
          <td class="tc to">${t.observaciones||''}</td><td class="tc tf"></td></tr>`;
      }).join('');
  }


  // ─── HTML OFFSET ─────────────────────────────────────────────────────────

  private buildHtmlOffset(orden: any, detalle: any, logo: string, _salida: string): string {
    const traza = this.parseTrazabilidad(detalle?.trazabilidad_proceso);
    const lib = traza.liberacion_producto || {};
    const estilosOffset = this.parseEstiloSeccionOffset(detalle?.estilo_secciones_offset);
    const renderOffsetField = (campo: string, valor: any) => this.renderValorOffset(valor, estilosOffset[campo] || { color: '#111827', bold: false, underline: false });
    const notasObservaciones = [detalle?.notas_observaciones, orden?.notas_observaciones]
      .find((valor) => valor != null && String(valor).trim() !== '') ?? '';
    const notasObservacionesHtml = String(notasObservaciones).trim()
      ? `<div><div class="lbl lbl-offset-titulo">Notas Adicionales</div><div class="val">${renderOffsetField('prensa', notasObservaciones)}</div></div>`
      : '';
    const renderMaterialCorte = (materialData: any) => `
<div style="display:flex;gap:10px;align-items:flex-start">
  <div style="width:45%">
    <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">
      <span class="lbl-offset-titulo" style="text-transform:uppercase;white-space:nowrap">Material:</span>
      <span style="border:1px solid #d9d9d9;padding:3px 7px;font-size:11px;background:#fff;border-radius:3px">
        ${renderOffsetField('material', materialData.material || '')}
      </span>
    </div>
    <div style="display:flex;gap:4px;align-items:flex-end">
      <div style="width:60px"><div class="lbl">Tamaño Pliego</div><div class="val">${materialData.tamano_pliego || ''}</div></div>
      <div style="flex:1"><div class="lbl">Cant. Pliegos</div><div class="val">${renderOffsetField('pliegos', materialData.cantidad_pliegos_compra || '')}</div></div>
      <div style="flex:1"><div class="lbl">Exceso</div><div class="val">${renderOffsetField('pliegos', materialData.exceso || '')}</div></div>
    </div>
  </div>
  <div style="width:25%">
    <div class="lbl-offset-titulo" style="text-transform:uppercase;margin-bottom:4px;border-bottom:1px solid #eee;padding-bottom:2px">Guillotina</div>
    <div style="display:flex;gap:4px;align-items:flex-end">
      <div style="width:60px"><div class="lbl">Pliegos a Cortar</div><div class="val">${renderOffsetField('pliegos', materialData.total_pliegos || '')}</div></div>
      <div style="width:60px"><div class="lbl">Tamaño Corte</div><div class="val">${materialData.guillotina_tamano_corte || materialData.tamano_corte || ''}</div></div>
      <div style="width:36px"><div class="lbl">Cab. Corte</div><div class="val">${materialData.guillotina_cabida_corte || materialData.cabida_corte || ''}</div></div>
    </div>
  </div>
  <div style="flex:1">
    <div class="lbl-offset-titulo" style="text-transform:uppercase;margin-bottom:4px;border-bottom:1px solid #eee;padding-bottom:2px">Prensas</div>
    <div style="display:flex;gap:4px;align-items:flex-end">
      <div style="width:60px"><div class="lbl">Formatos a Imprimir</div><div class="val">${materialData.prensas_pliegos_imprimir || materialData.formatos_a_imprimir || ''}</div></div>
      <div style="width:36px"><div class="lbl">Cab. Imp.</div><div class="val">${materialData.prensas_cabida_impresion || materialData.cabida_imp_formato || ''}</div></div>
      <div style="width:60px"><div class="lbl">Total Impresión</div><div class="val">${materialData.prensas_total_impresion || materialData.total_impresion || ''}</div></div>
    </div>
  </div>
</div>`;
    const materialesAdicionalesRaw = detalle?.materiales_adicionales;
    const materialesAdicionales = typeof materialesAdicionalesRaw === 'string'
      ? JSON.parse(materialesAdicionalesRaw)
      : materialesAdicionalesRaw || [];
    if (!Array.isArray(materialesAdicionales)) {
      throw new Error('Los materiales adicionales de Offset tienen un formato inválido.');
    }
    const materialesAdicionalesHtml = materialesAdicionales
      .map((materialData: any, index: number) => `
<div style="margin-top:10px;padding-top:8px;border-top:1px solid #d5d5d5">
  <div class="lbl-offset-titulo" style="text-transform:uppercase;margin-bottom:4px">Material adicional ${index + 2}</div>
  ${renderMaterialCorte(materialData)}
</div>`)
      .join('');
    const productosConcepto = (detalle.productos_offset || [])
      .map((p: any) => p.concepto || '')
      .filter((v: string) => !!v)
      .join(' | ');
    const productosCantidad = (detalle.productos_offset || [])
      .map((p: any) => p.cantidad != null && p.cantidad !== '' ? String(p.cantidad) : '')
      .filter((v: string) => !!v)
      .join(' | ');
    const conceptoTexto = detalle.concepto || productosConcepto || '';
    const cantidadTexto = detalle.cantidad != null && detalle.cantidad !== ''
      ? String(detalle.cantidad)
      : productosCantidad || '';
    const filas = this.buildTrazabilidadRows(detalle, [
      { key:'preprensa', titulo:'Pre prensa', responsable: detalle.preprensa_responsable || detalle.preprensa, cantidadFinal: detalle.preprensa_cantidad_final },
      { key:'guillotinado', titulo:'Guillotinado', responsable: detalle.guillotinado_responsable || detalle.guillotinado, cantidadFinal: detalle.guillotinado_cantidad_final },
      { key:'impresion', titulo:'Prensa', responsable: detalle.prensa_responsable || detalle.prensa, cantidadFinal: detalle.prensa_cantidad_final },
      { key:'barnizado', titulo:'Barnizado', responsable: detalle.barnizado_responsable || detalle.barnizado, cantidadFinal: detalle.barnizado_cantidad_final },
      { key:'plastificado', titulo:'Plastificado', responsable: detalle.laminado_responsable || detalle.plastificado, cantidadFinal: detalle.plastificado_cantidad_final },
      { key:'troquelado', titulo:'Troquelado', responsable: detalle.troquelado_flexible_responsable || detalle.troquelado, cantidadFinal: detalle.troquelado_cantidad_final },
      { key:'pegado', titulo:'Pegado de cajas', responsable: detalle.pegado_responsable || detalle.pegado, cantidadFinal: detalle.pegado_cantidad_final },
      { key:'encolado', titulo:'Encolado', responsable: detalle.encolado_responsable || detalle.encolado, cantidadFinal: detalle.encolado_cantidad_final },
      { key:'grapado', titulo:'Grapado', responsable: detalle.grapado_responsable || detalle.grapado, cantidadFinal: detalle.grapado_cantidad_final },
      { key:'anillado', titulo:'Anillado', responsable: detalle.anillado_responsable || detalle.anillado, cantidadFinal: detalle.anillado_cantidad_final },
      { key:'estampado', titulo:'Estampado', responsable: detalle.estampado_responsable || detalle.estampado, cantidadFinal: detalle.estampado_cantidad_final },
      { key:'terminado', titulo:'Terminados MG', responsable: detalle.terminado_responsable || detalle.terminado || detalle.terminados, cantidadFinal: detalle.terminado_cantidad_final || detalle.terminados_cantidad_final },
      { key:'terminados_externos', titulo:'Terminados externos', responsable: detalle.terminados_externos_responsable || detalle.terminados_externos, cantidadFinal: detalle.terminados_externos_cantidad_final },
    ]);
    const css = `*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;padding:14px;font-size:11px;color:#333;line-height:1.4}img{max-width:100%}
.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:12px}
.hdr img{height:42px}.hdr-r{text-align:right;font-size:10px}.hdr-n{font-size:18px;font-weight:bold}
.tit{text-align:center;font-size:20px;font-weight:bold;margin:10px 0 14px}
.sec{margin-bottom:12px;border:1px solid #d5d5d5;page-break-inside:avoid;break-inside:avoid}.sec-info{page-break-inside:auto;break-inside:auto}.sec-t{background:#f3f4f6;padding:6px 10px;font-weight:bold;font-size:12px;border-bottom:1px solid #d5d5d5}.sec-info-t{text-align:center}
.sec-c{padding:10px}.fila{display:flex;gap:8px;margin-bottom:6px;flex-wrap:wrap}.fila-trabajo{flex-wrap:nowrap}.fila-trabajo .campo{flex:0 0 auto;min-width:60px}.fila-trabajo .campo:nth-child(2){flex:1 1 0;min-width:0}.fila-trabajo .campo:not(:nth-child(2)) .lbl{max-width:60px}.fila-trabajo .campo:not(:nth-child(2)) .val{white-space:nowrap;word-break:normal}.campo{flex:1;min-width:120px}
.lbl{font-size:9px;color:#555;margin-bottom:3px;font-weight:bold}.lbl-offset-titulo{font-size:10px;font-weight:900;color:#111827}.val{border:1px solid #d9d9d9;padding:6px 8px;font-size:11px;background:white;min-height:28px;word-break:break-word}
.grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.compact-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.trz{width:100%;border-collapse:collapse;margin-top:8px}
.tc{border:1px solid #d7d7d7;padding:5px 6px;font-size:10px;vertical-align:top}.th{background:#f3f4f6;font-weight:bold;text-align:center}.tp{font-weight:bold;white-space:nowrap}.to{min-width:150px}.tf{min-width:72px;height:30px}`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${css}</style></head><body>
<div class="hdr"><div>${logo ? `<img src="${logo}">` : '<strong>MUNDOGRAFIC</strong>'}</div>
<div style="text-align:center;flex:1"><div class="hdr-n">ORDEN DE TRABAJO - OFFSET</div></div>
<div class="hdr-r">
<div>Orden N°: <strong>${orden.numero_orden||''}</strong></div>
<div>Cotización N°: ${orden.numero_cotizacion||''}</div>
<div>Orden de Compra: ${orden.orden_compra||''}</div></div></div>
<div class="sec"><div class="sec-t">Información del Cliente</div><div class="sec-c">
<div class="compact-grid">
  <div class="campo"><div class="lbl">CLIENTE</div><div class="val">${orden.nombre_cliente||''}</div></div>
  <div class="campo"><div class="lbl">CONTACTO</div><div class="val">${orden.contacto||''}</div></div>
  <div class="campo"><div class="lbl">TELÉFONO</div><div class="val">${orden.telefono||''}</div></div>
  <div class="campo"><div class="lbl">EMAIL</div><div class="val">${orden.email||''}</div></div>
  <div class="campo"><div class="lbl">FECHA CREACIÓN</div><div class="val">${orden.fecha_creacion ? new Date(orden.fecha_creacion).toLocaleDateString('es-EC') : ''}</div></div>
  <div class="campo"><div class="lbl">FECHA ENTREGA</div><div class="val">${orden.fecha_entrega ? new Date(orden.fecha_entrega).toLocaleDateString('es-EC') : ''}</div></div>
</div>
</div></div>
<div class="sec sec-info"><div class="sec-t sec-info-t">Información del trabajo (Material, prensa, impresión y acabados)</div><div class="sec-c">
<div class="fila fila-trabajo">
  <div class="campo"><div class="lbl">Cantidad</div><div class="val">${renderOffsetField('trabajo', cantidadTexto || detalle.cantidad || orden.cantidad || '')}</div></div>
  <div class="campo"><div class="lbl">Concepto</div><div class="val">${renderOffsetField('trabajo', conceptoTexto)}</div></div>
  <div class="campo"><div class="lbl">Código Producto</div><div class="val">${renderOffsetField('trabajo', detalle.codigo_producto || orden.codigo_producto || '')}</div></div>
  <div class="campo"><div class="lbl">Tamaño Abierto</div><div class="val">${renderOffsetField('trabajo', detalle.tamano_abierto_1 || detalle.tamano || '')}</div></div>
  <div class="campo"><div class="lbl">Tamaño Cerrado</div><div class="val">${renderOffsetField('trabajo', detalle.tamano_cerrado_1 || detalle.tamano || '')}</div></div>
</div>
${renderMaterialCorte(detalle)}
${materialesAdicionalesHtml}
<div style="display:flex;gap:8px;align-items:flex-start;margin-bottom:6px">
  <div style="min-width:140px;max-width:180px"><div class="lbl lbl-offset-titulo">Prensa/Maquina</div><div class="val">${renderOffsetField('prensa', detalle.prensa_seleccionada || '')}</div></div>
  <div style="flex:1"><div class="lbl lbl-offset-titulo">Observaciones Generales</div><div class="val">${renderOffsetField('prensa', detalle.observaciones || '')}</div></div>
</div>
${notasObservacionesHtml}
<div class="grid2">
  <div class="campo"><div class="lbl lbl-offset-titulo">Instrucciones de Impresión</div><div class="val" style="font-size:11px">${renderOffsetField('impresion', detalle.instrucciones_impresion || '')}</div></div>
  <div class="campo"><div class="lbl lbl-offset-titulo">Instrucciones de Acabados y Terminados</div><div class="val" style="font-size:11px">${renderOffsetField('impresion', detalle.instrucciones_acabados || '')}</div></div>
  <div class="campo"><div class="lbl lbl-offset-titulo">Instrucciones de Empacado</div><div class="val" style="font-size:11px">${renderOffsetField('impresion', detalle.instrucciones_empacado || '')}</div></div>
  <div class="campo"><div class="lbl lbl-offset-titulo">Notas Adicionales</div><div class="val" style="font-size:11px">${renderOffsetField('impresion', detalle.impresion || '')}</div></div>
</div></div></div>
<div class="sec"><div class="sec-t">Responsables del Proceso</div><div class="sec-c">
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;text-align:center">
  <div><div class="lbl">VENDEDOR</div><div class="val">${detalle.vendedor || ''}</div></div>
  <div><div class="lbl">PREPRENSA</div><div class="val">${detalle.preprensa_responsable || detalle.preprensa || ''}</div></div>
  <div><div class="lbl">PRENSA</div><div class="val">${detalle.prensa_responsable || detalle.prensa || ''}</div></div>
  <div><div class="lbl">TERMINADOS</div><div class="val">${detalle.terminado_responsable || detalle.terminados || detalle.terminado || ''}</div></div>
  <div><div class="lbl">FACTURADO</div><div class="val">${detalle.facturado || ''}</div></div>
</div>
</div></div>
</body></html>`;
  }


  // ─── INFO TÉCNICA ESPECÍFICA POR PRODUCTO ────────────────────────────────

  /**
   * Genera los bloques HTML de Información Técnica específica por producto.
   * Solo renderiza los productos que tengan info_tecnica != null en la BD.
   */
  private buildInfoTecnicaEspecificaHtml(productos: any[], estilosGlobal?: Record<string, { color: string; bold: boolean; underline: boolean }>): string {
    const conInfo = productos.filter((p: any) => {
      if (!p.info_tecnica) return false;
      // info_tecnica puede llegar como objeto (pg parsea JSONB automáticamente)
      // o como string si por algún motivo no se parseó
      const it = typeof p.info_tecnica === 'string'
        ? (() => { try { return JSON.parse(p.info_tecnica); } catch { return null; } })()
        : p.info_tecnica;
      return it && typeof it === 'object';
    });

    if (!conInfo.length) return '';

    return conInfo.map((p: any) => {
      const it = typeof p.info_tecnica === 'string'
        ? JSON.parse(p.info_tecnica)
        : p.info_tecnica;

      const nombreProducto = it.nombreProducto || p.producto || `Producto ${p.orden || ''}`;
      const estilosProducto = this.parseEstilosInfoTecnica(it?.estilo_informacion_tecnica || {});
      const estiloPorCampo = (campo: string) => estilosProducto[campo] || estilosGlobal?.[campo] || { color: '#111827', bold: false, underline: false };

      const campo = (lbl: string, campoKey: string, val: any) =>
        `<div class="campo"><div class="lbl">${lbl}</div><div class="val">${this.renderValorInfoTecnica(val, estiloPorCampo(campoKey))}</div></div>`;

      return `
<div class="sec" style="border-left:3px solid #3b82f6">
  <div class="sec-t" style="background:#eff6ff">
    Información Técnica &mdash;
    <span style="color:#1d4ed8;font-weight:700">${nombreProducto}</span>
  </div>
  <div class="sec-c">
    <div class="grid3">
      ${campo('ADHERENCIA', 'adherencia',           it.adherencia          || '')}
      ${campo('MATERIAL', 'material',                 it.material            || '')}
      ${campo('PROVEEDOR MATERIAL', 'proveedorMaterial', it.proveedorMaterial   || '')}
      ${campo('ESPESOR (Micras)', 'espesor',          it.espesor             || '')}
      ${campo('LOTE MATERIAL', 'loteMaterial',        it.loteMaterial        || '')}
      ${campo('LOTE PRODUCCION', 'loteProduccion',    it.loteProduccion      || '')}
      ${campo('IMPRESIÓN', 'impresion',              it.impresion           || '')}
      ${campo('TIPO IMPRESIÓN', 'tipoImpresion',      it.tipoImpresion       || '')}
      ${campo('TROQUEL', 'troquel',                  it.troquel             || '')}
      ${campo('CÓDIGO TROQUEL', 'codigoTroquel',      it.codigoTroquel       || '')}
      ${campo('TERMINADO ETIQUETA', 'terminadoEtiqueta', it.terminadoEtiqueta   || '')}
      ${campo('TERMINADOS ESPECIALES', 'terminadosEspeciales', it.terminadosEspeciales|| '')}
      ${campo('CANTIDAD POR ROLLO', 'cantidadPorRollo', it.cantidadPorRollo    || '')}
    </div>
    ${(it.mostrarObservaciones !== false && it.mostrarObservaciones !== 'false' && it.mostrarObservaciones !== 0 && it.mostrarObservaciones !== '0') ? `<div class="fila" style="margin-top:8px">
      ${campo('OBSERVACIONES', 'observaciones', it.observaciones || '')}
    </div>` : ''}
  </div>
</div>`;
    }).join('');
  }

  // ─── HTML DIGITAL ────────────────────────────────────────────────────────

  private buildHtmlDigital(orden: any, detalle: any, logo: string, salida: string): string {
    const traza = this.parseTrazabilidad(detalle?.trazabilidad_proceso);
    const lib = traza.liberacion_producto || {};
    const estilosInfoTecnica = this.parseEstilosInfoTecnica(detalle?.estilo_informacion_tecnica);
    const renderValorInfoTecnica = (campo: string, valor: any) => this.renderValorInfoTecnica(valor, estilosInfoTecnica[campo] || { color: '#111827', bold: false, underline: false });
    let productos: any[] = [];
    try {
      productos = Array.isArray(detalle.productos_digital) ? detalle.productos_digital
        : (typeof detalle.productos_digital === 'string' ? JSON.parse(detalle.productos_digital) : []);
    } catch { productos = []; }

    const mostrarTotalCantidad = traza.mostrar_total_cantidades === true || traza.mostrar_total_cantidades === 'true';
    const mostrarTotal = traza.mostrar_total_metros === true || traza.mostrar_total_metros === 'true';
    const totalCantidad = productos.reduce((acc: number, p: any) => {
      const v = parseFloat(String(p?.cantidad || '').replace(',','.').trim());
      return acc + (isFinite(v) ? v : 0);
    }, 0);
    const totalMetros = productos.reduce((acc: number, p: any) => {
      const v = parseFloat(String(p?.metros_impresos||'').replace(',','.').trim());
      return acc + (isFinite(v) ? v : 0);
    }, 0);
    const totalCantidadDisplay = Number.isInteger(totalCantidad) ? String(totalCantidad) : totalCantidad.toFixed(2);
    const totalDisplay = Number.isInteger(totalMetros) ? String(totalMetros) : totalMetros.toFixed(2);

    const filasProductos = productos.map((p: any, i: number) =>
      `<tr><td class="tc">${i+1}</td><td class="tc">${p.cantidad||''}</td><td class="tc">${p.cod_mg||''}</td>
       <td class="tc">${p.cod_cliente||''}</td><td class="tc">${p.producto||''}</td>
       <td class="tc">${p.gap_horizontal||''}</td><td class="tc">${p.medida_ancho||''}</td>
       <td class="tc">${p.gap_vertical||''}</td><td class="tc">${p.medida_alto||''}</td>
       <td class="tc">${p.cavidad||''}</td><td class="tc">${p.metros_impresos||''}</td>
       <td class="tc" style="font-weight:bold">${p.numero_salida||''}</td></tr>`
    ).join('');

    const filas = this.buildTrazabilidadRows(detalle, [
      { key:'preprensa',               titulo:'PRE-PRENSA',              responsable: detalle.preprensa_responsable||detalle.preprensa,             cantidadFinal: detalle.preprensa_cantidad_final },
      { key:'impresion',               titulo:'IMPRESION',               responsable: detalle.impresion_responsable||detalle.prensa,                cantidadFinal: detalle.prensa_cantidad_final },
      { key:'laminado',                titulo:'LAMINADO',                responsable: detalle.laminado_responsable||detalle.laminado_barnizado,     cantidadFinal: detalle.laminado_barnizado_cantidad_final },
      { key:'barnizado',               titulo:'BARNIZADO',               responsable: detalle.barnizado_responsable,                                cantidadFinal: '' },
      { key:'troquelado_flexible',     titulo:'TROQUELADO FLEXIBLE',     responsable: detalle.troquelado_flexible_responsable||detalle.troquelado, cantidadFinal: detalle.troquelado_cantidad_final },
      { key:'troquelado_plano',        titulo:'TROQUELADO PLANO',        responsable: detalle.troquelado_plano_responsable,                        cantidadFinal: '' },
      { key:'rebobinado',              titulo:'REBOBINADO',              responsable: detalle.rebobinado_responsable,                               cantidadFinal: '' },
      { key:'refilado_termoencogible', titulo:'REFILADO TERMOENCOGIBLE', responsable: detalle.refilado_termoencogible_responsable,                 cantidadFinal: '' },
      { key:'sellado_termoencogible',  titulo:'SELLADO TERMOENCOGIBLE',  responsable: detalle.sellado_termoencogible_responsable,                  cantidadFinal: '' },
      { key:'corte_termoencogible',    titulo:'CORTE TERMOENCOGIBLE',    responsable: detalle.corte_termoencogible_responsable,                    cantidadFinal: '' },
      { key:'terminado',               titulo:'TERMINADO',               responsable: detalle.terminado_responsable||detalle.terminados,           cantidadFinal: detalle.terminados_cantidad_final },
    ]);

    const mostrarLib = Array.isArray(traza.procesos_seleccionados) && traza.procesos_seleccionados.includes('liberacion_producto');

    const css = `*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;padding:20px;font-size:11px;color:#333}
.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:15px}
.hdr img{height:45px}.hdr-r{text-align:right;font-size:10px}.hdr-n{font-size:18px;font-weight:bold}
.tit{text-align:center;font-size:16px;font-weight:bold;margin-bottom:12px}
.sec{margin-bottom:12px;border:1px solid #ddd;page-break-inside:avoid;break-inside:avoid}.sec-t{background:#f0f0f0;padding:6px 10px;font-weight:bold;font-size:11px;border-bottom:1px solid #ddd}
.sec-c{padding:10px}.fila{display:flex;gap:10px;margin-bottom:6px}.campo{flex:1}
.lbl{font-size:9px;color:#666;margin-bottom:3px;font-weight:bold}.val{border:1px solid #ddd;padding:5px 8px;font-size:10px;background:white;min-height:28px}
.tp-tbl{width:100%;border-collapse:collapse;margin-top:8px}.th{background:#f5f5f5;font-size:9px;font-weight:bold;text-align:center}
.tc{border:1px solid #ddd;padding:4px 6px;font-size:9px;text-align:center}.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.trz{width:100%;border-collapse:collapse;margin-top:8px}
.tp{font-weight:bold;white-space:nowrap}.to{min-width:160px}.tf{min-width:60px;height:30px}`;

    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${css}</style></head><body>
<div class="hdr"><div>${logo ? `<img src="${logo}">` : '<strong>MUNDOGRAFIC</strong>'}</div>
<div class="hdr-r"><div class="hdr-n">Orden de Trabajo DIGITAL</div>
<div>Orden Nº: <strong>${orden.numero_orden||''}</strong></div>
<div>Orden de Compra: ${orden.orden_compra||''}</div><div>Cotización Nº: ${orden.numero_cotizacion||''}</div></div></div>
<div class="tit">ORDEN DE TRABAJO - DIGITAL</div>
<div class="sec"><div class="sec-t">Información del Cliente</div><div class="sec-c">
<div style="display:flex;gap:10px;align-items:stretch">
  <div style="flex:2;display:flex;flex-direction:column;gap:5px">
    <div class="campo"><div class="lbl">CLIENTE</div><div class="val" style="min-height:22px">${orden.nombre_cliente||''}</div></div>
    <div class="campo"><div class="lbl">CONTACTO</div><div class="val" style="min-height:22px">${orden.contacto||''}</div></div>
  </div>
  <div style="flex:1.4;display:grid;grid-template-columns:1fr 1fr;gap:5px;align-content:start">
    <div class="campo"><div class="lbl">TELÉFONO</div><div class="val" style="min-height:22px">${orden.telefono||''}</div></div>
    <div class="campo"><div class="lbl">EMAIL</div><div class="val" style="min-height:22px;font-size:8px">${orden.email||''}</div></div>
    <div class="campo"><div class="lbl">FECHA CREACIÓN</div><div class="val" style="min-height:22px">${orden.fecha_creacion ? new Date(orden.fecha_creacion).toLocaleDateString('es-EC') : ''}</div></div>
    <div class="campo"><div class="lbl">FECHA ENTREGA</div><div class="val" style="min-height:22px">${orden.fecha_entrega ? new Date(orden.fecha_entrega).toLocaleDateString('es-EC') : ''}</div></div>
  </div>
</div>
</div></div>
<div class="sec"><div class="sec-t">Productos ${salida ? `<img src="${salida}" style="height:30px;float:right">` : ''}</div><div class="sec-c">
<table class="tp-tbl"><thead><tr class="th">
<th class="tc">#</th><th class="tc">Cantidad</th><th class="tc">Cod MG</th><th class="tc">Cod Cliente</th>
<th class="tc">Producto</th><th class="tc">Gap H</th><th class="tc">Ancho</th><th class="tc">Gap V</th>
<th class="tc">Alto</th><th class="tc">Cabida</th><th class="tc">Metros Imp.</th><th class="tc">Nº Salida</th>
</tr></thead><tbody>${filasProductos||'<tr><td colspan="12" class="tc">Sin productos</td></tr>'}</tbody>
<tfoot><tr>
<td class="tc" style="font-weight:bold"></td><td class="tc" style="font-weight:bold">${mostrarTotalCantidad ? `Total: ${totalCantidadDisplay}` : ''}</td>
<td class="tc"></td><td class="tc"></td><td class="tc"></td><td class="tc"></td><td class="tc"></td><td class="tc"></td><td class="tc"></td><td class="tc"></td>
<td class="tc" style="font-weight:bold">${mostrarTotal ? `Total: ${totalDisplay}` : ''}</td><td class="tc"></td>
</tr></tfoot>
</table></div></div>
<div class="sec"><div class="sec-t">Información Técnica</div><div class="sec-c"><div class="grid3">
<div class="campo"><div class="lbl">ADHERENCIA</div><div class="val">${renderValorInfoTecnica('adherencia', detalle.adherencia)}</div></div>
<div class="campo"><div class="lbl">MATERIAL</div><div class="val">${renderValorInfoTecnica('material', detalle.material)}</div></div>
<div class="campo"><div class="lbl">PROVEEDOR MATERIAL</div><div class="val">${renderValorInfoTecnica('proveedorMaterial', detalle.proveedor_material)}</div></div>
<div class="campo"><div class="lbl">ESPESOR (Micras)</div><div class="val">${renderValorInfoTecnica('espesor', detalle.espesor)}</div></div>
<div class="campo"><div class="lbl">LOTE MATERIAL</div><div class="val">${renderValorInfoTecnica('loteMaterial', detalle.lote_material)}</div></div>
<div class="campo"><div class="lbl">LOTE PRODUCCIÓN</div><div class="val">${renderValorInfoTecnica('loteProduccion', detalle.lote_produccion)}</div></div>
<div class="campo"><div class="lbl">IMPRESIÓN</div><div class="val">${renderValorInfoTecnica('impresion', detalle.impresion)}</div></div>
<div class="campo"><div class="lbl">TIPO IMPRESIÓN</div><div class="val">${renderValorInfoTecnica('tipoImpresion', detalle.tipo_impresion)}</div></div>
<div class="campo"><div class="lbl">TROQUEL</div><div class="val">${renderValorInfoTecnica('troquel', detalle.troquel)}</div></div>
<div class="campo"><div class="lbl">CÓDIGO TROQUEL</div><div class="val">${renderValorInfoTecnica('codigoTroquel', detalle.codigo_troquel)}</div></div>
<div class="campo"><div class="lbl">TERMINADO ETIQUETA</div><div class="val">${renderValorInfoTecnica('terminadoEtiqueta', detalle.terminado_etiqueta)}</div></div>
<div class="campo"><div class="lbl">TERMINADOS ESPECIALES</div><div class="val">${renderValorInfoTecnica('terminadosEspeciales', detalle.terminados_especiales)}</div></div>
</div>${traza.mostrar_observaciones_info_tecnica !== false ? `<div class="fila" style="margin-top:10px">
<div class="campo"><div class="lbl">OBSERVACIONES</div><div class="val">${renderValorInfoTecnica('observaciones', detalle.observaciones || orden.notas_observaciones)}</div></div>
</div>` : ''}</div></div>
${this.buildInfoTecnicaEspecificaHtml(productos, estilosInfoTecnica)}
<div class="sec"><div class="sec-t">Responsables del Proceso</div><div class="sec-c">
<div class="fila" style="margin-bottom:6px">
<div class="campo"><div class="lbl">VENDEDOR</div><div class="val">${detalle.vendedor||''}</div></div>
<div class="campo"><div class="lbl">FACTURADO</div><div class="val">${detalle.facturado||''}</div></div>
</div>
<table class="trz"><thead><tr>
<th class="tc th">Proceso</th><th class="tc th">Responsable</th><th class="tc th">F. Inicio</th><th class="tc th">H. Inicio</th>
<th class="tc th">F. Fin</th><th class="tc th">H. Fin</th><th class="tc th">Cantidad</th><th class="tc th">Observaciones</th><th class="tc th">Firma</th>
</tr></thead><tbody>${filas}</tbody></table></div></div>
${mostrarLib ? `<div class="sec"><div class="sec-t">Liberación Producto</div><div class="sec-c">
<table class="trz"><thead><tr>
<th class="tc th">Responsable</th><th class="tc th">Fecha</th><th class="tc th">Hora</th>
<th class="tc th">Cantidad</th><th class="tc th">Observaciones</th><th class="tc th">Firma</th>
</tr></thead><tbody><tr>
<td class="tc">${detalle.liberacion_producto||''}</td>
<td class="tc">${lib.fecha_inicio||''}</td><td class="tc">${lib.hora_inicio||''}</td>
<td class="tc">${lib.cantidad||detalle.liberacion_producto_cantidad_final||''}</td>
<td class="tc to">${lib.observaciones||''}</td><td class="tc tf"></td>
</tr></tbody></table></div></div>` : ''}
</body></html>`;
  }
}
