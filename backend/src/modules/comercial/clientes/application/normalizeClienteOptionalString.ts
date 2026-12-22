export const normalizeClienteOptionalString = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  const normalized = value.trim();
  return normalized === "" ? null : normalized;
};
