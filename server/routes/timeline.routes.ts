import { Router } from "express";
import { getElectionTimeline } from "../services/timeline.service.ts";

const router = Router();

router.get("/timeline", (_req, res) => {
  res.json(getElectionTimeline());
});

export default router;
