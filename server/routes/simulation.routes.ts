import { Router } from "express";
import { runElectionSimulation } from "../services/simulation.service.js";

const router = Router();

router.post("/simulate", (req, res) => {
  if (!req.body || !Array.isArray(req.body.candidates) || req.body.candidates.length === 0) {
    res.status(400).json({ error: "candidates must be a non-empty array" });
    return;
  }

  const result = runElectionSimulation(req.body);
  res.json(result);
});

export default router;
