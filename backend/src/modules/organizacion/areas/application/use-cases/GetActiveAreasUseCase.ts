import { AreaRepository } from "../../domain/repositories/AreaRepository";

export class GetActiveAreasUseCase {
  constructor(private readonly areaRepository: AreaRepository) {}

  async execute() {
    return this.areaRepository.findActive();
  }
}
