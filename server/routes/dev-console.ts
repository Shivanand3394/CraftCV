import express from "express";
import { loadDevConsoleContext } from "../services/dev-console/contextLoader";
import { investigateActiveTask, proposePatchForActiveTask } from "../services/dev-console/orchestrator";

const router = express.Router();

router.get("/context", (_req, res) => {
  const context = loadDevConsoleContext();
  res.json(context);
});

router.post("/investigate", (_req, res) => {
  const result = investigateActiveTask();
  res.json(result);
});

router.post("/propose-patch", (req, res) => {
  const observedBehavior =
    typeof req.body?.observedBehavior === "string" ? req.body.observedBehavior : undefined;

  const result = proposePatchForActiveTask(observedBehavior);
  res.json(result);
});

export default router;