import { Router } from "express";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", message: "DemocraAI Server is running" });
});

export default router;
