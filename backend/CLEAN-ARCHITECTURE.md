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

- `server.ts` es el único punto que crea y conecta implementaciones concretas; las entrega al resto mediante contratos.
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
- El punto de entrada `src/modules/identidad-acceso/index.ts` publica la API de guards para que otros módulos reutilicen autenticación y autorización sin importar sus implementaciones internas.
- Los middleware de `src/middleware/` y las funciones de roles compartidas se conservan como adaptadores para las rutas existentes. El código nuevo debe consumir el punto de entrada público del módulo.
- Se conserva el modelo actual de permisos CRUD asignados a usuarios; esta reorganización no cambia el esquema ni introduce migraciones.

## Organización y empresas emisoras

- `src/modules/organizacion/empresas-emisoras/` agrupa la consulta de las empresas emisoras y sus RUC.
- El módulo recibe el `Database` común y consulta la tabla PostgreSQL `rucs`; no crea conexiones ni modifica el esquema.
- `GET /api/empresas-emisoras` es la ruta nueva. `GET /api/rucs` se conserva como alias compatible con los consumidores existentes.
- La entidad refleja únicamente los campos actuales (`id`, `ruc`, `descripcion`). La incorporación de más datos legales requiere acordar sus reglas y crear una migración independiente.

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

## Carpeta piloto

Se dejó un ejemplo inicial para `pedidos` para usarlo como modelo al migrar otros módulos.
