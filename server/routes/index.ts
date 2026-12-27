import { Router } from "express";
import healthRoutes from "./health.routes.ts";
import simulationRoutes from "./simulation.routes.ts";
import voterRoutes from "./voter.routes.ts";
import timelineRoutes from "./timeline.routes.ts";
import intelligenceRoutes from "./intelligence.routes.ts";

const apiRouter = Router();

apiRouter.use(healthRoutes);
apiRouter.use(simulationRoutes);
apiRouter.use(voterRoutes);
apiRouter.use(timelineRoutes);
apiRouter.use(intelligenceRoutes);

export default apiRouter;
