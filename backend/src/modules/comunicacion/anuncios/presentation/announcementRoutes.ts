import { NextFunction, Response, Router } from "express";
import {
  AnnouncementApplicationError,
  AnnouncementApplicationService,
} from "../application/AnnouncementApplicationService";

export const createAnnouncementRoutes = (
  service: AnnouncementApplicationService,
): Router => {
  const router = Router();

  const handleError = (error: unknown, res: Response, next: NextFunction) => {
    if (error instanceof AnnouncementApplicationError) {
      return res.status(error.status).json({ message: error.message });
    }
    return next(error);
  };

  router.get("/", (_req, res) => {
    res.json(service.getSnapshot());
  });

  router.get("/stream", (req, res, next) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();
    res.write(`event: announcement\ndata: ${JSON.stringify({ type: "snapshot", ...service.getSnapshot() })}\n\n`);

    const unsubscribe = service.subscribe((event) => {
      try {
        res.write(`event: announcement\ndata: ${JSON.stringify(event)}\n\n`);
      } catch {
        unsubscribe();
      }
    });

    req.on("close", unsubscribe);
    req.on("error", next);
  });

  router.post("/", (req, res, next) => {
    try {
      const { title, message } = req.body || {};
      const snapshot = service.publish(title, message);
      return res.json({ ok: true, announcement: snapshot });
    } catch (error) {
      return handleError(error, res, next);
    }
  });

  router.post("/clear", (_req, res, next) => {
    try {
      const snapshot = service.clear();
      return res.json({ ok: true, announcement: snapshot, cleared: true });
    } catch (error) {
      return handleError(error, res, next);
    }
  });

  router.post("/action", (req, res, next) => {
    try {
      const snapshot = service.recordAction({ ...req.body, ip: req.ip });
      return res.json({ ok: true, announcement: snapshot, action: String(req.body?.action || "").trim() });
    } catch (error) {
      return handleError(error, res, next);
    }
  });

  router.post("/vote", (req, res, next) => {
    try {
      const { snapshot, vote } = service.vote({ ...req.body, ip: req.ip });
      return res.json({ ok: true, announcement: snapshot, vote });
    } catch (error) {
      return handleError(error, res, next);
    }
  });

  return router;
};
