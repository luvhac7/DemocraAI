import { Router } from "express";
import { getVoterGuidance } from "../services/voter.service.js";

const router = Router();

router.get("/voter-info", (_req, res) => {
  res.json(getVoterGuidance());
});

export default router;
