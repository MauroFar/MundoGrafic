import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import type { CotizacionesOrdenesApi } from "../../comercial/cotizaciones";
import { PgOrdenDigitalRepository } from "./digital/infrastructure/persistence/PgOrdenDigitalRepository";
import { PgEstadoOrdenDigitalRepository } from "./digital/infrastructure/persistence/PgEstadoOrdenDigitalRepository";
import { PgOrdenOffsetRepository } from "./offset/infrastructure/persistence/PgOrdenOffsetRepository";
import { PgEstadoOrdenOffsetRepository } from "./offset/infrastructure/persistence/PgEstadoOrdenOffsetRepository";
import { PgProductoDigitalRepository } from "./digital/infrastructure/persistence/PgProductoDigitalRepository";
import { PgProductoOffsetRepository } from "./offset/infrastructure/persistence/PgProductoOffsetRepository";
import { PgEjecucionEtapaRepository } from "./shared/infrastructure/persistence/PgEjecucionEtapaRepository";
import { PgOrdenLegacyRepository } from "./shared/infrastructure/persistence/PgOrdenLegacyRepository";
import { PgProduccionRepository } from "./shared/infrastructure/persistence/PgProduccionRepository";
import { PgQaGateRepository } from "./shared/infrastructure/persistence/PgQaGateRepository";
import { OrdenEmailService } from "./shared/infrastructure/services/OrdenEmailService";
import { OrdenPdfService } from "./shared/infrastructure/services/OrdenPdfService";
import { createOrdenesTrabajoModuleRoutes } from "./presentation/routes/ordenTrabajoModuleRoutes";
import type { OrdenesTrabajoRoutesDependencies } from "./presentation/routes/OrdenesTrabajoRouteDependencies";
import { OrdenTrabajoRouteUseCases } from "./shared/application/use-cases/OrdenTrabajoRouteUseCases";
import { CreateOrdenCompletaUseCase } from "./shared/application/use-cases/CreateOrdenCompletaUseCase";
import { UpdateOrdenCompletaUseCase } from "./shared/application/use-cases/UpdateOrdenCompletaUseCase";
import { GetOrdenByIdUseCase } from "./shared/application/use-cases/GetOrdenByIdUseCase";
import { DeleteOrdenUseCase } from "./shared/application/use-cases/DeleteOrdenUseCase";
import { AprobarArtesUseCase } from "./shared/application/use-cases/AprobarArtesUseCase";
import { EnviarProduccionUseCase } from "./shared/application/use-cases/EnviarProduccionUseCase";
import { CancelarProduccionUseCase } from "./shared/application/use-cases/CancelarProduccionUseCase";
import { GetDigitalEstadosUseCase } from "./digital/application/use-cases/GetDigitalEstadosUseCase";
import { CreateDetalleDigitalUseCase } from "./digital/application/use-cases/CreateDetalleDigitalUseCase";
import { GetDetalleDigitalUseCase } from "./digital/application/use-cases/GetDetalleDigitalUseCase";
import { CreateProductoDigitalUseCase } from "./digital/application/use-cases/CreateProductoDigitalUseCase";
import { GetProductosDigitalUseCase } from "./digital/application/use-cases/GetProductosDigitalUseCase";
import { ChangeDigitalEstadoUseCase } from "./digital/application/use-cases/ChangeDigitalEstadoUseCase";
import { GetDigitalEstadoHistorialUseCase } from "./digital/application/use-cases/GetDigitalEstadoHistorialUseCase";
import { CancelDigitalProduccionUseCase } from "./digital/application/use-cases/CancelDigitalProduccionUseCase";
import { GetOffsetEstadosUseCase } from "./offset/application/use-cases/GetOffsetEstadosUseCase";
import { CreateDetalleOffsetUseCase } from "./offset/application/use-cases/CreateDetalleOffsetUseCase";
import { GetDetalleOffsetUseCase } from "./offset/application/use-cases/GetDetalleOffsetUseCase";
import { CreateProductoOffsetUseCase } from "./offset/application/use-cases/CreateProductoOffsetUseCase";
import { GetProductosOffsetUseCase } from "./offset/application/use-cases/GetProductosOffsetUseCase";
import { ChangeOffsetEstadoUseCase } from "./offset/application/use-cases/ChangeOffsetEstadoUseCase";
import { GetOffsetEstadoHistorialUseCase } from "./offset/application/use-cases/GetOffsetEstadoHistorialUseCase";
import { CancelOffsetProduccionUseCase } from "./offset/application/use-cases/CancelOffsetProduccionUseCase";
import { CambiarEstadoProduccionUseCase } from "./shared/application/use-cases/CambiarEstadoProduccionUseCase";
import { SaveEjecucionUseCase } from "./shared/application/use-cases/SaveEjecucionUseCase";
import { OrdenTrabajoCoreController } from "./presentation/controllers/OrdenTrabajoCoreController";
import { OrdenTrabajoProductionController } from "./presentation/controllers/OrdenTrabajoProductionController";
import { OrdenDigitalController } from "./digital/presentation/controllers/OrdenDigitalController";
import { OrdenOffsetController } from "./offset/presentation/controllers/OrdenOffsetController";

