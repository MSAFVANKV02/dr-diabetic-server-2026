import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import path from "path";
import connectDB from "./connection/db.js";
import routes from "./routes/index.js";
import { controllerHandleError } from "./errors/controllerErrorHandler.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5001;

app.use(cookieParser());

// app.use(cors());
app.use(
  cors({
    origin: "http://localhost:8081",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(bodyParser.json());

// =====================================================
// ================= STATIC FILES ======================
// =====================================================

app.use("/public", express.static(path.join(process.cwd(), "public")));

// =====================================================
// ================= SERVER START ======================
// =====================================================

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is working",
  });
});

app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.originalUrl);
  next();
});

app.use("/api", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api", routes);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.log("ERROR MIDDLEWARE:", err);

  controllerHandleError(err, res);
});

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
// const server = app.listen(Number(PORT), "127.0.0.1", () => {
//   console.log(`🚀 Server running at http://127.0.0.1:${PORT}`);
// });

process.on("unhandledRejection", (error: any) => {
  console.log(`Error: ${error.message}`);

  server.close(() => {
    process.exit(1);
  });
});

// =====================================================
// ================= DATABASE ==========================
// =====================================================

connectDB();
