-- Crea la tabla de clientes si todavía no existe.
-- Ejecutar antes de iniciar una versión del backend que dependa de esta tabla:
-- psql -U tu_usuario -d tu_base_de_datos -f migrations/049_create_clientes_table.sql

CREATE TABLE IF NOT EXISTS clientes (
  id SERIAL PRIMARY KEY,
  nombre_cliente VARCHAR(255) NOT NULL,
  ruc_id INTEGER NOT NULL REFERENCES rucs(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
