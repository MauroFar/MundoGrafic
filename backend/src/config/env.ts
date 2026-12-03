type Environment = Record<string, string | undefined>;

export interface RuntimeConfig {
  port: number;
  maintenanceFlagFile: string;
  postgres: {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
  };
}

const requiredValue = (environment: Environment, name: string): string => {
  const value = environment[name];
  if (value === undefined || value.trim() === "") {
    throw new Error(`Falta configurar la variable de entorno ${name}.`);
  }
  return value.trim();
};

const parsePort = (environment: Environment, name: string, fallback: number): number => {
  const rawValue = environment[name] ?? String(fallback);
  const value = Number(rawValue.trim());

  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`La variable ${name} debe ser un puerto entero entre 1 y 65535.`);
  }

  return value;
};

export const loadConfig = (environment: Environment = process.env): RuntimeConfig => {
  const password = environment.DB_PASSWORD;
  if (password === undefined) {
    throw new Error("Falta configurar la variable de entorno DB_PASSWORD.");
  }

  return {
    port: parsePort(environment, "PORT", 3002),
    maintenanceFlagFile:
      environment.MAINTENANCE_FLAG_FILE?.trim() || "/var/www/mundografic/maintenance.on",
    postgres: {
      host: requiredValue(environment, "DB_HOST"),
      port: parsePort(environment, "DB_PORT", 5432),
      database: requiredValue(environment, "DB_NAME"),
      user: requiredValue(environment, "DB_USER"),
      password,
    },
  };
};
