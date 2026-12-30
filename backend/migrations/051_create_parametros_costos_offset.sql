-- =============================================================================
-- MIGRACIÓN 051: Parámetros de costos Offset
-- Descripción:
--   Crea catálogos independientes para tipos de trabajo, máquinas y conceptos
--   de costo Offset. Las tarifas se administrarán posteriormente desde el sistema.
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS tipos_trabajo_offset (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    orden INTEGER NOT NULL DEFAULT 1,
    usuario_creacion_id INT REFERENCES usuarios(id),
    usuario_modificacion_id INT REFERENCES usuarios(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS maquinas_offset (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    tipo_maquina VARCHAR(20) NOT NULL
        CHECK (tipo_maquina IN ('prensa', 'troqueladora', 'pegadora')),
    medida_maxima_ancho_cm NUMERIC(8, 2),
    medida_maxima_alto_cm NUMERIC(8, 2),
    velocidad_minima_hora INTEGER,
    velocidad_maxima_hora INTEGER,
    costo_operativo_millar NUMERIC(12, 4),
    costo_comercial_millar NUMERIC(12, 4),
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo'
        CHECK (estado IN ('Activo', 'Inactivo')),
    orden INTEGER NOT NULL DEFAULT 9999,
    usuario_creacion_id INT REFERENCES usuarios(id),
    usuario_modificacion_id INT REFERENCES usuarios(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tipo_maquina, nombre),
    CHECK (medida_maxima_ancho_cm IS NULL OR medida_maxima_ancho_cm > 0),
    CHECK (medida_maxima_alto_cm IS NULL OR medida_maxima_alto_cm > 0),
    CHECK (velocidad_minima_hora IS NULL OR velocidad_minima_hora > 0),
    CHECK (velocidad_maxima_hora IS NULL OR velocidad_maxima_hora > 0),
    CHECK (costo_operativo_millar IS NULL OR costo_operativo_millar >= 0),
    CHECK (costo_comercial_millar IS NULL OR costo_comercial_millar >= 0)
);

CREATE TABLE IF NOT EXISTS parametros_costos_offset (
    id SERIAL PRIMARY KEY,
    concepto VARCHAR(180) NOT NULL,
    categoria VARCHAR(30) NOT NULL
        CHECK (categoria IN (
            'papel',
            'preprensa',
            'impresion',
            'laminado',
            'stamping_selectivo',
            'troquel_uv',
            'troquelado_corte',
            'pegado',
            'cajas_envio'
        )),
    unidad_cobro VARCHAR(30) NOT NULL
        CHECK (unidad_cobro IN (
            'pliego',
            'fijo',
            'plancha',
            'millar_impresion',
            'millar_piezas',
            'pieza',
            'caja',
            'cm2_lamina',
            'cm2_x_laminas'
        )),
    precio_general NUMERIC(12, 6),
    precio_pm NUMERIC(12, 6),
    precio_cd NUMERIC(12, 6),
    tipo_maquina_precio VARCHAR(20)
        CHECK (tipo_maquina_precio IN ('prensa', 'troqueladora', 'pegadora')),
    precio_variable_por_cotizacion BOOLEAN NOT NULL DEFAULT FALSE,
    descripcion_cobro VARCHAR(300),
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo'
        CHECK (estado IN ('Activo', 'Inactivo')),
    orden INTEGER NOT NULL DEFAULT 9999,
    usuario_creacion_id INT REFERENCES usuarios(id),
    usuario_modificacion_id INT REFERENCES usuarios(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (precio_general IS NULL OR precio_general >= 0),
    CHECK (precio_pm IS NULL OR precio_pm >= 0),
    CHECK (precio_cd IS NULL OR precio_cd >= 0)
);

CREATE TABLE IF NOT EXISTS parametros_costos_offset_tipos_trabajo (
    parametro_costo_offset_id INT NOT NULL
        REFERENCES parametros_costos_offset(id) ON DELETE CASCADE,
    tipo_trabajo_offset_id INT NOT NULL
        REFERENCES tipos_trabajo_offset(id) ON DELETE CASCADE,
    PRIMARY KEY (parametro_costo_offset_id, tipo_trabajo_offset_id)
);

CREATE INDEX IF NOT EXISTS idx_tipos_trabajo_offset_estado_orden
    ON tipos_trabajo_offset (activo, orden);

CREATE INDEX IF NOT EXISTS idx_maquinas_offset_tipo_estado_orden
    ON maquinas_offset (tipo_maquina, estado, orden);

CREATE INDEX IF NOT EXISTS idx_parametros_costos_offset_categoria_estado_orden
    ON parametros_costos_offset (categoria, estado, orden);

CREATE INDEX IF NOT EXISTS idx_parametros_costos_offset_unidad_cobro
    ON parametros_costos_offset (unidad_cobro);

CREATE INDEX IF NOT EXISTS idx_parametros_costos_offset_tipo_maquina_precio
    ON parametros_costos_offset (tipo_maquina_precio)
    WHERE tipo_maquina_precio IS NOT NULL;

INSERT INTO tipos_trabajo_offset (codigo, nombre, orden)
VALUES
    ('empaque', 'Empaque', 1),
    ('pop', 'POP', 2),
    ('editorial', 'Editorial', 3)
ON CONFLICT (codigo) DO NOTHING;

COMMIT;
