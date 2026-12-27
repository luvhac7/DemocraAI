import { Router } from "express";
import { refreshIntelligenceFeed } from "../services/intelligence.service";

const router = Router();

router.post("/intelligence/refresh", (_req, res) => {
  res.json(refreshIntelligenceFeed());
});

export default router;