export const createOrdenesTrabajoModule = (
  database: Database,
  cotizaciones: CotizacionesOrdenesApi,
  access: IdentityAccessApi,
) => {
  const repositories = {
    ordenRepo: new PgOrdenLegacyRepository(database),
    detalleDigital: new PgOrdenDigitalRepository(database),
    detalleOffset: new PgOrdenOffsetRepository(database),
    productoDigital: new PgProductoDigitalRepository(database),
    productoOffset: new PgProductoOffsetRepository(database),
    produccionRepo: new PgProduccionRepository(database),
    ejecucionRepo: new PgEjecucionEtapaRepository(database),
    qaRepo: new PgQaGateRepository(database),
    emailService: new OrdenEmailService(),
    pdfService: new OrdenPdfService(database),
    estadoDigital: new PgEstadoOrdenDigitalRepository(database),
    estadoOffset: new PgEstadoOrdenOffsetRepository(database),
    runInTransaction: <T>(operation: () => Promise<T>) => database.transaction(operation),
  };
  const useCases = new OrdenTrabajoRouteUseCases(repositories);
  const registrarHistorial = (
    tipo: "digital" | "offset",
    ordenId: number,
    estadoId: number,
    userId: number | null,
    nota: string | null,
  ) => useCases.registrarHistorial(tipo, ordenId, estadoId, userId, nota);
  const getTipoYEstado = (ordenId: number) => useCases.obtenerTipoYEstado(ordenId);
  const ensurePendienteDigital = () => useCases.asegurarEstadoPendienteDigital();
  const ensureCancelado = (tipo: "digital" | "offset") =>
    useCases.asegurarEstadoCancelado(tipo);
  const cancelarEnDB = (
    ordenId: number,
    estadoId: number,
    tipo: "digital" | "offset",
    motivo: string,
    userId: number | null,
  ) => useCases.cancelarOrden(ordenId, estadoId, tipo, motivo, userId);

  const dependencies: OrdenesTrabajoRoutesDependencies = {
    emailService: repositories.emailService,
    pdfService: repositories.pdfService,
    useCases,
    cases: {
      core: {
        create: new CreateOrdenCompletaUseCase({
          ordenRepo: repositories.ordenRepo,
          detalleDigitalRepo: repositories.detalleDigital,
          detalleOffsetRepo: repositories.detalleOffset,
          estadoDigitalRepo: repositories.estadoDigital,
          estadoOffsetRepo: repositories.estadoOffset,
          runInTransaction: repositories.runInTransaction,
          checkCotizacionExists: async (id) => (await cotizaciones.getDatosCotizacion(id)) !== null,
          linkPedidoToOrden: async (
            pedidoId,
            ordenId,
            numeroOrden,
            fechaAprobacion,
            fechaEntrega,
          ) => {
            const aprobacion =
              fechaAprobacion && /^\d{4}-\d{2}-\d{2}$/.test(String(fechaAprobacion))
                ? String(fechaAprobacion)
                : null;
            const entrega =
              fechaEntrega && /^\d{4}-\d{2}-\d{2}$/.test(String(fechaEntrega))
                ? String(fechaEntrega)
                : null;
            await useCases.vincularPedido(
              pedidoId,
              ordenId,
              numeroOrden,
              aprobacion,
              entrega,
            );
          },
        }),
        update: new UpdateOrdenCompletaUseCase({
          ordenRepo: repositories.ordenRepo,
          detalleDigitalRepo: repositories.detalleDigital,
          detalleOffsetRepo: repositories.detalleOffset,
          runInTransaction: repositories.runInTransaction,
        }),
        getById: new GetOrdenByIdUseCase({
          ordenRepo: repositories.ordenRepo,
          detalleDigitalRepo: repositories.detalleDigital,
          detalleOffsetRepo: repositories.detalleOffset,
          getTrazabilidadRaw: (ordenId) => useCases.obtenerTrazabilidadBase(ordenId),
        }),
        delete: new DeleteOrdenUseCase(repositories.ordenRepo),
        approveArtwork: new AprobarArtesUseCase(
          repositories.ordenRepo,
          async (ordenId, estadoId, userId, nota) => {
            const tipo = (await useCases.obtenerTipoOrden(ordenId) || "offset")
              .toLowerCase() as "digital" | "offset";
            await registrarHistorial(tipo, ordenId, estadoId, userId, nota);
          },
        ),
        sendToProduction: new EnviarProduccionUseCase({
          ordenRepo: repositories.ordenRepo,
          estadoDigitalRepo: repositories.estadoDigital,
          estadoOffsetRepo: repositories.estadoOffset,
          ensurePendienteDigital,
          registrarHistorial,
          getTipoYEstado,
        }),
        cancelProduction: new CancelarProduccionUseCase({
          ordenRepo: repositories.ordenRepo,
          ensureCancelado,
          getTipoYEstado,
          cancelarEnDB,
          registrarHistorial,
        }),
      },
      digital: {
        getStates: new GetDigitalEstadosUseCase(repositories.estadoDigital),
        createDetail: new CreateDetalleDigitalUseCase(repositories.detalleDigital),
        getDetail: new GetDetalleDigitalUseCase(repositories.detalleDigital),
        createProduct: new CreateProductoDigitalUseCase(repositories.productoDigital),
        getProducts: new GetProductosDigitalUseCase(repositories.productoDigital),
        changeState: new ChangeDigitalEstadoUseCase(repositories.estadoDigital),
        getStateHistory: new GetDigitalEstadoHistorialUseCase(repositories.estadoDigital),
        cancelProduction: new CancelDigitalProduccionUseCase(repositories.estadoDigital),
      },
      offset: {
        getStates: new GetOffsetEstadosUseCase(repositories.estadoOffset),
        createDetail: new CreateDetalleOffsetUseCase(repositories.detalleOffset),
        getDetail: new GetDetalleOffsetUseCase(repositories.detalleOffset),
        createProduct: new CreateProductoOffsetUseCase(repositories.productoOffset),
        getProducts: new GetProductosOffsetUseCase(repositories.productoOffset),
        changeState: new ChangeOffsetEstadoUseCase(repositories.estadoOffset),
        getStateHistory: new GetOffsetEstadoHistorialUseCase(repositories.estadoOffset),
        cancelProduction: new CancelOffsetProduccionUseCase(repositories.estadoOffset),
      },
      production: {
        changeState: new CambiarEstadoProduccionUseCase({
          estadoDigitalRepo: repositories.estadoDigital,
          estadoOffsetRepo: repositories.estadoOffset,
          getTipoOrden: (id) => useCases.obtenerTipoOrden(id),
          updateEstadoOrden: (id, estadoId, isDigital) =>
            useCases.actualizarEstadoOrden(id, estadoId, isDigital),
          updateResponsablesOffset: (id, campos) =>
            useCases.actualizarResponsablesOffset(id, campos),
          registrarHistorial,
        }),
        saveExecution: new SaveEjecucionUseCase(repositories.ejecucionRepo),
      },
    },
  };
  const controllers = {
    core: new OrdenTrabajoCoreController(cotizaciones, dependencies),
    production: new OrdenTrabajoProductionController(dependencies),
    digital: new OrdenDigitalController(dependencies),
    offset: new OrdenOffsetController(dependencies),
  };

  return {
    routes: createOrdenesTrabajoModuleRoutes(access, controllers),
  };
};
