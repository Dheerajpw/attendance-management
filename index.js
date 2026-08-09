const express = require("express");
const db = require("./config/db");

const attendanceRoutes = require("./routes/attendanceRoutes");

const app = express();


// Middleware
app.use(express.json());

app.use(express.static("public"));


// Attendance routes
app.use("/attendance", attendanceRoutes);


// Home route
app.get("/", (req, res) => {
    res.send("Attendance Management System");
});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});