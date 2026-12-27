import { Router } from "express";
import healthRoutes from "./health.routes";
import simulationRoutes from "./simulation.routes";
import voterRoutes from "./voter.routes";
import timelineRoutes from "./timeline.routes";
import intelligenceRoutes from "./intelligence.routes";

const apiRouter = Router();

apiRouter.use(healthRoutes);
apiRouter.use(simulationRoutes);
apiRouter.use(voterRoutes);
apiRouter.use(timelineRoutes);
apiRouter.use(intelligenceRoutes);

export default apiRouter;
