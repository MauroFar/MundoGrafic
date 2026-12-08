import type { CreateOrdenCompletaUseCase } from "../../shared/application/use-cases/CreateOrdenCompletaUseCase";
import type { UpdateOrdenCompletaUseCase } from "../../shared/application/use-cases/UpdateOrdenCompletaUseCase";
import type { GetOrdenByIdUseCase } from "../../shared/application/use-cases/GetOrdenByIdUseCase";
import type { DeleteOrdenUseCase } from "../../shared/application/use-cases/DeleteOrdenUseCase";
import type { AprobarArtesUseCase } from "../../shared/application/use-cases/AprobarArtesUseCase";
import type { EnviarProduccionUseCase } from "../../shared/application/use-cases/EnviarProduccionUseCase";
import type { CancelarProduccionUseCase } from "../../shared/application/use-cases/CancelarProduccionUseCase";
import type { OrdenTrabajoRouteUseCases } from "../../shared/application/use-cases/OrdenTrabajoRouteUseCases";
import type { GetDigitalEstadosUseCase } from "../../digital/application/use-cases/GetDigitalEstadosUseCase";
import type { CreateDetalleDigitalUseCase } from "../../digital/application/use-cases/CreateDetalleDigitalUseCase";
import type { GetDetalleDigitalUseCase } from "../../digital/application/use-cases/GetDetalleDigitalUseCase";
import type { CreateProductoDigitalUseCase } from "../../digital/application/use-cases/CreateProductoDigitalUseCase";
import type { GetProductosDigitalUseCase } from "../../digital/application/use-cases/GetProductosDigitalUseCase";
import type { ChangeDigitalEstadoUseCase } from "../../digital/application/use-cases/ChangeDigitalEstadoUseCase";
import type { GetDigitalEstadoHistorialUseCase } from "../../digital/application/use-cases/GetDigitalEstadoHistorialUseCase";
import type { CancelDigitalProduccionUseCase } from "../../digital/application/use-cases/CancelDigitalProduccionUseCase";
import type { GetOffsetEstadosUseCase } from "../../offset/application/use-cases/GetOffsetEstadosUseCase";
import type { CreateDetalleOffsetUseCase } from "../../offset/application/use-cases/CreateDetalleOffsetUseCase";
import type { GetDetalleOffsetUseCase } from "../../offset/application/use-cases/GetDetalleOffsetUseCase";
import type { CreateProductoOffsetUseCase } from "../../offset/application/use-cases/CreateProductoOffsetUseCase";
import type { GetProductosOffsetUseCase } from "../../offset/application/use-cases/GetProductosOffsetUseCase";
import type { ChangeOffsetEstadoUseCase } from "../../offset/application/use-cases/ChangeOffsetEstadoUseCase";
import type { GetOffsetEstadoHistorialUseCase } from "../../offset/application/use-cases/GetOffsetEstadoHistorialUseCase";
import type { CancelOffsetProduccionUseCase } from "../../offset/application/use-cases/CancelOffsetProduccionUseCase";
import type { CambiarEstadoProduccionUseCase } from "../../shared/application/use-cases/CambiarEstadoProduccionUseCase";
import type { SaveEjecucionUseCase } from "../../shared/application/use-cases/SaveEjecucionUseCase";
import type { OrdenEmailSender, OrdenPdfGenerator } from "../../shared/application/ports/OrdenTrabajoServices";

type Executes<T> = T extends { execute: (...args: infer Args) => infer Result }
  ? { execute: (...args: Args) => Result }
  : never;

export interface OrdenesTrabajoRoutesDependencies {
  emailService: OrdenEmailSender;
  pdfService: OrdenPdfGenerator;
  useCases: OrdenTrabajoRouteUseCases;
  cases: {
    core: {
      create: Executes<CreateOrdenCompletaUseCase>;
      update: Executes<UpdateOrdenCompletaUseCase>;
      getById: Executes<GetOrdenByIdUseCase>;
      delete: Executes<DeleteOrdenUseCase>;
      approveArtwork: Executes<AprobarArtesUseCase>;
      sendToProduction: Executes<EnviarProduccionUseCase>;
      cancelProduction: Executes<CancelarProduccionUseCase>;
    };
    digital: {
      getStates: Executes<GetDigitalEstadosUseCase>;
      createDetail: Executes<CreateDetalleDigitalUseCase>;
      getDetail: Executes<GetDetalleDigitalUseCase>;
      createProduct: Executes<CreateProductoDigitalUseCase>;
      getProducts: Executes<GetProductosDigitalUseCase>;
      changeState: Executes<ChangeDigitalEstadoUseCase>;
      getStateHistory: Executes<GetDigitalEstadoHistorialUseCase>;
      cancelProduction: Executes<CancelDigitalProduccionUseCase>;
    };
    offset: {
      getStates: Executes<GetOffsetEstadosUseCase>;
      createDetail: Executes<CreateDetalleOffsetUseCase>;
      getDetail: Executes<GetDetalleOffsetUseCase>;
      createProduct: Executes<CreateProductoOffsetUseCase>;
      getProducts: Executes<GetProductosOffsetUseCase>;
      changeState: Executes<ChangeOffsetEstadoUseCase>;
      getStateHistory: Executes<GetOffsetEstadoHistorialUseCase>;
      cancelProduction: Executes<CancelOffsetProduccionUseCase>;
    };
    production: {
      changeState: Executes<CambiarEstadoProduccionUseCase>;
      saveExecution: Executes<SaveEjecucionUseCase>;
    };
  };
}
