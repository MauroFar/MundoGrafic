BEGIN;

CREATE TABLE IF NOT EXISTS usuarios_roles (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  rol_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (usuario_id, rol_id)
);

CREATE INDEX IF NOT EXISTS idx_usuarios_roles_rol_id
  ON usuarios_roles(rol_id);

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id, u.rol_id
FROM usuarios u
WHERE u.rol_id IS NOT NULL
ON CONFLICT (usuario_id, rol_id) DO NOTHING;

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id, r.id
FROM usuarios u
JOIN roles r ON LOWER(r.nombre) = LOWER(u.rol)
ON CONFLICT (usuario_id, rol_id) DO NOTHING;

COMMIT;
