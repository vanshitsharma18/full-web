// Import required packages
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Create express app
const app = express();

// Middlewares
app.use(cors());          // Allow frontend requests
app.use(express.json());  // Read JSON data from frontend

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/simpleDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Error:", err));


// Create User Schema (data structure)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
});

// Create User Model (collection in MongoDB)
const User = mongoose.model("User", userSchema);


// ================= ROUTES =================

// Test route (to check server is working)
app.get("/", (req, res) => {
  res.send("Backend is running");
});


// ➤ Add new user (POST)
app.post("/users", async (req, res) => {
  try {
    const user = new User(req.body); // create user from frontend data
    await user.save();               // save to database
    res.send(user);                  // send saved user back
  } catch (error) {
    res.status(500).send("Error saving user");
  }
});


// ➤ Get all users (GET)
app.get("/users", async (req, res) => {
  try {
    const users = await User.find(); // fetch all users
    res.send(users);                 // send to frontend
  } catch (error) {
    res.status(500).send("Error fetching users");
  }
});


// Start server on port 5000
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
