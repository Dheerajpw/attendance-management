const dateInput = document.getElementById("attendanceDate");
const searchBtn = document.getElementById("searchBtn");
const studentsSection = document.getElementById("studentsSection");
const studentsList = document.getElementById("studentsList");
const markAttendanceBtn = document.getElementById("markAttendanceBtn");

const attendanceResult = document.getElementById("attendanceResult");
const markedList = document.getElementById("markedList");

const reportBtn = document.getElementById("reportBtn");
const reportList = document.getElementById("reportList");

let students = [];


// ==========================================
// SEARCH STUDENTS
// ==========================================

searchBtn.addEventListener("click", async () => {

    const date = dateInput.value;

    if (!date) {
        alert("Please select a date");
        return;
    }

    try {

        const response = await fetch(
            `/attendance/students?date=${date}`
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        students = data.students;

        displayStudents(students);

    } catch (error) {

        console.error(error);

        alert("Failed to fetch students");
    }
});


// ==========================================
// DISPLAY STUDENTS
// ==========================================

function displayStudents(students) {

    studentsList.innerHTML = "";

    studentsSection.style.display = "block";

    students.forEach((student) => {

        const row = document.createElement("div");

        row.className = "student-row";

        row.innerHTML = `
            <span class="student-name">
                ${student.student_name}
            </span>

            <div class="attendance-options">

                <label>
                    <input
                        type="radio"
                        name="attendance-${student.student_id}"
                        value="Present"
                    >
                    Present
                </label>

                <label>
                    <input
                        type="radio"
                        name="attendance-${student.student_id}"
                        value="Absent"
                    >
                    Absent
                </label>

            </div>
        `;

        studentsList.appendChild(row);
    });
}


// ==========================================
// MARK ATTENDANCE
// ==========================================

markAttendanceBtn.addEventListener("click", async () => {

    const date = dateInput.value;

    if (!date) {
        alert("Please select a date");
        return;
    }

    const attendance = [];

    for (const student of students) {

        const selected = document.querySelector(
            `input[name="attendance-${student.student_id}"]:checked`
        );

        if (!selected) {
            alert(
                `Please mark attendance for ${student.student_name}`
            );
            return;
        }

        attendance.push({
            student_id: student.student_id,
            status: selected.value
        });
    }


    try {

        const response = await fetch("/attendance/mark", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                attendance_date: date,
                attendance: attendance
            })

        });


        const data = await response.json();


        if (!response.ok) {

            alert(data.message);

            return;
        }


        alert("Attendance marked successfully!");

        displayMarkedAttendance(attendance);

    } catch (error) {

        console.error(error);

        alert("Failed to mark attendance");
    }

});


// ==========================================
// DISPLAY MARKED ATTENDANCE
// ==========================================

function displayMarkedAttendance(attendance) {

    markedList.innerHTML = "";

    attendanceResult.style.display = "block";


    attendance.forEach((record) => {

        const student = students.find(
            (s) => s.student_id === record.student_id
        );

        const item = document.createElement("div");

        item.classList.add("marked-item");


        if (record.status === "Present") {

            item.classList.add("present");

            item.innerHTML = `
                <span>
                    ${student.student_name}
                </span>

                <strong>
                    ✓ Present
                </strong>
            `;

        } else {

            item.classList.add("absent");

            item.innerHTML = `
                <span>
                    ${student.student_name}
                </span>

                <strong>
                    ✗ Absent
                </strong>
            `;
        }


        markedList.appendChild(item);
    });
}


// ==========================================
// FETCH ATTENDANCE REPORT
// ==========================================

reportBtn.addEventListener("click", async () => {

    try {

        const response = await fetch(
            "/attendance/report"
        );

        const data = await response.json();


        if (!response.ok) {

            alert(data.message);

            return;
        }


        displayReport(data.report);

    } catch (error) {

        console.error(error);

        alert("Failed to fetch attendance report");
    }
});


// ==========================================
// DISPLAY REPORT
// ==========================================

function displayReport(report) {

    reportList.innerHTML = "";


    report.forEach((student) => {

        const item = document.createElement("div");

        item.className = "report-item";


        item.innerHTML = `
            <span>
                ${student.student_name}
            </span>

            <span>
                Present:
                ${student.present_days || 0}
                /
                ${student.total_days || 0}
            </span>

            <span class="percentage">
                ${student.attendance_percentage || 0}%
            </span>
        `;


        reportList.appendChild(item);
    });
}