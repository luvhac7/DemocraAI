import { Router } from "express";
import { refreshIntelligenceFeed } from "../services/intelligence.service.ts";

const router = Router();

router.post("/intelligence/refresh", (_req, res) => {
  res.json(refreshIntelligenceFeed());
});

export default router;
