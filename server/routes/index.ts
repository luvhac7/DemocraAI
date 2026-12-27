import { Router } from "express";
import healthRoutes from "./health.routes.js";
import simulationRoutes from "./simulation.routes.js";
import voterRoutes from "./voter.routes.js";
import timelineRoutes from "./timeline.routes.js";
import intelligenceRoutes from "./intelligence.routes.js";

const apiRouter = Router();

apiRouter.use(healthRoutes);
apiRouter.use(simulationRoutes);
apiRouter.use(voterRoutes);
apiRouter.use(timelineRoutes);
apiRouter.use(intelligenceRoutes);

export default apiRouter;
