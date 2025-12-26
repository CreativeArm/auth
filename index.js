const express = require("express");
const path = require("path");
const bcrypt = require("bcrypt");
const collection = require("./src/config");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const verifyJWT = require("./middleware/verifyJWT");

require("dotenv").config();
const app = express();

//Use EJS as veiw engine

app.set("view engine", "ejs");
app.set("views", "views");

// convert data to json
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

//static file
app.use(express.static("public"));

//render login page
app.get("/", (req, res) => {
  res.render("login");
});

//render signup page
app.get("/signup", (req, res) => {
  res.render("signup");
});
//render dashbord page
app.get("/dashboard", verifyJWT, (req, res) => {
  res.render("dashboard", { user: req.user });
});

// Register user
app.post("/signup", async (req, res) => {
  try {
    const { username, password } = req.body;

    const existingUser = await collection.findOne({ username });
    if (existingUser) {
      return res.send(
        "User already exists. Please choose a different username"
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = {
      username,
      password: hashedPassword,
    };

    await collection.insertOne(userData);

    res.redirect("/dashboard");
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong");
  }
});
// Login user
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "All fields are mandatory" });
    }

    const user = await collection.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const accessToken = jwt.sign(
      {
        user: {
          username: user.username,
          id: user._id,
        },
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "20m" }
    );
    res
      .cookie("token", accessToken, {
        httpOnly: true,
        sameSite: "strict",
      })
      .redirect("/dashboard");
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong" });
  }
});

//logout route

app.post("/logout", (req, res) => {
  res.clearCookie("token").redirect("/");
});

const port = 4000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
