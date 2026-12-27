import { Router } from "express";
import { runElectionSimulation } from "../services/simulation.service.ts";

const router = Router();

router.post("/simulate", (req, res) => {
  const result = runElectionSimulation(req.body);
  res.json(result);
});

export default router;
