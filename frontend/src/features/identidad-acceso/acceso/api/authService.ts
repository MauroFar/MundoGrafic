import { API_CONFIG, buildApiUrl } from "../../../../shared/api/api";

const loginUrl = buildApiUrl(API_CONFIG.ENDPOINTS.AUTH.LOGIN);

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthUser {
  id: number;
  nombre: string;
  apellido?: string | null;
  email: string;
  rol: string;
  roles?: string[];
  [key: string]: unknown;
}

interface AuthResult {
  token: string;
  user: AuthUser;
}

export async function loginRequest({ email, password }: LoginPayload): Promise<AuthResult> {
  const response = await fetch(loginUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.error ?? "Credenciales incorrectas. Intenta nuevamente.");
  }

  return data as AuthResult;
}

export function persistSession(authResult: AuthResult): void {
  const { token, user } = authResult;

  if (!token || !user) {
    throw new Error("Respuesta de autenticacion invalida");
  }

  const nombreCompleto = [user.nombre, user.apellido].filter(Boolean).join(" ").trim();

  localStorage.setItem("token", token);
  localStorage.setItem("rol", user.rol ?? "");
  const roles = Array.from(new Set([user.rol, ...(user.roles ?? [])].filter(Boolean)));
  localStorage.setItem("roles", JSON.stringify(roles));
  localStorage.setItem("nombre", user.nombre ?? "");
  localStorage.setItem("apellido", user.apellido ?? "");
  localStorage.setItem("nombre_completo", nombreCompleto);

  try {
    localStorage.setItem("user", JSON.stringify(user));
  } catch {
    // Storage best-effort for user profile cache.
  }
}
