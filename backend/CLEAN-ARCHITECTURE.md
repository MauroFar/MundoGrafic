# Arquitectura limpia del backend

Esta estructura separa el backend por responsabilidades para poder migrar el sistema poco a poco sin romper lo que ya existe.

## Base común del backend

- `src/config/env.ts` lee y valida la configuración del proceso. Los valores sensibles se proporcionan mediante variables de entorno, no se escriben en el código.
- `src/db/pool.ts` crea el adaptador PostgreSQL a partir de configuración recibida; no lee variables globales ni se conecta al importar el archivo.
- `src/db/database.ts` expone el contrato de consultas/transacciones y su implementación PostgreSQL.
- `src/app.ts` construye Express y recibe por inyección sus dependencias y configuración HTTP.
- `src/server.ts` es el punto de composición: carga `.env`, valida configuración, crea la base de datos, comprueba la conexión, inicia HTTP y cierra recursos al detenerse.
- `migrations/` contiene cambios del esquema y se ejecutan antes del despliegue. El arranque del servidor no crea ni modifica tablas.

## Capas

- **presentation**: rutas, controladores y DTOs. Recibe HTTP y responde HTTP.
- **application**: casos de uso. Coordina el flujo del negocio.
- **domain**: entidades y contratos del negocio. No depende de Express ni de PostgreSQL.
- **infrastructure**: implementaciones técnicas, como SQL, repositorios y adaptadores.
- **shared**: utilidades comunes, errores y logging.

## Reglas de dependencias

- `server.ts` crea y conecta los recursos comunes (configuración, base de datos y HTTP). Cada factory de módulo compone sus adaptadores y casos de uso mediante sus contratos.
- `app.ts` configura HTTP, pero no crea el pool ni lee directamente variables de entorno.
- El dominio no depende de presentación, base de datos ni servicios externos.
- Aplicación depende del dominio y de contratos; no importa repositorios PostgreSQL concretos.
- Infraestructura implementa contratos y puede depender del dominio/aplicación.
- Presentación traduce HTTP y delega el trabajo; no contiene SQL ni crea conexiones.
- Un módulo no importa la infraestructura interna de otro módulo. La comunicación entre módulos se define mediante contratos/casos de uso.
- Las utilidades compartidas son técnicas y genuinamente transversales; las reglas de negocio permanecen dentro de su módulo.

Estas reglas son la guía para código nuevo y para migraciones graduales; no implican mover todos los módulos existentes en este paso.

## Identidad y acceso

- `src/modules/identidad-acceso/` agrupa autenticación, usuarios y autorización (roles y permisos).
- `createIdentityAccessModule` recibe el `Database` de la base común y compone sus rutas y servicios; no crea conexiones ni pools.
- `app.ts` monta autenticación en `/api/auth` y las rutas de usuarios, roles y permisos bajo `/api`.
- `createIdentityAccessModule` compone y expone la API de guards; las fábricas de rutas reciben esa API, no la base de datos, para autenticar y autorizar.
- El punto de entrada `src/modules/identidad-acceso/index.ts` publica el tipo y la API para que otros módulos reutilicen autenticación y autorización sin importar sus implementaciones internas.
- Chat, Prensas, Instrucciones Offset y Registros de Operario reciben `IdentityAccessApi` por inyección; los roles permitidos en Registros de Operario se mantienen mediante `authenticate(roles)`. `src/middleware/auth.ts` queda solo como adaptador de compatibilidad; los módulos no lo importan.
- Las imágenes de firma de usuario también se componen bajo `usuarios/`: los casos de uso dependen de un puerto de almacenamiento y el adaptador del sistema de archivos vive en `infrastructure/storage/`. Las rutas permanecen en `/api/firmas`; estas imágenes son distintas del campo `firma_html` del perfil.
- Se conserva el modelo actual de permisos CRUD asignados a usuarios; esta reorganización no cambia el esquema ni introduce migraciones.

## Organización y empresas emisoras

- `src/modules/organizacion/empresas-emisoras/` agrupa la consulta de las empresas emisoras y sus RUC.
- `src/modules/organizacion/areas/` agrupa el catálogo de áreas organizacionales y conserva sus permisos actuales.
- El módulo recibe el `Database` común y consulta la tabla PostgreSQL `rucs`; no crea conexiones ni modifica el esquema.
- `GET /api/empresas-emisoras` es la ruta nueva. `GET /api/rucs` se conserva como alias compatible con los consumidores existentes.
- La entidad refleja únicamente los campos actuales (`id`, `ruc`, `descripcion`). La incorporación de más datos legales requiere acordar sus reglas y crear una migración independiente.

