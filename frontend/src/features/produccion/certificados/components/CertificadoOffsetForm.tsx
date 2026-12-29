import React from "react";

export type OffsetCertificateData = {
  especificaciones: Array<{
    variable: string;
    minimo: string;
    estandar: string;
    maximo: string;
    promedio: string;
  }>;
  defectos: Array<{
    defecto: string;
    cumple: boolean;
    no_cumple: boolean;
    criticas: string;
    mayores: string;
    menores: string;
  }>;
  determinacion: "aprobado" | "condicionado" | "rechazado" | "";
  responsable_despacho: string;
};

const DEFECTOS_OFFSET = [
  "VARIACIÓN DE COLOR ESTÁNDAR",
  "MANCHAS EN IMPRESIÓN",
  "REPISADO",
  "ERROR Y/O MOVIMIENTO DE REGISTRO",
  "TROQUELADO Y GRAFADO DEFECTUOSO",
  "RESIDUOS DE CARTULINA EN PROCESO DE TROQUELADO",
  "PROBLEMAS EN ARMADO DE CAJA",
  "SOBRECARGA DE GOMA/PEGA",
  "CAJAS CON RUPTURAS O HUNDIDOS",
  "CAJAS DESCUADRADAS",
  "CAJAS SIN BARNIZ",
  "AUSENCIA DE CONTAMINANTES FÍSICOS",
  "AUSENCIA DE CONTAMINANTES BIOLÓGICOS",
  "AUSENCIA DE CONTAMINANTES QUÍMICOS",
];
const VALORES_INICIALES_DEFECTOS: Record<
  string,
  Partial<Pick<OffsetCertificateData["defectos"][number], "criticas" | "mayores" | "menores">>
> = {
  "VARIACIÓN DE COLOR ESTÁNDAR": { criticas: "+-5", mayores: "+-100" },
  "MANCHAS EN IMPRESIÓN": { criticas: "+-5", mayores: "+-100" },
   "REPISADO": { menores: "+-5" },
  "TROQUELADO Y GRAFADO DEFECTUOSO": { menores: "+-5" },
  "SOBRECARGA DE GOMA/PEGA" : { menores: "+-5" },
  "CAJAS CON RUPTURAS O HUNDIDOS" : { menores: "+-5" }
};



export const crearDatosOffsetIniciales = (): OffsetCertificateData => ({
  especificaciones: [
    { variable: "GRAMAJE DEL MATERIAL", minimo: "", estandar: "", maximo: "", promedio: "" },
    { variable: "CALIBRE", minimo: "", estandar: "", maximo: "", promedio: "" },
    { variable: "CARGA DE COLOR", minimo: "-5", estandar: "0", maximo: "5", promedio: "" },
  ],
  defectos: DEFECTOS_OFFSET.map((defecto) => ({
    defecto,
    cumple: true,
    no_cumple: false,
    criticas: "",
    mayores: "",
    menores: "",
      ...VALORES_INICIALES_DEFECTOS[defecto],
  })),
  determinacion: "",
  responsable_despacho: "",
});

type Props = {
  form: Record<string, any>;
  datos: OffsetCertificateData;
  onChange: (field: string, value: string) => void;
  onDatosChange: (datos: OffsetCertificateData) => void;
  pdfMode: boolean;
  pdfRef: React.RefObject<HTMLDivElement | null>;
};

