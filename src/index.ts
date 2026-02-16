import express from "express";
import { resourcesRouter } from "./routes/resources.js";
import { authRouter } from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();
const HOST = process.env.HOST ?? "http://localhost";
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.use("/auth", authRouter);
app.use("/resources", requireAuth, resourcesRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Server listening on ${HOST}:${PORT}`);
});
