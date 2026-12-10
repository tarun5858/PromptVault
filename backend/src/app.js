import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import promptRoutes from './routes/prompt.routes.js'
import searchRoutes from './routes/searchRoutes.js'
import collectionRoutes from './routes/collectionroutes.js'
import analyticsRoutes from './routes/analytics.routes.js'
const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/prompts',promptRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/collections', collectionRoutes);
app.use('/api/v1/analytics',analyticsRoutes)
export default app;