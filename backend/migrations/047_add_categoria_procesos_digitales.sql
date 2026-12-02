ALTER TABLE procesos_digitales
  ADD COLUMN IF NOT EXISTS categoria VARCHAR(20);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.procesos_digitales'::regclass
      AND conname = 'procesos_digitales_categoria_chk'
  ) THEN
    ALTER TABLE procesos_digitales
      ADD CONSTRAINT procesos_digitales_categoria_chk
      CHECK (categoria IS NULL OR categoria IN ('impresion', 'terminado'));
  END IF;
END $$;
