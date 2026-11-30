const normalizeRoles = (roles: unknown): string[] => (
  Array.isArray(roles)
    ? roles.filter((role): role is string => typeof role === 'string').map((role) => role.trim().toLowerCase()).filter(Boolean)
    : []
);

export const getCurrentUserRoles = (): string[] => {
  const roles = new Set<string>();
  const primaryRole = localStorage.getItem('rol');
  if (primaryRole) roles.add(primaryRole.trim().toLowerCase());

  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    normalizeRoles(user?.roles).forEach((role) => roles.add(role));
    if (typeof user?.rol === 'string' && user.rol.trim()) {
      roles.add(user.rol.trim().toLowerCase());
    }
  } catch {
    // Older sessions may not have a parseable user profile; the primary role remains available.
  }

  try {
    normalizeRoles(JSON.parse(localStorage.getItem('roles') || '[]')).forEach((role) => roles.add(role));
  } catch {
    // Ignore stale role cache and use the persisted user profile.
  }

  return Array.from(roles);
};

export const currentUserHasRole = (role: string): boolean =>
  getCurrentUserRoles().includes(role.trim().toLowerCase());

export const getCurrentUserId = (): number | null => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const id = Number(user?.id);
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
};
