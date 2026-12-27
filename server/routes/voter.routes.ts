import { Router } from "express";
import { getVoterGuidance } from "../services/voter.service.ts";

const router = Router();

router.get("/voter-info", (_req, res) => {
  res.json(getVoterGuidance());
});

export default router;
