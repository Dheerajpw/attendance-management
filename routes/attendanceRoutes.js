const express = require("express");

const router = express.Router();

const {
    getStudentsByDate,
    markAttendance,
    getAttendanceReport
} = require("../controllers/attendanceController");


// Search students by date
router.get("/students", getStudentsByDate);


// Mark attendance
router.post("/mark", markAttendance);


// Fetch attendance report
router.get("/report", getAttendanceReport);


module.exports = router;