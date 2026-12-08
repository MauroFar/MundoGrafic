import { AreaRepository } from "../../domain/repositories/AreaRepository";

export class GetAllAreasUseCase {
  constructor(private readonly areaRepository: AreaRepository) {}

  async execute() {
    return this.areaRepository.findAll();
  }
}
