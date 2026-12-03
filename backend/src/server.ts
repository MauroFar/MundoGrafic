import "dotenv/config";
import os from "os";
import type { Server } from "node:http";

import { loadConfig } from "./config/env";
import { createApp } from "./app";
import { createPostgresDatabase } from "./db/pool";

const getLocalIP = () => {
  const interfaces = os.networkInterfaces();
  const ips: { name: string; address: string }[] = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === "IPv4" && !iface.internal) {
        ips.push({ name, address: iface.address });
      }
    }
  }

  return ips;
};

const listen = async (app: ReturnType<typeof createApp>, port: number): Promise<Server> => {
  const server = app.listen(port);
  await new Promise<void>((resolve, reject) => {
    const onListening = () => {
      server.off("error", onError);
      resolve();
    };
    const onError = (error: Error) => {
      server.off("listening", onListening);
      reject(error);
    };

    server.once("listening", onListening);
    server.once("error", onError);
  });
  return server;
};

const closeServer = (server: Server): Promise<void> =>
  new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });

const startServer = async () => {
  const config = loadConfig();
  const database = createPostgresDatabase(config.postgres);

  try {
    await database.query("SELECT 1");
    console.log("📌 Conectado a PostgreSQL");

    const app = createApp({
      database,
      maintenanceFlagFile: config.maintenanceFlagFile,
    });
    const server = await listen(app, config.port);

    const ips = getLocalIP();
    console.log("🚀 SERVIDOR INICIADO");
    console.log("================================");
    console.log(`📍 Puerto: ${config.port}`);
    console.log(`🌐 Local: http://localhost:${config.port}`);
    if (ips.length > 0) {
      console.log("🌍 Red local:");
      ips.forEach((ip, index) => {
        console.log(`   ${index + 1}. http://${ip.address}:${config.port} (${ip.name})`);
      });
    } else {
      console.log("⚠️  No se detectaron IPs de red local");
    }
    console.log("================================");
    console.log("📌 Conectado a PostgreSQL");

    let shuttingDown = false;
    const shutdown = async (signal: string) => {
      if (shuttingDown) return;
      shuttingDown = true;
      console.log(`Recibida señal ${signal}; cerrando el servidor...`);

      try {
        await closeServer(server);
      } catch (error) {
        console.error("Error al cerrar el servidor HTTP:", error);
        process.exitCode = 1;
      }

      try {
        await database.close();
      } catch (error) {
        console.error("Error al cerrar el pool de PostgreSQL:", error);
        process.exitCode = 1;
      }
    };

    process.once("SIGINT", () => void shutdown("SIGINT"));
    process.once("SIGTERM", () => void shutdown("SIGTERM"));
  } catch (error) {
    try {
      await database.close();
    } catch (closeError) {
      console.error("Error al cerrar el pool tras un fallo de arranque:", closeError);
    }
    throw error;
  }
};

void startServer().catch((error) => {
  console.error("No se pudo iniciar el backend:", error);
  process.exitCode = 1;
});
