import express from "express";
import fs from "fs";
import path from "path";
import { loadDevConsoleContext } from "../services/dev-console/contextLoader";
import { investigateActiveTask, proposePatchForActiveTask } from "../services/dev-console/orchestrator";

const router = express.Router();

router.get("/context", (_req, res) => {
  const context = loadDevConsoleContext();
  res.json(context);
});

router.post("/investigate", async (_req, res) => {
  try {
    const result = await investigateActiveTask();
    res.json(result);
  } catch (error: any) {
    res.status(500).json({
      message: error?.message || "Failed to investigate active task.",
    });
  }
});

router.post("/propose-patch", async (req, res) => {
  try {
    const observedBehavior =
      typeof req.body?.observedBehavior === "string" ? req.body.observedBehavior : undefined;

    const result = await proposePatchForActiveTask(observedBehavior);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({
      message: error?.message || "Failed to propose patch.",
    });
  }
});

router.post("/revise-patch", async (req, res) => {
  try {
    const revisionNotes =
      typeof req.body?.revisionNotes === "string" ? req.body.revisionNotes : "";

    const result = await proposePatchForActiveTask(undefined, revisionNotes);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({
      message: error?.message || "Failed to revise patch.",
    });
  }
});

router.post("/apply-patch", async (req, res) => {
  try {
    const proposedChanges = Array.isArray(req.body?.proposedChanges)
      ? req.body.proposedChanges
      : [];

    const filesChanged: string[] = [];

    for (const change of proposedChanges) {
      if (!change?.file || typeof change.patch !== "string") continue;

      const filePath = path.resolve(change.file);
      fs.writeFileSync(filePath, change.patch, "utf8");
      filesChanged.push(change.file);
    }

    res.json({
      message: "Patch applied successfully.",
      filesChanged,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error?.message || "Failed to apply patch.",
    });
  }
});

export default router;