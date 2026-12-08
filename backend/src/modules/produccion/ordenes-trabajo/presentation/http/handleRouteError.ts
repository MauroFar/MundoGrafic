import type { Response } from "express";

interface RouteError {
  status?: unknown;
  message?: unknown;
}

export const handleRouteError = (response: Response, error: unknown): void => {
  console.error(error);
  const details = typeof error === "object" && error !== null
    ? error as RouteError
    : undefined;
  const status = typeof details?.status === "number" ? details.status : 500;
  const message = typeof details?.message === "string"
    ? details.message
    : "Error interno del servidor";
  response.status(status).json({ error: message });
};
