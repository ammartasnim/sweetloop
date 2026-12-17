import express from "express";
import cors from "cors";
import menuRoutes from "./routes/menuRoutes.js";
import agentRoutes from "./routes/agentRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import quoteRoutes from "./routes/quoteRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

// Everything business-related goes through the ESB. No direct calls to
// Warehouse, Staffing or the recipe service from this consumer.
app.use("/api", menuRoutes);
app.use("/api", agentRoutes);
app.use("/api", staffRoutes);
app.use("/api", orderRoutes);
app.use("/api", quoteRoutes);

export default app;
