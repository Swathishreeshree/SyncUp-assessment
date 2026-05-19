const express = require("express");
const mongoose = require("mongoose");
const Feed = require("./models/Feed");
const cors = require("cors");
require("dotenv").config();

const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http, {
  cors: {
    origin: "*",
  },
});

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((error) => {
    console.log(error);
  });

// GET API
app.get("/feed", async (req, res) => {
  try {
    const feeds = await Feed.find();

    res.json(feeds);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// POST API
app.post("/feed", async (req, res) => {
  try {
    const newFeed = new Feed({
      message: req.body.message,
    });

    await newFeed.save();

    io.emit("newFeed", newFeed);

    res.json({
      message: "Feed saved successfully",
      data: newFeed,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// DELETE API
app.delete("/feed/:id", async (req, res) => {
  try {
    await Feed.findByIdAndDelete(req.params.id);

    res.json({
      message: "Feed deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});
http.listen(5000, () => {
  console.log("Server started on port 5000");
});
