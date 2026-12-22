-- Un email identifica un contacto de forma unica; el RUC puede compartirse
-- entre varios contactos de una misma empresa.
BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM clientes
    WHERE NULLIF(btrim(email_cliente), '') IS NOT NULL
    GROUP BY lower(btrim(email_cliente))
    HAVING COUNT(*) > 1 
  ) THEN
    RAISE EXCEPTION 'Hay emails duplicados en clientes; corríjalos antes de aplicar esta migración';
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS ux_clientes_email_normalized
  ON clientes (lower(btrim(email_cliente)))
  WHERE NULLIF(btrim(email_cliente), '') IS NOT NULL;

COMMIT;
