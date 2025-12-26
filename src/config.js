const mongoose = require("mongoose");
require("dotenv").config;
const connect = mongoose.connect(
  "mongodb+srv://admin:admin@users.iyb5xs4.mongodb.net/?appName=users"
);

// check database connection

connect
  .then(() => {
    console.log("Database Connected");
  })
  .catch((error) => {
    console.log("Database Error", error);
  });

//Create Schema

const loginSchema = new mongoose.Schema({
  username: { type: String, require: true },
  password: { type: String, require: true },
});

const collection = new mongoose.model("users", loginSchema);
module.exports = collection;
