export const getUserRoleNames = (user: any): string[] => {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  return Array.from(
    new Set(
      [user?.rol, ...roles]
        .filter((role): role is string => typeof role === "string" && role.trim().length > 0)
        .map((role) => role.trim().toLowerCase()),
    ),
  );
};

export const userHasRole = (user: any, role: string): boolean =>
  getUserRoleNames(user).includes(role.trim().toLowerCase());

export const userHasAdminRole = (user: any): boolean => userHasRole(user, "admin");
