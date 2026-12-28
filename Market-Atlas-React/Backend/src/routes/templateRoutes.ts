
import { Router } from "express";
import mongoose from "mongoose";
import { TemplateModel } from "../models/Template";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const templates = await TemplateModel.find()
      .sort({ updatedAt: -1 })
      .lean();

    res.json(templates);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch templates" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid template ID" });
    }

    const template = await TemplateModel.findById(req.params.id);

    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }

    res.json(template);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch template" });
  }
});

router.post("/", async (req, res) => {
  try {
    const template = await TemplateModel.create(req.body);
    res.status(201).json(template);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Failed to create template" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid template ID" });
    }

    const { _id, id, __v, createdAt, updatedAt, ...data } = req.body;

    const template = await TemplateModel.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }

    res.json(template);
  } catch (error) {
    res.status(400).json({ error: "Failed to update template" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid template ID" });
    }

    const template = await TemplateModel.findByIdAndDelete(
      req.params.id
    );

    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete template" });
  }
});

export default router;