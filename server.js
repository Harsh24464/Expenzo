const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const colors = require("colors");
const connectDB = require("./config/connectDb");

// Load env
dotenv.config();

// Connect to DB
connectDB();

// Initialize app
const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

// Routes
app.use("/api/v1/transaction", require("./routes/transactionRoutes"));
app.use("/api/v1/user", require("./routes/userRoutes"));
app.use("/api/v1/budget", require("./routes/budgetRoutes"));
app.use("/api/v1/notification", require("./routes/notificationRoutes"));
app.use("/api/v1/insight", require("./routes/insightRoutes"));
app.use("/api/v1/export", require("./routes/exportRoutes"));
app.use("/api/v1/currency", require("./routes/currencyRoutes"));
app.use("/api/v1/category", require("./routes/categoryRoutes"));
app.use("/api/v1/template", require("./routes/templateRoutes"));
app.use("/api/v1/goal", require("./routes/goalRoutes"));
app.use("/api/v1/achievement", require("./routes/achievementRoutes"));

// Default route
app.get("/", (req, res) => res.send("Expenzo API running"));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: "API not found" }));

// Error middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: err.message });
});

// Port
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`.bgCyan.white));
