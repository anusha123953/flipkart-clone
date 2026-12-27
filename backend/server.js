
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

<<<<<<< HEAD
// Load environment variables
dotenv.config({ path: path.join(__dirname, ".env") });
=======
// Load environment variables from backend/.env
dotenv.config({
    path: path.join(__dirname, ".env")
});
>>>>>>> 841654c (Day 82: Update Flipkart clone authentication)

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Flipkart Clone Backend is Running!"
    });
});

// API routes
app.use("/api/products", require("./routes/productRoutes"));

// Authentication routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log("Server running on http://localhost:" + PORT);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
