const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const { connectDB } = require("./config/db");

const schoolRoutes = require("./routes/schools");
const termRoutes = require("./routes/terms");
const userRoutes = require("./routes/users");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use("/api/users", userRoutes);
app.use("/api/schools", schoolRoutes);
app.use("/api/terms", termRoutes);
connectDB();

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
