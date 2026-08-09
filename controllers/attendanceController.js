const db = require("../config/db");

// ==========================================
// GET STUDENTS BY DATE
// ==========================================

const getStudentsByDate = (req, res) => {
    const { date } = req.query;

    if (!date) {
        return res.status(400).json({
            message: "Date is required"
        });
    }

    const sql = `
        SELECT
            s.student_id,
            s.student_name,
            a.status
        FROM students s
        LEFT JOIN attendance a
            ON s.student_id = a.student_id
            AND a.attendance_date = ?
        ORDER BY s.student_id
    `;

    db.query(sql, [date], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch students",
                error: err.message
            });
        }

        res.status(200).json({
            date: date,
            students: results
        });
    });
};


// ==========================================
// MARK ATTENDANCE
// ==========================================

const markAttendance = (req, res) => {
    const { attendance_date, attendance } = req.body;

    if (!attendance_date || !attendance) {
        return res.status(400).json({
            message: "Date and attendance are required"
        });
    }

    if (!Array.isArray(attendance) || attendance.length === 0) {
        return res.status(400).json({
            message: "Attendance must contain student records"
        });
    }

    const values = attendance.map((student) => [
        student.student_id,
        attendance_date,
        student.status
    ]);

    const sql = `
        INSERT INTO attendance
        (student_id, attendance_date, status)
        VALUES ?
    `;

    db.query(sql, [values], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to mark attendance",
                error: err.message
            });
        }

        res.status(201).json({
            message: "Attendance marked successfully",
            recordsInserted: result.affectedRows
        });
    });
};


// ==========================================
// GET ATTENDANCE REPORT
// ==========================================

const getAttendanceReport = (req, res) => {

    const sql = `
        SELECT
            s.student_id,
            s.student_name,

            COUNT(a.attendance_id) AS total_days,

            SUM(
                CASE
                    WHEN a.status = 'Present' THEN 1
                    ELSE 0
                END
            ) AS present_days,

            SUM(
                CASE
                    WHEN a.status = 'Absent' THEN 1
                    ELSE 0
                END
            ) AS absent_days,

            ROUND(
                (
                    SUM(
                        CASE
                            WHEN a.status = 'Present' THEN 1
                            ELSE 0
                        END
                    ) / NULLIF(COUNT(a.attendance_id), 0)
                ) * 100,
                2
            ) AS attendance_percentage

        FROM students s

        LEFT JOIN attendance a
            ON s.student_id = a.student_id

        GROUP BY
            s.student_id,
            s.student_name

        ORDER BY
            s.student_id
    `;

    db.query(sql, (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Failed to fetch attendance report",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Attendance report fetched successfully",
            report: results
        });
    });
};


// ==========================================
// EXPORT
// ==========================================

module.exports = {
    getStudentsByDate,
    markAttendance,
    getAttendanceReport
};