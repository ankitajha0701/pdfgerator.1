
import "dotenv/config";

import express, { Request, Response } from "express";
import cors from "cors";
import dns from "dns";

import connectDB from "./config/db";
import reportsRouter from "./routes/reportRoutes";
import templateRouter from "./routes/templateRoutes";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://your-site.netlify.app",
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));

app.get("/", (_req: Request, res: Response) => {
  res.send("Market Atlas Backend Running");
});

app.use("/api/reports", reportsRouter);
app.use("/api/templates", templateRouter);

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
