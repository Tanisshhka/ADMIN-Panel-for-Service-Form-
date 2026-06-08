import express from "express";
import cors from "cors";
import "./db.js";
import apiRouter from "./routes/index.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", apiRouter);

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "SQL-backed API running", version: "1.0.0" });
});

export default app;
