// // Backend/server.js
// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");

// const app = express();

// // Middleware
// app.use(express.json());
// app.use(cors({ origin: "*" }));

// // Routes
// const membersRoutes = require("./routes/members");
// app.use("/members", membersRoutes);

// // Root health
// app.get("/", (req, res) => res.send("Server running"));

// // Server start
// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
const { connectDB, sequelize } = require("./config/sequelize");
const User = require("./models/User");

(async () => {
  await connectDB();
  await sequelize.sync(); // creates tables if they don't exist
})();
