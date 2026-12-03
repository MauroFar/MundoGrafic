export interface AuthenticatedUser {
  id: number;
  rol: string;
  roles: string[];
  nombre: string | null;
  apellido?: string | null;
  email: string;
  celular: string | null;
}
