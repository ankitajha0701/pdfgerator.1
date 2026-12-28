
import { Router, Request, Response } from "express";
import mongoose from "mongoose";
import { ResearchReportModel } from "../models/Report";

const router = Router();

// GET ALL REPORTS
router.get("/", async (_req: Request, res: Response) => {
  try {
    const reports = await ResearchReportModel.find()
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json(reports);
  } catch (error) {
    console.error("GET reports error:", error);

    return res.status(500).json({
      message: "Failed to fetch reports",
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

// GET SINGLE REPORT
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid report ID" });
    }

    const report = await ResearchReportModel.findById(id).lean();

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    return res.status(200).json(report);
  } catch (error) {
    console.error("GET single report error:", error);

    return res.status(500).json({
      message: "Failed to fetch report",
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

// CREATE REPORT
router.post("/", async (req: Request, res: Response) => {
  try {
    const { id, _id, ...payload } = req.body;

    const report = await ResearchReportModel.create(payload);

    return res.status(201).json(report);
  } catch (error: any) {
    console.error("POST report error:", error);

    return res.status(400).json({
      message: error.message || "Failed to create report",
    });
  }
});

// UPDATE REPORT
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid report ID" });
    }

    const { _id, id: bodyId, ...payload } = req.body;

    const updatedReport = await ResearchReportModel.findByIdAndUpdate(
      id,
      { $set: payload },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedReport) {
      return res.status(404).json({ message: "Report not found" });
    }

    return res.status(200).json(updatedReport);
  } catch (error: any) {
    console.error("PUT report error:", error);

    return res.status(400).json({
      message: error.message || "Failed to update report",
    });
  }
});

// DELETE REPORT
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid report ID" });
    }

    const deletedReport = await ResearchReportModel.findByIdAndDelete(id);

    if (!deletedReport) {
      return res.status(404).json({ message: "Report not found" });
    }

    return res.status(200).json({
      message: "Report deleted successfully",
    });
  } catch (error) {
    console.error("DELETE report error:", error);

    return res.status(500).json({
      message: "Failed to delete report",
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
