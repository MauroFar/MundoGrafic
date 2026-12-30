import { Router } from "express";
import type { Database } from "../../db/database";
import type { IdentityAccessApi } from "../identidad-acceso";
import type { CotizacionesOrdenesApi } from "../comercial/cotizaciones";
import { createCostosDigitalesModule } from "./costos-digitales";
import { createCostosOffsetModule } from "./costos-offset";
import { createCertificadosModule } from "./certificados";
import { createInstruccionesOffsetModule } from "./instrucciones-offset";
import { createPedidosModule } from "./pedidos";
import { createPrensasModule } from "./prensas";
import { createRegistrosOperarioModule } from "./registros-operario";
import { createReportesTrabajoModule } from "./reportes-trabajo";
import { createOrdenesTrabajoModule } from "./ordenes-trabajo/createOrdenesTrabajoModule";

export interface ProduccionModule {
  routes: Router;
}

export const createProduccionModule = (
  database: Database,
  cotizaciones: CotizacionesOrdenesApi,
  access: IdentityAccessApi,
): ProduccionModule => {
  const router = Router();

  const pedidos = createPedidosModule(database, access);
  const certificados = createCertificadosModule(database, access);
  const reportes = createReportesTrabajoModule(database, access);
  const registrosOperario = createRegistrosOperarioModule(database, access);
  const prensas = createPrensasModule(database, access);
  const instruccionesOffset = createInstruccionesOffsetModule(database, access);
  const costosDigitales = createCostosDigitalesModule(database, access);
  const costosOffset = createCostosOffsetModule(database, access);

  router.use("/ordenTrabajo", createOrdenesTrabajoModule(database, cotizaciones, access).routes);
  router.use("/lista-pedidos", pedidos.routes);
  router.use("/certificados", certificados.routes);
  router.use("/reportesTrabajo", reportes.routes);
  router.use("/registros-operario", registrosOperario.routes);
  router.use("/prensas", prensas.routes);
  router.use("/instrucciones-offset", instruccionesOffset.routes);
  router.use("/digital-costos", costosDigitales.routes);
  router.use("/offset-costos", costosOffset.routes);

  return { routes: router };
};