## Comercial

- `src/modules/comercial/` compone los módulos de clientes y cotizaciones, cada uno con sus capas `domain`, `application`, `infrastructure` y `presentation`.
- `createComercialModule` es el punto de composición comercial; recibe la API de acceso ya compuesta y la inyecta en las rutas. El montaje HTTP y las rutas existentes se conservan para no romper al frontend.
- Las rutas de detalles de cotización requieren autenticación y permiso CRUD correspondiente.
- Clientes mantiene su CRUD, búsqueda, permisos y reglas actuales. Cotizaciones conserva sus endpoints de creación, consulta, edición, aprobación/rechazo, detalles, PDF y correo.
- El cálculo del cotizador digital y sus catálogos de costos permanecen en Producción; Comercial almacena y presenta sus resultados como detalles de cotización.
- Órdenes de trabajo usa la API tipada del módulo Comercial para validación, vinculación y búsqueda de cotizaciones; no importa sus repositorios. Los repositorios de órdenes conservan `JOIN`s SQL en lecturas optimizadas de órdenes y PDFs.
- Esta reorganización no cambia el esquema ni introduce migraciones.

## Producción y operaciones

- `src/modules/produccion/` agrupa los módulos operativos bajo un único punto de composición (`createProduccionModule`), que recibe la conexión común, la API de acceso y la API pública de cotizaciones necesaria por Órdenes de Trabajo.
- `pedidos/`, `reportes-trabajo/`, `prensas/`, `instrucciones-offset/`, `registros-operario/` y `certificados/` mantienen cada uno sus responsabilidades, capas y composición.
- `costos-digitales/` contiene el cotizador digital y sus catálogos de materiales, procesos, costos operativos y configuración comercial. Sus contratos están en `domain/repositories/`, sus tipos de negocio en `domain/entities/`, los casos de uso coordinan la aplicación y PostgreSQL se implementa en `infrastructure/`.
- `ordenes-trabajo/` conserva la separación entre `shared/`, `digital/` y `offset/`: lo común gestiona órdenes, producción y cotizaciones; cada tipo contiene sus detalles, productos y estados específicos.
- Los casos de uso de Órdenes de Trabajo dependen de contratos en `domain/repositories/`; `createOrdenesTrabajoModule` construye los adaptadores PostgreSQL y compone casos de uso y controladores. Los controladores traducen HTTP y las rutas solo declaran endpoints y guards; no reciben `Database`, construyen casos de uso ni acceden directamente a repositorios.
- La ruta heredada de envío de correo de una orden requiere autenticación; el envío por correo no se amplía en esta etapa.
- El control de calidad (`qa_gate`) y la trazabilidad permanecen dentro de Órdenes de Trabajo por ahora y acceden a datos mediante casos de uso. Se pueden extraer a módulos propios cuando el alcance incluya más procesos que las órdenes.
- `npm test` compila en modo estricto y ejecuta todos los tests existentes. `npm run test:architecture` comprueba límites entre capas, composición de rutas y protección HTTP de los endpoints ajustados.
- Las rutas públicas actuales se conservan: `/api/ordenTrabajo`, `/api/lista-pedidos`, `/api/reportesTrabajo`, `/api/prensas`, `/api/instrucciones-offset`, `/api/digital-costos`, `/api/registros-operario` y `/api/certificados`.
- La composición de los submódulos se centraliza en Producción; órdenes recibe cotizaciones a través de `CotizacionesOrdenesApi`, sin importar internamente los repositorios comerciales.
- Esta reorganización no cambia el esquema ni introduce migraciones.

## Comunicación

- `src/modules/comunicacion/chat/` agrupa el acceso del chat a la lista de usuarios activos y conserva la ruta `/api/chat/usuarios`.
- `src/modules/comunicacion/anuncios/` contiene los casos de uso y rutas de los anuncios en vivo (`/api/system/announcement`). El estado sigue siendo temporal y en memoria por instancia; no requiere cambios de base de datos.
- El middleware CORS se configura en `src/app.ts`; no se mantiene una segunda implementación fuera de `src/`.

## Flujo recomendado

1. La ruta recibe la petición.
2. El controlador transforma la entrada.
3. El caso de uso ejecuta la regla de negocio.
4. El repositorio consulta o guarda en la base de datos.
5. La respuesta vuelve al controlador y luego al cliente.

## Orden sugerido para migrar

1. Módulos pequeños o poco críticos.
2. Módulos grandes con mucha lógica mezclada.
3. Módulos que más cambian o más dolor generan.
