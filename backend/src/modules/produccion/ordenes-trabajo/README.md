# Órdenes de Trabajo

Este módulo administra las órdenes Digitales y Offset, sus estados y el flujo de producción. Las rutas públicas actuales se montan bajo `/api/ordenTrabajo`.

## Estructura

```text
ordenes-trabajo/
├── shared/
│   ├── application/use-cases/  # Casos de uso comunes para órdenes y producción
│   ├── domain/                 # Entidades, contratos y objetos de valor compartidos
│   ├── infrastructure/         # Persistencia y servicios compartidos
│   └── types/
├── digital/
│   ├── application/use-cases/
│   ├── domain/
│   ├── infrastructure/
│   └── presentation/routes/
├── offset/
│   ├── application/use-cases/
│   ├── domain/
│   ├── infrastructure/
│   └── presentation/routes/
└── presentation/routes/
    └── ordenTrabajoModuleRoutes.ts # Composición HTTP del módulo
```

- `shared/` contiene operaciones y persistencia comunes: alta y consulta de órdenes, búsqueda, vinculación de cotizaciones y gestión de producción.
- `digital/` contiene detalles, productos, estados e historial propios de órdenes Digitales.
- `offset/` contiene detalles, productos, estados e historial propios de órdenes Offset.
- `presentation/routes/ordenTrabajoModuleRoutes.ts` compone los repositorios y casos de uso del módulo y monta las rutas de ambos tipos.

## Integración con Comercial

El módulo recibe `CotizacionesOrdenesApi` desde `modules/comercial/cotizaciones` para consultar, validar y vincular cotizaciones. No importa los repositorios internos de Comercial. La API se inyecta desde `modules/produccion/createProduccionModule.ts`.

Los repositorios de órdenes conservan algunas consultas SQL con `JOIN` a tablas comerciales para construir lecturas completas de órdenes y documentos; esto no modifica la propiedad de esas entidades ni sus rutas.

## Trazabilidad y control de calidad

La trazabilidad y los gates de control de calidad permanecen dentro del módulo de Órdenes de Trabajo por ahora, porque hoy están vinculados al flujo y a las etapas de una orden:

- `shared/infrastructure/persistence/PgProduccionRepository.ts` consulta ejecución de etapas, gates QA y eventos de trazabilidad.
- `shared/infrastructure/persistence/PgQaGateRepository.ts` mantiene las operaciones y consultas de los gates de calidad.
- `presentation/routes/ordenTrabajoModuleRoutes.ts` conserva sus endpoints bajo `/api/ordenTrabajo/produccion/...`.

Parte de la validación y el registro de eventos sigue en las rutas. Si trazabilidad o calidad pasan a servir a más procesos de Producción, podrán extraerse en módulos propios sin cambiar ahora su responsabilidad ni sus URLs.

## Rutas y compatibilidad

El prefijo `/api/ordenTrabajo` y sus endpoints actuales se mantienen para no romper los consumidores existentes. La composición general de Producción también conserva `/api/lista-pedidos`, `/api/reportesTrabajo`, `/api/prensas`, `/api/instrucciones-offset` y `/api/digital-costos`.

Esta organización no cambia tablas ni requiere migraciones de base de datos.
