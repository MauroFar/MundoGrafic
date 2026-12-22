import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import type { Database } from "./db/database";

import apiRoutes    from "./routes/api";
import { createIdentityAccessModule } from "./modules/identidad-acceso";
import { createAnnouncementModule } from "./modules/comunicacion/anuncios";

interface AppDependencies {
  database: Database;
  maintenanceFlagFile: string;
}

export const createApp = ({ database, maintenanceFlagFile }: AppDependencies) => {
  const app = express();
  const identityAccess = createIdentityAccessModule(database);
  const announcements = createAnnouncementModule();
  const maintenanceHtmlFile = path.join(__dirname, "../public/maintenance.html");

  // ── Logging ───────────────────────────────────────────────────────────────────
  app.use((req: any, _res: any, next: any) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // ── Estado de mantenimiento (sin auth, sin cors global) ───────────────────────
  app.get("/api/system/maintenance-status", cors(), (_req: any, res: any) => {
    res.json({
      maintenance: fs.existsSync(maintenanceFlagFile),
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/system/announcement", announcements.routes);

  // ── Middleware de mantenimiento ───────────────────────────────────────────────
  app.use((req: any, res: any, next: any) => {
    if (req.path === "/api/system/maintenance-status") return next();
    if (req.path.startsWith("/api/system/announcement")) return next();
    if (!fs.existsSync(maintenanceFlagFile)) return next();

    if (req.path.startsWith("/api/")) {
      return res.status(503).json({ message: "Sistema en mantenimiento", status: "maintenance" });
    }
    return res.status(503).sendFile(maintenanceHtmlFile, (err: any) => {
      if (err) res.status(503).send("Sistema en mantenimiento. Intenta nuevamente en unos minutos.");
    });
  });

  app.use(express.static(path.join(__dirname, "../public")));
  app.use("/storage", express.static(path.join(__dirname, "../storage")));
  app.use("/uploads", express.static(path.join(__dirname, "../storage/uploads")));

  // ── Rutas de autenticación ────────────────────────────────────────────────────
  app.use("/api/auth", identityAccess.authenticationRoutes);

  // ── Guard legacy (mantener compatibilidad con frontend existente) ─────────────
  app.use(
    "/api/ordenes-trabajo",
    identityAccess.access.authenticate(["admin", "ejecutivo", "impresion"]),
  );

  // ── API principal (todas las rutas bajo /api) ─────────────────────────────────
  console.log("🚀 [Server] Registrando rutas API...");
  app.use("/api", apiRoutes(database, identityAccess));
  console.log("✅ [Server] Rutas API registradas exitosamente");

  app.use((err: any, _req: any, res: any, next: any) => {
    if (res.headersSent) return next(err);

    if (err && err.type === 'entity.too.large') {
      return res.status(413).json({
        error: 'Payload demasiado grande.',
        message: 'La cotización o imagen enviada excede el tamaño permitido por el servidor.'
      });
    }

    return res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
};
