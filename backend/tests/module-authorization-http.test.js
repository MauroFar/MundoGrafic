const assert = require("node:assert/strict");
const { test } = require("node:test");
const express = require("express");
const { createCotizacionesModuleRoutes } = require("../dist/modules/comercial/cotizaciones/presentation/routes/cotizacionesModuleRoutes");
const { createChatRoutes } = require("../dist/modules/comunicacion/chat/presentation/routes/chatRoutes");
const { createInstruccionOffsetRoutes } = require("../dist/modules/produccion/instrucciones-offset/presentation/routes/instruccionOffsetRoutes");
const { createOrdenTrabajoCoreRoutes } = require("../dist/modules/produccion/ordenes-trabajo/presentation/routes/ordenTrabajoCoreRoutes");
const { createPrensaRoutes } = require("../dist/modules/produccion/prensas/presentation/routes/prensaRoutes");
const { createRegistroOperarioRoutes } = require("../dist/modules/produccion/registros-operario/presentation/routes/registroOperarioRoutes");

const fakeAccess = () => ({
  authenticate: (roles = []) => (req, res, next) => {
    if (req.headers.authorization !== "Bearer valid") {
      return res.status(401).json({ error: "Token requerido" });
    }

    if (roles.length && !roles.includes(req.headers["x-role"])) {
      return res.status(403).json({ error: "Acceso denegado" });
    }

    req.user = { id: 1 };
    return next();
  },
  requirePermission: (moduleId, action) => (req, res, next) => {
    if (req.headers["x-permission"] !== `${moduleId}:${action}`) {
      return res.status(403).json({ error: "Permiso denegado" });
    }
    return next();
  },
});

const handler = (_req, res) => res.status(200).json({ ok: true });

const startServer = async (t, app) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections?.();
  }));
  await new Promise((resolve) => server.once("listening", resolve));
  return `http://127.0.0.1:${server.address().port}`;
};

const send = (baseUrl, method, route, headers = {}) =>
  fetch(`${baseUrl}${route}`, { method, headers });

test("cotization detail routes require authentication and the matching permission", async (t) => {
  const app = express();
  const controller = {
    codigo: { getNextCode: handler },
    consulta: { listarTodas: handler, obtenerPorId: handler },
    comandos: {
      crear: handler,
      actualizar: handler,
      eliminar: handler,
      aprobar: handler,
      rechazar: handler,
    },
    detalles: {
      obtenerPorCotizacionId: handler,
      crear: handler,
      reemplazarPorCotizacionId: handler,
    },
    documentos: { generarPdf: handler, enviarCorreo: handler, previewPdf: handler },
  };
  app.use(createCotizacionesModuleRoutes(fakeAccess(), controller));
  const baseUrl = await startServer(t, app);
  const cases = [
    ["GET", "/cotizacionesDetalles/12", "leer"],
    ["POST", "/cotizacionesDetalles", "crear"],
    ["PUT", "/cotizacionesDetalles/12", "editar"],
  ];

  for (const [method, route, action] of cases) {
    assert.equal((await send(baseUrl, method, route)).status, 401);
    assert.equal(
      (await send(baseUrl, method, route, { Authorization: "Bearer valid" })).status,
      403,
    );
    assert.equal(
      (
        await send(baseUrl, method, route, {
          Authorization: "Bearer valid",
          "x-permission": `cotizaciones:${action}`,
        })
      ).status,
      200,
    );
  }
});

test("order email route requires authentication", async (t) => {
  const app = express();
  const controllerMethods = [
    "getDatosCotizacion",
    "getCotizacionesVinculables",
    "getProximoNumero",
    "crear",
    "listar",
    "obtenerPorId",
    "editar",
    "eliminar",
    "aprobarArtes",
    "enviarProduccion",
    "cancelarProduccion",
    "vincularCotizacion",
    "previewEtiquetas",
    "previewDigital",
    "previewOffset",
    "descargarPdf",
    "previewPdf",
    "enviarCorreo",
    "obtenerPorIdNumerico",
  ];
  const controller = Object.fromEntries(controllerMethods.map((method) => [method, handler]));
  app.use("/ordenTrabajo", createOrdenTrabajoCoreRoutes(fakeAccess(), controller));
  const baseUrl = await startServer(t, app);

  assert.equal((await send(baseUrl, "POST", "/ordenTrabajo/27/enviar-correo")).status, 401);
  assert.equal(
    (
      await send(baseUrl, "POST", "/ordenTrabajo/27/enviar-correo", {
        Authorization: "Bearer valid",
      })
    ).status,
    200,
  );
});

test("legacy module routes use injected authentication and preserve registration roles", async (t) => {
  const app = express();
  const access = fakeAccess();
  const controller = (methods) =>
    Object.fromEntries(methods.map((method) => [method, handler]));

  app.use(
    "/chat",
    createChatRoutes(access, controller(["getUsuarios"])),
  );
  app.use(
    "/prensas",
    createPrensaRoutes(
      access,
      controller(["listar", "listarTodas", "crear", "editar", "desactivar"]),
    ),
  );
  app.use(
    "/instrucciones",
    createInstruccionOffsetRoutes(access, controller(["listar", "crear"])),
  );
  app.use(
    "/registros",
    createRegistroOperarioRoutes(access, controller(["listar", "crear"])),
  );
  const baseUrl = await startServer(t, app);
  const routes = [
    ["GET", "/chat/usuarios"],
    ["GET", "/prensas/"],
    ["GET", "/prensas/todas"],
    ["POST", "/prensas/"],
    ["PUT", "/prensas/1"],
    ["DELETE", "/prensas/1"],
    ["GET", "/instrucciones/offset"],
    ["POST", "/instrucciones/offset"],
    ["GET", "/registros/"],
    ["POST", "/registros/"],
  ];

  for (const [method, route] of routes) {
    assert.equal((await send(baseUrl, method, route)).status, 401, `${method} ${route}`);
  }

  assert.equal(
    (
      await send(baseUrl, "GET", "/registros/", {
        Authorization: "Bearer valid",
        "x-role": "visitante",
      })
    ).status,
    403,
  );
  for (const role of ["admin", "ejecutivo", "impresion", "usuario"]) {
    assert.equal(
      (
        await send(baseUrl, "GET", "/registros/", {
          Authorization: "Bearer valid",
          "x-role": role,
        })
      ).status,
      200,
      `role ${role}`,
    );
  }
});
