import type { Database } from "../db/database";
import type { IdentityAccessModule } from "../modules/identidad-acceso";
import { createChatModule } from "../modules/comunicacion";
import { createComercialModule } from "../modules/comercial";
import { createAreasModule } from "../modules/organizacion/areas";
import { createEmpresasEmisorasModule } from "../modules/organizacion/empresas-emisoras";
import { createProduccionModule } from "../modules/produccion";
import express from "express";

// ── Utilidades (infraestructura / sin dominio) ────────────────────────────────
import uploadRoutes                        from "./upload-simple";

export default (client: Database, identityAccess: IdentityAccessModule) => {
  const router = express.Router();
  const areas = createAreasModule(client, identityAccess.access);
  const empresasEmisoras = createEmpresasEmisorasModule(client);
  const comercial = createComercialModule(client, identityAccess.access);
  const produccion = createProduccionModule(
    client,
    comercial.cotizacionesParaOrdenes,
    identityAccess.access,
  );
  const chat = createChatModule(client, identityAccess.access);

  console.log("🔧 [API Routes] Registrando rutas...");

  // ── Autenticación y gestión de acceso ──────────────────────────────────────
  router.use(identityAccess.apiRoutes);
  router.use("/areas",    areas.routes);

  // ── Catálogos / referencia ──────────────────────────────────────────────────
  router.use("/empresas-emisoras", empresasEmisoras.routes);
  router.use("/rucs", empresasEmisoras.routes);

  // ── Comercial ───────────────────────────────────────────────────────────────
  router.use(comercial.routes);

  // ── Producción y operaciones ─────────────────────────────────────────────────
  router.use(produccion.routes);

  // ── Chat ─────────────────────────────────────────────────────────────────────
  router.use("/chat", chat.routes);

  // ── Utilidades (sin dominio) ─────────────────────────────────────────────────
  router.use("/upload",       uploadRoutes);           // multer — sin client

  // ── Health check ──────────────────────────────────────────────────────────────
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
  console.log("   ✅ /api/offset-costos");
  console.log("   ✅ /api/chat");
  console.log("   ✅ /api/upload");
  console.log("   ✅ /api/certificados");

  return router;
};
