ALTER TABLE procesos_digitales
  DROP CONSTRAINT IF EXISTS procesos_digitales_categoria_chk;

ALTER TABLE procesos_digitales
  ADD CONSTRAINT procesos_digitales_categoria_chk
  CHECK (categoria IS NULL OR categoria IN ('impresion', 'terminado', 'otro'));
