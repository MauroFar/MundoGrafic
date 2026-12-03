import type { Database } from "../db/database";
import type { IdentityAccessModule } from "../modules/identidad-acceso";
import { createEmpresasEmisorasModule } from "../modules/organizacion/empresas-emisoras";
import express from "express";

// ── Módulos producción (arquitectura limpia propia) ───────────────────────────
import { createClienteRoutes }             from "../presentation/routes/clientes/clienteRoutes";
import { createCotizacionesModuleRoutes }  from "../modules/produccion/cotizaciones/presentation/routes/cotizacionesModuleRoutes";
import { createOrdenesTrabajoModuleRoutes } from "../modules/produccion/ordenes-trabajo/presentation/routes/ordenTrabajoModuleRoutes";

// ── Módulos globales de arquitectura limpia ───────────────────────────────────
import { createAreaRoutes }                from "../presentation/routes/areas/areaRoutes";
import { createFirmasRoutes }              from "../presentation/routes/firmas/firmasRoutes";

// ── Módulos migrados a arquitectura limpia ────────────────────────────────────
import { createPrensaRoutes }             from "../presentation/routes/prensas/prensaRoutes";
import { createInstruccionOffsetRoutes }  from "../presentation/routes/instruccionesOffset/instruccionOffsetRoutes";
import { createReporteTrabajoRoutes }     from "../presentation/routes/reportesTrabajo/reporteTrabajoRoutes";
import { createRegistroOperarioRoutes }   from "../presentation/routes/registrosOperario/registroOperarioRoutes";
import { createListaPedidoRoutes }        from "../presentation/routes/listaPedidos/listaPedidoRoutes";
import { createChatRoutes }               from "../presentation/routes/chat/chatRoutes";
import { createDigitalCostosRoutes }      from "../presentation/routes/digitalCostos/digitalCostosRoutes";

// ── Utilidades (infraestructura / sin dominio) ────────────────────────────────
import { createCertificadoRoutes }        from "../presentation/routes/certificados/certificadoRoutes";
import uploadRoutes                        from "./upload-simple";

export default (client: Database, identityAccess: IdentityAccessModule) => {
  const router = express.Router();
  const empresasEmisoras = createEmpresasEmisorasModule(client);

  console.log("🔧 [API Routes] Registrando rutas...");

  // ── Autenticación y gestión de acceso ──────────────────────────────────────
  router.use(identityAccess.apiRoutes);
  router.use("/areas",    createAreaRoutes(client));
  router.use("/firmas",   createFirmasRoutes(client));

  // ── Catálogos / referencia ──────────────────────────────────────────────────
  router.use("/empresas-emisoras", empresasEmisoras.routes);
  router.use("/rucs", empresasEmisoras.routes);
  router.use("/prensas", createPrensaRoutes(client));
  router.use("/instrucciones-offset", createInstruccionOffsetRoutes(client));

  // ── Clientes ────────────────────────────────────────────────────────────────
  router.use("/clientes", createClienteRoutes(client));

  // ── Producción ───────────────────────────────────────────────────────────────
  router.use("/",             createCotizacionesModuleRoutes(client));   // /api/cotizaciones*
  router.use("/ordenTrabajo", createOrdenesTrabajoModuleRoutes(client)); // /api/ordenTrabajo*

  // ── Reportes y operarios ────────────────────────────────────────────────────
  router.use("/reportesTrabajo",    createReporteTrabajoRoutes(client));
  router.use("/registros-operario", createRegistroOperarioRoutes(client));

  // ── Lista de pedidos ─────────────────────────────────────────────────────────
  router.use("/lista-pedidos", createListaPedidoRoutes(client));

  // ── Parámetros de costos Digital ─────────────────────────────────────────────
  router.use("/digital-costos", createDigitalCostosRoutes(client));

  // ── Chat ─────────────────────────────────────────────────────────────────────
  router.use("/chat", createChatRoutes(client));

  // ── Utilidades (sin dominio) ─────────────────────────────────────────────────
  router.use("/upload",       uploadRoutes);           // multer — sin client
  router.use("/certificados", createCertificadoRoutes(client));

  // ── Test ─────────────────────────────────────────────────────────────────────
  router.get("/test", (_req, res: any) => {
    res.json({ message: "API funcionando correctamente" });
  });

  console.log("🎉 [API Routes] Rutas registradas:");
  console.log("   ✅ /api/usuarios");
  console.log("   ✅ /api/areas");
  console.log("   ✅ /api/roles");
  console.log("   ✅ /api/firmas");
  console.log("   ✅ /api/empresas-emisoras");
  console.log("   ✅ /api/rucs");
  console.log("   ✅ /api/prensas");
  console.log("   ✅ /api/clientes");
  console.log("   ✅ /api/cotizaciones*");
  console.log("   ✅ /api/ordenTrabajo*");
  console.log("   ✅ /api/reportesTrabajo");
  console.log("   ✅ /api/registros-operario");
  console.log("   ✅ /api/lista-pedidos");
  console.log("   ✅ /api/permisos");
  console.log("   ✅ /api/digital-costos");
  console.log("   ✅ /api/chat");
  console.log("   ✅ /api/upload");
  console.log("   ✅ /api/certificados");

  return router;
};
