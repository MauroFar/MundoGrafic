import { AnnouncementApplicationService } from "./application/AnnouncementApplicationService";
import { createAnnouncementRoutes } from "./presentation/announcementRoutes";

export const createAnnouncementModule = () => {
  const service = new AnnouncementApplicationService();
  return { routes: createAnnouncementRoutes(service) };
};
