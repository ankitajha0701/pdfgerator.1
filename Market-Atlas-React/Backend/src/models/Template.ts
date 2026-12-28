
import mongoose, { Schema, Document } from "mongoose";

export interface ITemplate extends Document {
  name: string;
  description: string;
  status: "Active" | "Inactive";
  pages: string;
  html: string;
  css: string;
}

const TemplateSchema = new Schema<ITemplate>(
  {
    name: { type: String, default: "Untitled Template" },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    pages: { type: String, default: "0" },
    html: { type: String, default: "" },
    css: { type: String, default: "" },
  },
  { timestamps: true }
);

export const TemplateModel =
  mongoose.models.Template ||
  mongoose.model<ITemplate>("Template", TemplateSchema);
