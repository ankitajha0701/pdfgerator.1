// Order and names of the builder steps.
import {
  Activity,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  FileChartColumnIncreasing,
  FileText,
  Globe2,
  Layers3,
  Palette,
  Table2,
  type LucideIcon,
} from "lucide-react";
import { type BuilderStep } from "@/types";

export const builderSteps: { id: BuilderStep; label: string; icon: LucideIcon }[] = [
  { id: "details", label: "Report details", icon: FileText },
  { id: "segments", label: "Segments", icon: Layers3 },
  { id: "geography", label: "Regions & countries", icon: Globe2 },
  { id: "market-data", label: "Market data", icon: Activity },
  { id: "content", label: "Report sections", icon: BookOpen },
  { id: "companies", label: "Company profiles", icon: BriefcaseBusiness },
  { id: "tables", label: "Tables", icon: Table2 },
  { id: "charts", label: "Charts", icon: BarChart3 },
  { id: "style", label: "Fonts & colors", icon: Palette },
  { id: "preview", label: "Preview & export", icon: FileChartColumnIncreasing },
];
