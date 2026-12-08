# Cotizaciones comerciales

Este módulo administra el ciclo de vida comercial de las cotizaciones: datos generales, detalles, estados, consulta, documentos PDF y envío por correo.

## Límites

- La implementación está organizada en `domain`, `application`, `infrastructure` y `presentation`.
- `createCotizacionesModule` compone dependencias y publica las rutas HTTP junto con una API tipada para órdenes de trabajo.
- El cotizador digital que calcula materiales, procesos y precios permanece en Producción; sus resultados se guardan como parte de los detalles de la cotización.
- Se mantienen las rutas existentes consumidas por el frontend. La reorganización no cambia el esquema de base de datos.
