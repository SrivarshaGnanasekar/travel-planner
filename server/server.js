require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const uploadRoutes =require("./routes/uploadRoutes");
const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/trips", require("./routes/tripRoutes"));
app.use(
"/api/upload",
uploadRoutes
);
app.use(
"/uploads",
express.static("uploads")
);
app.get("/", (req, res) => {
  res.send("Travel Planner API Running");
});

app.listen(5000, () =>
  console.log("Server running")
);