const CertificadoOffsetForm: React.FC<Props> = ({ form, datos, onChange, onDatosChange, pdfMode, pdfRef }) => {
  const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
  const actualizarEspecificacion = (index: number, field: string, value: string) => {
    const especificaciones = datos.especificaciones.map((row, rowIndex) =>
      rowIndex === index ? { ...row, [field]: value } : row,
    );
    onDatosChange({ ...datos, especificaciones });
  };

  const actualizarDefectoCheck = (index: number, field: "cumple" | "no_cumple", value: boolean) => {
    const defectos = datos.defectos.map((row, rowIndex) =>
      rowIndex === index ? { ...row, [field]: value } : row,
    );
    onDatosChange({ ...datos, defectos });
  };

  const actualizarDefectoValor = (
    index: number,
    field: "criticas" | "mayores" | "menores",
    value: string,
  ) => {
    const defectos = datos.defectos.map((row, rowIndex) =>
      rowIndex === index ? { ...row, [field]: value } : row,
    );
    onDatosChange({ ...datos, defectos });
  };

  const calcularTotalDefectos = (field: "criticas" | "mayores" | "menores") => {
    const valores = datos.defectos.map((row) => row[field]);
    const total = valores.reduce((sum, value) => {
      const normalized = value.trim().replace(/^(?:\+-|±)\s*/, "").replace(",", ".");
      const parsed = Number(normalized);
      return sum + (Number.isFinite(parsed) ? Math.abs(parsed) : 0);
    }, 0);

    return valores.some((value) => value.trim() !== "") ? `+-${Number(total.toFixed(2))}` : "";
  };
  const totalCriticas = calcularTotalDefectos("criticas");
  const totalMayores = calcularTotalDefectos("mayores");
  const totalMenores = calcularTotalDefectos("menores");

  const fieldClass = "w-full min-w-0 bg-transparent px-2 py-1 text-sm outline-none focus:bg-blue-50";
  const formatDate = (value: string) => {
    if (!value) return "";
    const [year, month, day] = value.split("-");
    return year && month && day ? `${day}/${month}/${year}` : value;
  };
  const field = (label: string, key: string, type = "text") => (
    <label className="flex min-w-0 flex-col border-b border-r border-gray-500 last:border-r-0">
      <span className="bg-gray-50 px-2 py-1 text-[10px] font-bold uppercase text-gray-700">{label}</span>
      {pdfMode ? (
        <span className="min-h-7 px-2 py-1 text-sm">{type === "date" ? formatDate(form[key] || "") : form[key] || ""}</span>
      ) : (
        <input className={fieldClass} type={type} value={form[key] || ""} onChange={(event) => onChange(key, event.target.value)} />
      )}
    </label>
  );
  const editableValue = (label: string, key: string, type = "text", inputClass = "w-full min-w-0 bg-transparent px-2 py-1 outline-none focus:bg-blue-50") => (
    pdfMode ? (
      <span>{type === "date" ? formatDate(form[key] || "") : form[key] || ""}</span>
    ) : (
      <input
        aria-label={label}
        className={inputClass}
        type={type}
        value={type === "date" ? String(form[key] || "").slice(0, 10) : form[key] || ""}
        onChange={(event) => onChange(key, event.target.value)}
      />
    )
  );

  return (
    <div
      id="offset-certificate-export"
      ref={pdfRef}
      className={`mx-auto text-gray-900 ${pdfMode ? "w-[190mm] max-w-none space-y-1 bg-white text-[10px]" : "max-w-5xl space-y-3"}`}
      style={pdfMode ? { width: "190mm", padding: "2mm" } : undefined}
    >
      <div className="offset-header overflow-hidden border border-gray-500 bg-white">
        <div className="grid grid-cols-[150px_1fr_170px]">
          <div className="row-span-3 flex items-center justify-center gap-1 border-r border-gray-500 p-2">
            <img crossOrigin="anonymous" src={`${apiUrl}/images/icons/logo_jcp.png`} alt="Corporación MundoGrafic y Juan Carlos Panchi" className="w-full max-h-12 object-contain" />
          </div>
          <div className="border-b border-gray-500 px-2 py-1 text-center text-[10px] font-bold uppercase">
            CORPORACION MUNDOGRAFIC Y JUAN CARLOS PANCHI
          </div>
          <div className="grid grid-cols-[55px_1fr] border-b border-gray-500 text-[10px]">
            <span className="border-r border-gray-500 px-2 py-1">Código</span><strong className="px-2 py-1">MDG-GSD-05</strong>
          </div>
          <div className="border-b border-gray-500 px-2 py-1 text-center text-[10px] font-bold uppercase">
            SISTEMA DE GESTION DE LA INOCUIDAD ALIMENTARIA
          </div>
          <div className="grid grid-cols-[55px_1fr] border-b border-gray-500 text-[10px]">
            <span className="border-r border-gray-500 px-2 py-1">Versión</span><strong className="px-2 py-1">1</strong>
          </div>
          <div className="px-2 py-1 text-center text-[10px] font-bold uppercase">CERTIFICADO DE CALIDAD</div>
          <div className="grid grid-cols-[55px_1fr] text-[10px]">
            <span className="border-r border-gray-500 px-2 py-1">Pág.</span><strong className="px-2 py-1">1</strong>
          </div>
        </div>
      </div>

   <section className="offset-product overflow-hidden border border-black bg-white text-[10px] text-black">
  <table className="w-full table-fixed border-collapse">
    <tbody>
      <tr>
        <td className="w-[20%] border-r border-b border-black px-2 py-1 text-center font-bold uppercase">
          Producto
        </td>
        <td colSpan={3} className="border-b border-black px-2 py-1">
          <div className="grid grid-cols-[2fr_1fr_1fr] divide-x divide-black">
            <div className="min-w-0 break-words px-2">{editableValue("Producto", "referencia")}</div>
            <div className="min-w-0 break-words px-2">
              <div className="font-bold uppercase">Orden de trabajo</div>
              <div>{editableValue("Orden de trabajo", "numero_orden")}</div>
            </div>
            <div className="min-w-0 break-words px-2">
              <div className="font-bold uppercase">Orden de compra</div>
              <div>{editableValue("Orden de compra", "orden_compra")}</div>
            </div>
          </div>
        </td>
      </tr>

      {/* Fila 2: Código + Título de Lote del producto */}
      <tr>
        <td className="border-r border-b border-black px-2 py-1 text-center font-bold uppercase">
          Código
        </td>
        <td className="border-r border-b border-black px-2 py-1">
          {editableValue("Código", "codigo")}
        </td>
        <td
          colSpan={2}
          className="w-[25%] border-b border-black px-2 py-1 text-center font-bold uppercase"
        >
          Lote de producción
        </td>
      </tr>

      {/* Fila 3: Fecha de elaboración + Valor de Lote (ocupa 2 filas: elaboración y caducidad) */}
      <tr>
        <td className="border-r border-b border-black px-2 py-1 text-center font-bold uppercase">
          Fecha de elaboración
        </td>
        <td className="border-r border-b border-black px-2 py-1 ">
          {editableValue("Fecha de elaboración", "fecha_elaboracion", "date")}
        </td>
        <td
          colSpan={2}
          rowSpan={2}
          className="border-b border-black px-2 py-1 text-center align-middle text-[20px] font-semibold no-underline"
        >
          {editableValue("Lote de producción", "lote", "text", "w-full min-w-0 bg-transparent text-center text-[20px] font-semibold outline-none focus:bg-blue-50")}
        </td>
      </tr>

      {/* Fila 4: Fecha de caducidad */}
      <tr>
        <td className="border-r border-b border-black px-2 py-1 text-center font-bold uppercase">
          Fecha de caducidad
        </td>
        <td className="border-r border-b border-black px-2 py-1">
          {editableValue("Fecha de caducidad", "fecha_caducidad", "date")}
        </td>
      </tr>

      {/* Fila 5: Cantidad solicitada + Cantidad enviada al frente */}
      <tr>
        <td className="border-r border-black px-2 py-1 text-center font-bold uppercase">
          Cantidad solicitada
        </td>
        <td className="border-r border-black px-2 py-1">
          {editableValue("Cantidad solicitada", "cantidad")}
        </td>
        <td className="border-r border-black px-2 py-1 text-center font-bold uppercase">
          Cantidad enviada
        </td>
        <td className="px-2 py-1">
          {pdfMode ? (
            form.cantidad_despachada || ""
          ) : (
            <input
              aria-label="Cantidad enviada"
              className="w-full min-w-0 bg-transparent px-1 py-0.5 text-center outline-none focus:bg-blue-50"
              type="text"
              value={form.cantidad_despachada || ""}
              onChange={(event) => onChange("cantidad_despachada", event.target.value)}
            />
          )}
        </td>
      </tr>
    </tbody>
  </table>
</section>

      <section className="offset-specs overflow-x-auto bg-white text-[10px]" >
        <table className="w-full border-collapse border-l border-t border-black">
          <thead>
            <tr><th colSpan={5} className="border-r border-b border-black py-1 italic">ESPECIFICACIONES DE MATERIAL Y PROCESO</th></tr>
            <tr>
              <th rowSpan={2} className="border-r border-b border-black p-1">VARIABLE</th>
              <th colSpan={3} className="border-r border-b border-black p-1">ESPECIFICACIONES</th>
              <th rowSpan={2} className="border-r border-b border-black p-1">PROMEDIO</th>
            </tr>
            <tr>{["MÍNIMO", "ESTÁNDAR", "MÁXIMO"].map((item) => <th key={item} className="border-r border-b border-black p-1">{item}</th>)}</tr>
          </thead>
          <tbody>
            {datos.especificaciones.map((row, index) => (
              <tr key={row.variable}>
                <th className="border-r border-b border-black p-1 text-left font-normal">{row.variable}</th>
                {(["minimo", "estandar", "maximo", "promedio"] as const).map((fieldName) => (
                  <td key={fieldName} className="border-r border-b border-black p-0">
                    {pdfMode ? (
                      <span className="block min-h-7 px-1 py-1 text-center">{row[fieldName]}</span>
                    ) : (
                      <input aria-label={`${row.variable} ${fieldName}`} className={`${fieldClass} text-center`} value={row[fieldName]} onChange={(event) => actualizarEspecificacion(index, fieldName, event.target.value)} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="offset-defects overflow-x-auto bg-white text-[10px]" >
        <table className="w-full border-collapse border-l border-t border-black px-0 py-0">
          <thead>
            <tr>
              <th colSpan={6} className="border-r border-b border-black py-1 text-center align-middle font-bold italic">
                ANÁLISIS TÉCNICO
              </th>
            </tr>
            <tr>
              <th rowSpan={2} className="w-[48%] border-r border-b border-black py-1 align-middle">POSIBLES DEFECTOS A ENCONTRAR</th>
              <th colSpan={2} className="border-r border-b border-black py-1 align-middle">PARÁMETRO</th>
              <th colSpan={3} className="border-r border-b border-black py-1 align-middle">DEFECTOS DETECTADOS</th>
            </tr>
            <tr>
              {["CUMPLE", "NO CUMPLE", "CRÍTICAS", "MAYORES", "MENORES"].map((item) => (
                <th key={item} className="border-r border-b border-black py-1 align-middle">{item}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {datos.defectos.map((row, index) => (
              <tr key={row.defecto}>
                <td className="border-r border-b border-black px-0 py-0 align-middle">{row.defecto}</td>
                {(["cumple", "no_cumple", "criticas", "mayores", "menores"] as const).map((fieldName) => (
                  <td key={fieldName} className="border-r border-b border-black px-1 py-1 text-center align-middle">
                    {fieldName === "cumple" || fieldName === "no_cumple" ? (
                      pdfMode ? (
                        row[fieldName] ? "X" : ""
                      ) : (
                        <input
                          type="checkbox"
                          aria-label={`${row.defecto} ${fieldName}`}
                          className="align-middle"
                          checked={row[fieldName]}
                          onChange={(event) => actualizarDefectoCheck(index, fieldName, event.target.checked)}
                        />
                      )
                    ) : pdfMode ? (
                      row[fieldName] || "—"
                    ) : (
                      <input
                        type="text"
                        aria-label={`${row.defecto} ${fieldName}`}
                        className="w-full min-w-0 bg-transparent px-0 py-0 text-center leading-tight outline-none focus:bg-blue-50"
                        value={row[fieldName]}
                        onChange={(event) => actualizarDefectoValor(index, fieldName, event.target.value)}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td colSpan={3} className="border-r border-b border-black px-0 py-0 text-right align-middle font-bold">TOTAL</td>
              <td className="border-r border-b border-black py-1 text-center align-middle font-bold">{totalCriticas}</td>
              <td className="border-r border-b border-black py-1 text-center align-middle font-bold">{totalMayores}</td>
              <td className="border-r border-b border-black py-1 text-center align-middle font-bold">{totalMenores}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="offset-decision overflow-hidden border border-black bg-white text-[10px]">
        <h2 className="border-b border-black py-1 text-center text-[11px] font-bold uppercase italic">Determinación técnica</h2>
        <div className="grid grid-cols-3">
          {([
            ["aprobado", "APROBADO"],
            ["condicionado", "APROBADO CON CONDICIÓN"],
            ["rechazado", "RECHAZADO"],
          ] as const).map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center justify-center gap-2 border-r last:border-r-0 border-black p-2 text-xs">
              {pdfMode ?  (
                <span>{datos.determinacion === value ? "[X]" : "[ ]"} {label}</span>
              ) : (
                <>
                  <input type="radio" name="determinacion-offset" checked={datos.determinacion === value} onChange={() => onDatosChange({ ...datos, determinacion: value })} />
                  {label}
                </>
              )}
            </label>
          ))}
        </div>
      </section>

     <section className="offset-responsibility overflow-hidden border border-black bg-white">
  <h2 className="border-b border-black py-1 text-center text-[11px] font-bold uppercase italic">
    Responsabilidad
  </h2>
  <div className="grid grid-cols-2 text-xs">
    <div className="p-1">
      <strong>Emitido por:</strong><br />
      Corporación Mundografic y Juan Carlos Panchi
      <p className="mt-2">
        <strong>Firma de responsable de despacho</strong>
      </p>
      <div className="mt-1 h-7 border-b border-black" />
    </div>
    <div className="m-2 flex items-center border border-black p-1 text-center italic">
      * El presente instrumento complementa el programa de controles preventivos y de aseguramiento de la calidad de CORPORACION MUNDOGRAFIC Y JUAN CARLOS PANCHI
    </div>
  </div>
</section>
      <p className="text-center text-[11px] font-bold italic">*Prohibida la reproducción parcial o total del documento. Sin autorización de quien lo emite*</p>
    </div>
  );
};

export default CertificadoOffsetForm;
