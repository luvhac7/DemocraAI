import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { env } from "./config/env.ts";
import apiRouter from "./routes/index.ts";

async function startServer() {
  const app = express();

  app.use(express.json());
  app.use("/api", apiRouter);

  if (!env.isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(env.PORT, env.HOST, () => {
    console.log(`Server running on http://localhost:${env.PORT}`);
  });
}

startServer();
