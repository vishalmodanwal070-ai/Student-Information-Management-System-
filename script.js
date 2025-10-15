// script.js (Professional Version - Complete)

// --- CONFIGURATION & INITIAL SETUP ---

const STORAGE_KEYS = {
    STUDENTS: 'simsStudents',
    ATTENDANCE: 'simsAttendance',
    MARKS: 'simsMarks',
    CURRENT_USER_ROLE: 'currentUserRole',
    USERS: 'simsUsers', 
    STAFF: 'simsStaff', 
    FEES: 'simsFeesRecords',
    TIMETABLE: 'simsTimetable' // <-- NEW KEY ADDED
};

// Global state variable
let currentUserRole = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ROLE);


// Function to set up initial users if they don't exist in Local Storage
function setupInitialUsers() {
    try {
        const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
        if (!storedUsers) {
            const defaultUsers = {
                'admin': { password: '12345', role: 'admin', name: 'Admin Officer' },
                'teacher': { password: '12345', role: 'teacher', name: 'Class Teacher' }
            };
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
            return defaultUsers;
        }
        return JSON.parse(storedUsers);
    } catch (e) {
        console.error("Error setting up initial users:", e);
        return {}; 
    }
}


// --- UTILITY FUNCTIONS (Data Retrieval) ---

function getStudents() {
    try {
        const students = JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS)) || [];
        // FIX: Roll No. को संख्या के रूप में सॉर्ट करना (Numerical Sorting)
        students.sort((a, b) => {
            // Roll No. को संख्या में बदलकर तुलना करें
            const rollA = parseInt(a.roll_no, 10);
            const rollB = parseInt(b.roll_no, 10);
            
            // अगर Roll No. संख्या नहीं है (जैसे 'A1'), तो स्ट्रिंग सॉर्टिंग पर वापस जाएं
            if (isNaN(rollA) || isNaN(rollB)) {
                return a.roll_no.toUpperCase().localeCompare(b.roll_no.toUpperCase());
            }

            // संख्यात्मक तुलना (1, 2, 9, 10, 11)
            return rollA - rollB; 
        });
        return students;
    } catch (e) {
        console.error("Error retrieving students:", e);
        return [];
    }
}

function getAttendanceRecords() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) || [];
    } catch (e) {
        console.error("Error retrieving attendance:", e);
        return [];
    }
}

function getMarksRecords() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.MARKS)) || [];
    } catch (e) {
        console.error("Error retrieving marks:", e);
        return [];
    }
}

function getStaff() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.STAFF)) || [];
    } catch (e) {
        console.error("Error retrieving staff:", e);
        return [];
    }
}

function getFeesRecords() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.FEES)) || [];
    } catch (e) {
        console.error("Error retrieving fees:", e);
        return [];
    }
}

// NEW: Time Table Data Retrieval
function getTimetable() {
    try {
        // Structure: { '10th': [ { time: '9:00', mon: 'Maths', tue: 'Science', ... } ] }
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.TIMETABLE)) || {};
    } catch (e) {
        console.error("Error retrieving timetable:", e);
        return {};
    }
}
// END NEW

// --- USER MANAGEMENT AND ACCESS CONTROL ---

function handleLogin(event) {
    event.preventDefault(); 
    
    const users = setupInitialUsers(); 
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const message = document.getElementById('login-message');

    const user = users[username];

    if (user && user.password === password) {
        currentUserRole = user.role;
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ROLE, currentUserRole);
        localStorage.setItem('currentUsername', username); 
        
        message.textContent = `Login successful! Welcome, ${user.name}.`;
        message.style.color = 'green';
        
        // Use setTimeout for a slight delay before transitioning
        setTimeout(initializeDashboard, 500);

    } else {
        message.textContent = 'Invalid Username or Password.';
        message.style.color = 'red';
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to log out?')) {
        currentUserRole = null;
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ROLE);
        localStorage.removeItem('currentUsername'); 
        
        // Hide nav and reset login form
        const mainNav = document.getElementById('main-nav');
        if (mainNav) mainNav.style.display = 'none';
        
        const loginForm = document.getElementById('loginForm');
        if (loginForm) loginForm.reset();
        
        showSection('login');
    }
}

function initializeDashboard() {
    const mainNav = document.getElementById('main-nav');
    if (mainNav) mainNav.style.display = 'flex';
    
    const navRegistration = document.getElementById('nav-registration');
    const navStaff = document.getElementById('nav-staff-management');
    const navFees = document.getElementById('nav-fees-management');
    
    // Time Table link is accessible to all
    
    const users = setupInitialUsers();
    const currentUsernameKey = localStorage.getItem('currentUsername'); 
    const userName = users[currentUsernameKey] ? users[currentUsernameKey].name : 'User';
    
    const userNameElement = document.getElementById('user-name');
    if(userNameElement) {
        userNameElement.textContent = userName;
    }

    // Role-based visibility logic
    if (currentUserRole === 'teacher') {
        if (navRegistration) navRegistration.style.display = 'none';
        if (navStaff) navStaff.style.display = 'none';
        if (navFees) navFees.style.display = 'none';
        
        showSection('students'); // Teachers land on Student List
    } else if (currentUserRole === 'admin') {
        if (navRegistration) navRegistration.style.display = 'block';
        if (navStaff) navStaff.style.display = 'block';
        if (navFees) navFees.style.display = 'block';
        
        showSection('dashboard'); // Admin lands on Dashboard
        loadDashboardStats(); 
    }
    
    // Hide login section
    const loginSection = document.getElementById('login');
    if (loginSection) {
        loginSection.classList.add('hidden');
        loginSection.classList.remove('active');
    }
}

function showSection(sectionId) {
    // Security check
    if (sectionId !== 'login' && !currentUserRole) {
        return showSection('login');
    }
    
    // Access Control check
    const adminSections = ['registration', 'staff-management', 'fees-management'];
    if (currentUserRole === 'teacher' && adminSections.includes(sectionId)) {
        alert("Access Denied: Only Administrators can access this module.");
        return; 
    }

    // Hide all sections, then show the target one
    document.querySelectorAll('section').forEach(section => {
        section.classList.add('hidden');
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (!targetSection) {
        console.error(`Section ID "${sectionId}" not found.`);
        return;
    }

    targetSection.classList.remove('hidden');
    targetSection.classList.add('active');

    // Load data specific to the section
    switch (sectionId) {
        case 'dashboard':
             loadDashboardStats(); 
             break;
        case 'students':
            // जब Student List सेक्शन खुलता है, तो सर्च बार को साफ़ करें और पूरी लिस्ट दिखाएँ
            const searchInput = document.getElementById('student-search');
            if(searchInput) searchInput.value = ''; 
            renderStudentsList(); // Updated to call the new function signature
            break;
        case 'attendance':
            loadAttendanceStudents();
            break;
        case 'marks-entry':
            loadMarksStudents();
            break;
        case 'staff-management':
            renderStaffList();
            break;
        case 'fees-management':
            renderFeesReport(); 
            break;
        case 'reports':
            updateReportControls();
            break;
        case 'timetable-management': // <-- NEW CASE ADDED
            loadTimetableData(); 
            break;
    }
}

// --- DASHBOARD DATA LOADING AND KPI CALCULATIONS ---

function loadDashboardStats() {
    const students = getStudents();
    const rawMarksRecords = getMarksRecords(); 
    const attendanceRecords = getAttendanceRecords(); 
    const staff = getStaff(); 
    const feesRecords = getFeesRecords(); 
    
    const totalStudents = students.length;

    // 1. Total Students Stat
    document.getElementById('stat-total-students').textContent = totalStudents;
    
    // 2. Total Staff Stat
    document.getElementById('stat-total-staff').textContent = staff.length;
    
    // 3. Total Fees Collected Stat
    const totalFees = feesRecords.reduce((sum, rec) => sum + (rec.amount || 0), 0);
    document.getElementById('stat-fees-collected').textContent = `INR ${totalFees.toLocaleString('en-IN')}`;
    
    // 4. Overall Attendance Percentage Stat
    let totalPresentDays = 0;
    let totalAttendanceRecords = 0;
    
    attendanceRecords.forEach(dailyRecord => {
        dailyRecord.records.forEach(record => {
            totalAttendanceRecords++;
            if (record.status === 'P') {
                totalPresentDays++;
            }
        });
    });

    const attendancePercentage = totalAttendanceRecords > 0 
        ? ((totalPresentDays / totalAttendanceRecords) * 100).toFixed(1) 
        : '0.0';

    document.getElementById('stat-attendance-today').textContent = `${attendancePercentage}%`;
    
    // 5. Pending Marks Entry Stat
    let studentsWithNoMarks = 0;
    const allMarkedStudentsRollNos = new Set();
    
    rawMarksRecords.forEach(exam => {
        exam.records.forEach(r => {
            if (r.marks !== undefined && r.marks !== null && r.marks >= 0) {
                allMarkedStudentsRollNos.add(r.roll_no);
            }
        });
    });

    students.forEach(student => {
        if (!allMarkedStudentsRollNos.has(student.roll_no)) {
            studentsWithNoMarks++;
        }
    });

    document.getElementById('stat-pending-marks').textContent = studentsWithNoMarks;
}


// --- STUDENT REGISTRATION AND MANAGEMENT ---

// *** START: SEARCH FUNCTIONALITY ***

function handleSearchStudents() {
    // student-search इनपुट फ़ील्ड से खोज शब्द प्राप्त करें
    const searchTerm = document.getElementById('student-search').value;
    // फ़िल्टर किए गए डेटा के साथ लिस्ट को रेंडर करें
    renderStudentsList(searchTerm);
}

function renderStudentsList(searchTerm = '') { // searchTerm पैरामीटर जोड़ा गया
    const allStudents = getStudents();
    const tbody = document.getElementById('students-table-body');
    const message = document.getElementById('student-list-message');
    tbody.innerHTML = ''; // पिछली एंट्रीज को साफ करना
    
    // 1. खोज शब्द के आधार पर स्टूडेंट्स को फ़िल्टर करें
    const filterTerm = searchTerm.trim().toLowerCase();
    const students = allStudents.filter(student => {
        if (!filterTerm) return true; // अगर कोई खोज शब्द नहीं है, तो सभी दिखाएँ
        
        // Roll No. या Name से मिलान करें (केस-असंवेदी)
        return student.roll_no.toLowerCase().includes(filterTerm) || 
               student.name.toLowerCase().includes(filterTerm);
    });

    if (allStudents.length === 0) { // कुल स्टूडेंट्स की जाँच
        message.textContent = 'No students registered yet.';
        return;
    }
    
    if (students.length === 0 && filterTerm.length > 0) {
        message.textContent = `No students found matching "${searchTerm}".`;
    } else {
        message.textContent = '';
    }
    
    // Admin के लिए Edit और Delete बटन दिखाने के लिए
    const isAdmin = currentUserRole === 'admin'; 

    students.forEach(student => { // फ़िल्टर किए गए स्टूडेंट्स पर Iterate करें
        const row = tbody.insertRow();
        
        const rollNoCell = row.insertCell();
        rollNoCell.innerHTML = `<a href="#" onclick="showProfile('${student.roll_no}')" class="profile-link">${student.roll_no}</a>`;

        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.class;
        row.insertCell().textContent = student.dob;
        
        const actionCell = row.insertCell();
        
        // --- 'View Profile' बटन ---
        let actionsHtml = `
            <button class="submit-btn action-view" onclick="showProfile('${student.roll_no}')">View Profile</button>
        `;
        
        if (isAdmin) {
            // Admin के लिए Edit और Delete बटन जोड़ना
            actionsHtml += `
                <button class="submit-btn action-edit" onclick="handleEdit('${student.roll_no}')">Edit</button>
                <button class="close-btn action-delete" onclick="handleDelete('${student.roll_no}')">Delete</button>
            `;
        }
        actionCell.innerHTML = actionsHtml;
    });
}

// *** END: SEARCH FUNCTIONALITY ***


function handleRegistration(event) {
    event.preventDefault();

    const name = document.getElementById('reg-name').value.trim();
    const rollNo = document.getElementById('reg-roll_no').value.trim().toUpperCase(); 
    const className = document.getElementById('reg-class_name').value;
    const dob = document.getElementById('reg-dob').value;
    const message = document.getElementById('reg-message');
    
    if (!rollNo || !name || !className || !dob) {
        message.textContent = 'Please fill out all fields.';
        message.style.color = 'red';
        return;
    }

    let students = getStudents();

    if (students.some(s => s.roll_no === rollNo)) {
        message.textContent = `Error: Roll Number ${rollNo} is already registered.`;
        message.style.color = 'red';
        return;
    }

    const newStudent = { name, roll_no: rollNo, class: className, dob };
    students.push(newStudent);
    
    try {
        localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
        message.textContent = `Student ${name} registered successfully!`;
        message.style.color = 'green';
        document.getElementById('registrationForm').reset();
    } catch (e) {
        message.textContent = 'Registration failed. Local storage error.';
        message.style.color = 'red';
        console.error("Error saving student:", e);
    }
}

function handleEdit(rollNo) {
    if (currentUserRole !== 'admin') {
        alert("Access Denied: Only Administrators can edit student details.");
        return;
    }
    const students = getStudents();
    const studentToEdit = students.find(s => s.roll_no === rollNo);

    if (studentToEdit) {
        // Populate modal fields
        document.getElementById('edit-roll_no').value = studentToEdit.roll_no;
        document.getElementById('edit-name').value = studentToEdit.name;
        document.getElementById('edit-class_name').value = studentToEdit.class;
        document.getElementById('edit-dob').value = studentToEdit.dob;
        document.getElementById('edit-message').textContent = '';
        
        document.getElementById('editModal').classList.remove('hidden');
    }
}

function closeEditModal() {
    document.getElementById('editModal').classList.add('hidden');
}

function handleSaveEdit(event) {
    event.preventDefault();
    
    const rollNo = document.getElementById('edit-roll_no').value;
    const name = document.getElementById('edit-name').value.trim();
    const className = document.getElementById('edit-class_name').value;
    const dob = document.getElementById('edit-dob').value;
    const message = document.getElementById('edit-message');

    let students = getStudents();
    const studentIndex = students.findIndex(s => s.roll_no === rollNo);

    if (studentIndex > -1) {
        students[studentIndex] = { ...students[studentIndex], name, class: className, dob };
        
        try {
            localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
            message.textContent = `Details for Roll No. ${rollNo} updated successfully!`;
            message.style.color = 'green';
            
            // Update profile if visible
            if (document.getElementById('profile').classList.contains('active')) {
                showProfile(rollNo); 
            }
            
            setTimeout(() => {
                closeEditModal();
                renderStudentsList();
            }, 1000);
        } catch (e) {
            message.textContent = 'Error saving changes. Local storage error.';
            message.style.color = 'red';
            console.error("Error saving student edit:", e);
        }

    } else {
        message.textContent = 'Error: Student not found.';
        message.style.color = 'red';
    }
}

function handleDelete(rollNo) {
    if (currentUserRole !== 'admin') {
        alert("Access Denied: Only Administrators can delete students.");
        return;
    }
    if (confirm(`Are you sure you want to delete student with Roll No. ${rollNo}? This action cannot be undone.`)) {
        let students = getStudents();
        students = students.filter(s => s.roll_no !== rollNo);
        
        try {
            localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
            
            cleanRelatedRecords(rollNo);
            
            alert(`Student ${rollNo} deleted successfully!`);
            renderStudentsList();
        } catch (e) {
            alert('Deletion failed. Local storage error.');
            console.error("Error deleting student:", e);
        }
    }
}

// Cleans related records (Marks, Attendance, Fees) when a student is deleted.
function cleanRelatedRecords(rollNo) {
    // 1. Clean Marks Records
    let marksRecords = getMarksRecords().map(exam => ({
        ...exam,
        records: exam.records.filter(r => r.roll_no !== rollNo)
    }));
    localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marksRecords));

    // 2. Clean Attendance Records
    let attendanceRecords = getAttendanceRecords().map(day => ({
        ...day,
        records: day.records.filter(r => r.roll_no !== rollNo)
    }));
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendanceRecords));

    // 3. Clean Fees Records
    let feesRecords = getFeesRecords();
    feesRecords = feesRecords.filter(r => r.roll_no !== rollNo);
    localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(feesRecords));
}

// --- STUDENT PROFILE VIEW ---

function getStudentMarks(rollNo) {
    const allMarks = getMarksRecords();
    const studentMarks = [];
    
    allMarks.forEach(exam => {
        const record = exam.records.find(r => r.roll_no === rollNo);
        if (record && record.marks !== null && record.marks !== undefined) {
            studentMarks.push({
                examName: exam.examName,
                subject: exam.subject,
                marks: record.marks
            });
        }
    });
    return studentMarks;
}

function getStudentAttendance(rollNo) {
    const allAttendance = getAttendanceRecords();
    const studentAttendance = [];
    let totalPresent = 0;
    
    allAttendance.forEach(day => {
        const record = day.records.find(r => r.roll_no === rollNo);
        if (record) {
            studentAttendance.push({ date: day.date, status: record.status });
            if (record.status === 'P') {
                totalPresent++;
            }
        }
    });
    
    return { records: studentAttendance, totalDays: studentAttendance.length, totalPresent: totalPresent };
}

function showProfile(rollNo) {
    showSection('profile');
    const student = getStudents().find(s => s.roll_no === rollNo);
    
    if (!student) {
        document.getElementById('profile-heading').textContent = `Student Profile: Roll No. ${rollNo} Not Found`;
        return;
    }
    
    // 1. Render Personal Details
    document.getElementById('profile-heading').textContent = `Student Profile: ${student.name}`;
    document.getElementById('profile-name').textContent = student.name;
    document.getElementById('profile-roll_no').textContent = student.roll_no;
    document.getElementById('profile-class').textContent = student.class;
    document.getElementById('profile-dob').textContent = student.dob;

    // 2. Render Marks Report
    const marksData = getStudentMarks(rollNo);
    const marksBody = document.getElementById('profile-marks-body');
    const marksMessage = document.getElementById('profile-marks-message');
    marksBody.innerHTML = '';

    if (marksData.length === 0) {
        marksMessage.textContent = 'No marks records found for this student.';
    } else {
        marksMessage.textContent = '';
        marksData.forEach(mark => {
            const row = marksBody.insertRow();
            row.insertCell().textContent = mark.examName;
            row.insertCell().textContent = mark.subject;
            row.insertCell().textContent = mark.marks + ' / 100';
        });
    }

    // 3. Render Attendance Summary and Details
    const attendanceData = getStudentAttendance(rollNo);
    const totalDays = attendanceData.totalDays;
    const totalPresent = attendanceData.totalPresent;
    const percentage = totalDays > 0 ? ((totalPresent / totalDays) * 100).toFixed(1) : '0.0';
    
    document.getElementById('profile-total-days').textContent = totalDays;
    document.getElementById('profile-days-present').textContent = totalPresent;
    document.getElementById('profile-percentage').textContent = `${percentage}%`;

    const attendanceBody = document.getElementById('profile-attendance-body');
    const attendanceMessage = document.getElementById('profile-attendance-message');
    attendanceBody.innerHTML = '';

    if (totalDays === 0) {
        attendanceMessage.textContent = 'No attendance records found for this student.';
    } else {
        attendanceMessage.textContent = '';
        // Show only the last 5 attendance days
        const recentRecords = attendanceData.records.slice(-5).reverse(); // Get last 5 and reverse to show newest first
        
        recentRecords.forEach(day => {
            const row = attendanceBody.insertRow();
            row.insertCell().textContent = day.date;
            row.insertCell().textContent = day.status === 'P' ? 'Present' : 'Absent';
            row.cells[1].style.color = day.status === 'P' ? 'green' : 'red';
            row.cells[1].style.fontWeight = '600';
        });
    }
}

// --- ATTENDANCE MANAGEMENT ---

function loadAttendanceStudents() {
    const students = getStudents();
    const tbody = document.getElementById('attendance-table-body');
    const message = document.getElementById('attendance-message');
    tbody.innerHTML = '';
    message.textContent = '';

    if (students.length === 0) {
        message.textContent = 'No students available for attendance.';
        return;
    }

    // Get today's date for default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('attendance-date').value = today;

    // Check if attendance for today is already submitted
    const attendanceRecords = getAttendanceRecords();
    const existingRecord = attendanceRecords.find(r => r.date === today);

    students.forEach(student => {
        const row = tbody.insertRow();
        row.insertCell().textContent = student.roll_no;
        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.class;
        
        const statusCell = row.insertCell();
        // Determine default status: A=Absent (if existing and marked A), P=Present (default/if existing and marked P)
        const defaultStatus = existingRecord ? (existingRecord.records.find(r => r.roll_no === student.roll_no)?.status || 'A') : 'P'; 
        
        statusCell.innerHTML = `
            <select name="status-${student.roll_no}" class="attendance-status" required>
                <option value="P" ${defaultStatus === 'P' ? 'selected' : ''}>Present (P)</option>
                <option value="A" ${defaultStatus === 'A' ? 'selected' : ''}>Absent (A)</option>
            </select>
        `;
    });

    if (existingRecord) {
        message.textContent = `Attendance for ${today} is already submitted. Editing existing record.`;
        message.style.color = 'orange';
    }
}

function handleAttendanceSubmission(event) {
    event.preventDefault();
    const attendanceDate = document.getElementById('attendance-date').value;
    const message = document.getElementById('attendance-message');
    const students = getStudents();
    const attendanceRecords = getAttendanceRecords();

    if (students.length === 0) {
        message.textContent = 'No students to record attendance for.';
        message.style.color = 'red';
        return;
    }

    const submittedRecords = students.map(student => {
        const statusElement = document.querySelector(`select[name="status-${student.roll_no}"]`);
        return { roll_no: student.roll_no, status: statusElement ? statusElement.value : 'A' };
    });

    let existingIndex = attendanceRecords.findIndex(r => r.date === attendanceDate);
    const newRecord = { date: attendanceDate, records: submittedRecords };

    if (existingIndex > -1) {
        // Update existing record
        attendanceRecords[existingIndex] = newRecord;
        message.textContent = `Attendance for ${attendanceDate} updated successfully!`;
    } else {
        // Add new record
        attendanceRecords.push(newRecord);
        message.textContent = `Attendance for ${attendanceDate} submitted successfully!`;
    }
    
    try {
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendanceRecords));
        message.style.color = 'green';
    } catch (e) {
        message.textContent = 'Submission failed. Local storage error.';
        message.style.color = 'red';
        console.error("Error saving attendance:", e);
    }
}

// --- MARKS ENTRY AND MANAGEMENT ---

function loadMarksStudents() {
    const students = getStudents();
    const tbody = document.getElementById('marks-table-body');
    const message = document.getElementById('marks-message');
    const classFilter = document.getElementById('marks-entry-class').value;
    tbody.innerHTML = '';
    message.textContent = '';
    
    // Filter students if a class is selected
    const filteredStudents = classFilter 
        ? students.filter(s => s.class === classFilter) 
        : students;

    if (filteredStudents.length === 0) {
        message.textContent = classFilter 
            ? `No students found for class: ${classFilter}.` 
            : 'No students available for marks entry.';
        return;
    }
    
    filteredStudents.forEach(student => {
        const row = tbody.insertRow();
        row.insertCell().textContent = student.roll_no;
        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.class;
        
        const marksCell = row.insertCell();
        marksCell.innerHTML = `
            <input type="number" name="marks-${student.roll_no}" class="marks-input" min="0" max="100" placeholder="0-100" style="max-width: 80px;" required>
        `;
    });
    
    // Also load existing marks for viewing/editing
    renderExistingMarksList();
}

function handleMarksSubmission(event) {
    event.preventDefault();

    const examName = document.getElementById('exam-name').value.trim();
    const subject = document.getElementById('exam-subject').value.trim();
    const maxMarks = parseInt(document.getElementById('exam-max-marks').value, 10);
    const message = document.getElementById('marks-message');
    const students = getStudents();

    if (!examName || !subject || isNaN(maxMarks) || maxMarks <= 0 || maxMarks > 100) {
        message.textContent = 'Please fill out all exam details correctly (Max Marks 1-100).';
        message.style.color = 'red';
        return;
    }
    
    const submittedMarks = [];
    let hasValidEntry = false;
    
    students.forEach(student => {
        const inputElement = document.querySelector(`input[name="marks-${student.roll_no}"]`);
        
        // Only collect marks for students present in the current table/filter
        if (inputElement) {
            const marks = inputElement.value.trim() === '' ? null : parseInt(inputElement.value, 10);
            
            if (marks !== null && (isNaN(marks) || marks < 0 || marks > maxMarks)) {
                message.textContent = `Error: Invalid marks for Roll No. ${student.roll_no}. Marks must be between 0 and ${maxMarks}.`;
                message.style.color = 'red';
                hasValidEntry = false; // Force failure
                return;
            }
            
            if (marks !== null) {
                hasValidEntry = true;
            }
            
            submittedMarks.push({ roll_no: student.roll_no, marks });
        }
    });
    
    if (!hasValidEntry) {
        message.textContent = 'Error: Please enter marks for at least one student in the current view.';
        message.style.color = 'red';
        return;
    }

    let marksRecords = getMarksRecords();

    // Check for existing record (unique by examName + subject)
    let existingIndex = marksRecords.findIndex(r => 
        r.examName.toLowerCase() === examName.toLowerCase() && 
        r.subject.toLowerCase() === subject.toLowerCase()
    );

    const newRecord = { 
        examName, 
        subject, 
        maxMarks,
        dateRecorded: new Date().toISOString().split('T')[0],
        records: submittedMarks.filter(r => r.marks !== null) // Only save records with marks
    };

    if (existingIndex > -1) {
        // Update existing record by merging or replacing
        // For simplicity, we'll replace the marks for the marked students
        const existingRecords = marksRecords[existingIndex].records;
        
        newRecord.records.forEach(newR => {
            const existingRIndex = existingRecords.findIndex(r => r.roll_no === newR.roll_no);
            if (existingRIndex > -1) {
                existingRecords[existingRIndex].marks = newR.marks; // Update
            } else {
                existingRecords.push(newR); // Add new student to the exam
            }
        });
        
        marksRecords[existingIndex] = { ...marksRecords[existingIndex], ...newRecord, records: existingRecords };
        message.textContent = `Marks for ${examName} (${subject}) updated successfully!`;
    } else {
        // Add new record
        marksRecords.push(newRecord);
        message.textContent = `Marks for ${examName} (${subject}) submitted successfully!`;
    }
    
    try {
        localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marksRecords));
        message.style.color = 'green';
        document.getElementById('marksEntryForm').reset();
        loadMarksStudents(); // Reload the list and existing marks
    } catch (e) {
        message.textContent = 'Submission failed. Local storage error.';
        message.style.color = 'red';
        console.error("Error saving marks:", e);
    }
}

function renderExistingMarksList() {
    const marksRecords = getMarksRecords();
    const tbody = document.getElementById('existing-marks-body');
    const message = document.getElementById('existing-marks-message');
    tbody.innerHTML = '';
    
    if (marksRecords.length === 0) {
        message.textContent = 'No marks entries found.';
        return;
    }
    
    message.textContent = '';
    
    marksRecords.forEach((exam, index) => {
        const row = tbody.insertRow();
        row.insertCell().textContent = exam.examName;
        row.insertCell().textContent = exam.subject;
        row.insertCell().textContent = exam.maxMarks;
        row.insertCell().textContent = exam.dateRecorded;
        row.insertCell().textContent = exam.records.length;
        
        const actionCell = row.insertCell();
        actionCell.innerHTML = `
            <button class="submit-btn action-edit" onclick="editMarksEntry(${index})">Edit/View</button>
            <button class="close-btn action-delete" onclick="deleteMarksEntry(${index})">Delete</button>
        `;
    });
}

function editMarksEntry(index) {
    const marksRecords = getMarksRecords();
    const exam = marksRecords[index];
    
    if (!exam) return;
    
    // Prefill the main form fields for editing
    document.getElementById('exam-name').value = exam.examName;
    document.getElementById('exam-subject').value = exam.subject;
    document.getElementById('exam-max-marks').value = exam.maxMarks;
    
    // Clear marks table and fill with existing marks
    const students = getStudents();
    const tbody = document.getElementById('marks-table-body');
    tbody.innerHTML = '';

    students.forEach(student => {
        const row = tbody.insertRow();
        row.insertCell().textContent = student.roll_no;
        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.class;
        
        const existingMarkRecord = exam.records.find(r => r.roll_no === student.roll_no);
        const marks = existingMarkRecord ? (existingMarkRecord.marks || '') : '';

        const marksCell = row.insertCell();
        marksCell.innerHTML = `
            <input type="number" name="marks-${student.roll_no}" class="marks-input" min="0" max="100" placeholder="0-${exam.maxMarks}" value="${marks}" style="max-width: 80px;" required>
        `;
    });

    document.getElementById('marks-message').textContent = `Editing marks for ${exam.examName} (${exam.subject}). Max Marks is ${exam.maxMarks}.`;
    document.getElementById('marks-message').style.color = 'orange';

    // Scroll to the top entry form
    document.getElementById('marks-entry').scrollIntoView({ behavior: 'smooth' });
}

function deleteMarksEntry(index) {
    if (confirm("Are you sure you want to delete this entire marks entry? This cannot be undone.")) {
        let marksRecords = getMarksRecords();
        const examName = marksRecords[index].examName;
        marksRecords.splice(index, 1);
        
        try {
            localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marksRecords));
            alert(`Marks entry for "${examName}" deleted successfully!`);
            loadMarksStudents(); 
        } catch (e) {
            alert('Deletion failed. Local storage error.');
            console.error("Error deleting marks:", e);
        }
    }
}


// --- STAFF MANAGEMENT ---

function handleStaffRegistration(event) {
    event.preventDefault();
    if (currentUserRole !== 'admin') {
        alert("Access Denied: Only Administrators can register staff.");
        return;
    }

    const name = document.getElementById('staff-name').value.trim();
    const staffId = document.getElementById('staff-id').value.trim().toUpperCase(); 
    const role = document.getElementById('staff-role').value;
    const department = document.getElementById('staff-department').value.trim();
    const message = document.getElementById('staff-reg-message');
    
    if (!staffId || !name || !role || !department) {
        message.textContent = 'Please fill out all fields.';
        message.style.color = 'red';
        return;
    }

    let staffList = getStaff();

    if (staffList.some(s => s.id === staffId)) {
        message.textContent = `Error: Staff ID ${staffId} is already registered.`;
        message.style.color = 'red';
        return;
    }

    const newStaff = { id: staffId, name, role, department };
    staffList.push(newStaff);
    
    try {
        localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staffList));
        message.textContent = `Staff ${name} registered successfully!`;
        message.style.color = 'green';
        document.getElementById('staffRegistrationForm').reset();
        renderStaffList();
    } catch (e) {
        message.textContent = 'Registration failed. Local storage error.';
        message.style.color = 'red';
        console.error("Error saving staff:", e);
    }
}

function renderStaffList() {
    const staffList = getStaff();
    const tbody = document.getElementById('staff-table-body');
    const message = document.getElementById('staff-list-message');
    tbody.innerHTML = ''; 
    
    if (staffList.length === 0) {
        message.textContent = 'No staff registered yet.';
        return;
    }
    
    message.textContent = '';
    const isAdmin = currentUserRole === 'admin'; 

    staffList.forEach(staff => {
        const row = tbody.insertRow();
        row.insertCell().textContent = staff.id;
        row.insertCell().textContent = staff.name;
        row.insertCell().textContent = staff.role;
        row.insertCell().textContent = staff.department;
        
        const actionCell = row.insertCell();
        
        let actionsHtml = '';
        if (isAdmin) {
            actionsHtml += `
                <button class="submit-btn action-edit" onclick="handleStaffEdit('${staff.id}')">Edit</button>
                <button class="close-btn action-delete" onclick="handleStaffDelete('${staff.id}')">Delete</button>
            `;
        }
        actionCell.innerHTML = actionsHtml;
    });
}

function handleStaffEdit(staffId) {
    if (currentUserRole !== 'admin') {
        alert("Access Denied: Only Administrators can edit staff details.");
        return;
    }
    const staffList = getStaff();
    const staffToEdit = staffList.find(s => s.id === staffId);

    if (staffToEdit) {
        document.getElementById('edit-staff-id').value = staffToEdit.id;
        document.getElementById('edit-staff-name').value = staffToEdit.name;
        document.getElementById('edit-staff-role').value = staffToEdit.role;
        document.getElementById('edit-staff-department').value = staffToEdit.department;
        document.getElementById('staff-edit-message').textContent = '';
        
        document.getElementById('staffEditModal').classList.remove('hidden');
    }
}

function closeStaffEditModal() {
    document.getElementById('staffEditModal').classList.add('hidden');
}

function handleSaveStaffEdit(event) {
    event.preventDefault();
    
    const staffId = document.getElementById('edit-staff-id').value;
    const name = document.getElementById('edit-staff-name').value.trim();
    const role = document.getElementById('edit-staff-role').value;
    const department = document.getElementById('edit-staff-department').value;
    const message = document.getElementById('staff-edit-message');

    let staffList = getStaff();
    const staffIndex = staffList.findIndex(s => s.id === staffId);

    if (staffIndex > -1) {
        staffList[staffIndex] = { ...staffList[staffIndex], name, role, department };
        
        try {
            localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staffList));
            message.textContent = `Details for Staff ID ${staffId} updated successfully!`;
            message.style.color = 'green';
            
            setTimeout(() => {
                closeStaffEditModal();
                renderStaffList();
            }, 1000);
        } catch (e) {
            message.textContent = 'Error saving changes. Local storage error.';
            message.style.color = 'red';
            console.error("Error saving staff edit:", e);
        }

    } else {
        message.textContent = 'Error: Staff not found.';
        message.style.color = 'red';
    }
}

function handleStaffDelete(staffId) {
    if (currentUserRole !== 'admin') {
        alert("Access Denied: Only Administrators can delete staff.");
        return;
    }
    if (confirm(`Are you sure you want to delete staff with ID ${staffId}?`)) {
        let staffList = getStaff();
        staffList = staffList.filter(s => s.id !== staffId);
        
        try {
            localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staffList));
            alert(`Staff ${staffId} deleted successfully!`);
            renderStaffList();
        } catch (e) {
            alert('Deletion failed. Local storage error.');
            console.error("Error deleting staff:", e);
        }
    }
}

// --- FEES MANAGEMENT ---

function handleFeeEntry(event) {
    event.preventDefault();

    const rollNo = document.getElementById('fee-roll_no').value.trim().toUpperCase();
    const amount = parseInt(document.getElementById('fee-amount').value, 10);
    const feeType = document.getElementById('fee-type').value;
    const date = document.getElementById('fee-date').value;
    const message = document.getElementById('fee-message');
    const students = getStudents();

    if (!rollNo || isNaN(amount) || amount <= 0 || !feeType || !date) {
        message.textContent = 'Please fill out all fields correctly.';
        message.style.color = 'red';
        return;
    }

    if (!students.some(s => s.roll_no === rollNo)) {
        message.textContent = `Error: Student with Roll No. ${rollNo} not found.`;
        message.style.color = 'red';
        return;
    }

    let feesRecords = getFeesRecords();
    
    const newRecord = {
        roll_no: rollNo,
        amount: amount,
        type: feeType,
        date: date,
        recordId: Date.now() // Simple unique ID
    };

    feesRecords.push(newRecord);
    
    try {
        localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(feesRecords));
        message.textContent = `Fee of INR ${amount.toLocaleString('en-IN')} recorded successfully for Roll No. ${rollNo}!`;
        message.style.color = 'green';
        document.getElementById('feeEntryForm').reset();
        renderFeesReport(); 
    } catch (e) {
        message.textContent = 'Fee entry failed. Local storage error.';
        message.style.color = 'red';
        console.error("Error saving fee:", e);
    }
}

function renderFeesReport() {
    const allFeesRecords = getFeesRecords();
    const students = getStudents();
    const tbody = document.getElementById('fees-report-body');
    const message = document.getElementById('fees-report-message');
    const searchRollNo = document.getElementById('fee-search-roll-no').value.trim().toUpperCase();
    tbody.innerHTML = '';
    message.textContent = '';
    
    const filteredRecords = allFeesRecords.filter(record => {
        if (!searchRollNo) return true;
        return record.roll_no.includes(searchRollNo);
    });

    if (allFeesRecords.length === 0) {
        message.textContent = 'No fee payment records found.';
        // Reset summary stats
        document.getElementById('summary-total-fees').textContent = 'INR 0';
        document.getElementById('summary-total-payments').textContent = '0';
        return;
    }
    
    const totalFees = filteredRecords.reduce((sum, rec) => sum + (rec.amount || 0), 0);
    document.getElementById('summary-total-fees').textContent = `INR ${totalFees.toLocaleString('en-IN')}`;
    document.getElementById('summary-total-payments').textContent = filteredRecords.length;
    
    if (filteredRecords.length === 0 && searchRollNo) {
        message.textContent = `No fee records found for Roll No. ${searchRollNo}.`;
        return;
    }
    
    filteredRecords.forEach(record => {
        const student = students.find(s => s.roll_no === record.roll_no);
        const studentName = student ? student.name : 'Unknown Student';
        
        const row = tbody.insertRow();
        row.insertCell().textContent = record.roll_no;
        row.insertCell().textContent = studentName;
        row.insertCell().textContent = record.amount.toLocaleString('en-IN');
        row.insertCell().textContent = record.type;
        row.insertCell().textContent = record.date;
        
        const actionCell = row.insertCell();
        actionCell.innerHTML = `<button class="close-btn action-delete" onclick="handleFeeDelete(${record.recordId})">Delete</button>`;
    });
}

function handleFeeDelete(recordId) {
    if (currentUserRole !== 'admin') {
        alert("Access Denied: Only Administrators can delete fee records.");
        return;
    }
    if (confirm("Are you sure you want to delete this fee record?")) {
        let feesRecords = getFeesRecords();
        feesRecords = feesRecords.filter(r => r.recordId !== recordId);
        
        try {
            localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(feesRecords));
            alert(`Fee record deleted successfully!`);
            renderFeesReport();
        } catch (e) {
            alert('Deletion failed. Local storage error.');
            console.error("Error deleting fee record:", e);
        }
    }
}

// --- REPORTS MODULE ---

function updateReportControls() {
    const type = document.getElementById('report-filter-type').value;
    document.getElementById('report-controls-marks').classList.add('hidden');
    document.getElementById('report-controls-attendance').classList.add('hidden');
    
    // Clear previous report
    const reportBody = document.getElementById('report-table-body');
    const reportHead = document.querySelector('#report-display-table thead');
    const reportMessage = document.getElementById('report-message');
    reportBody.innerHTML = '';
    reportHead.innerHTML = '';
    reportMessage.textContent = 'Click "Generate Report" to view data.';


    if (type === 'marks') {
        document.getElementById('report-controls-marks').classList.remove('hidden');
        populateExamAndSubjectFilters();
    } else if (type === 'attendance') {
        document.getElementById('report-controls-attendance').classList.remove('hidden');
    }
}

function populateExamAndSubjectFilters() {
    const marksRecords = getMarksRecords();
    const examSelect = document.getElementById('report-exam-select');
    const subjectSelect = document.getElementById('report-subject-select');

    // Populate Exam filter
    examSelect.innerHTML = '<option value="">All Exams</option>';
    const uniqueExams = [...new Set(marksRecords.map(r => r.examName))];
    uniqueExams.forEach(exam => {
        const option = document.createElement('option');
        option.value = exam;
        option.textContent = exam;
        examSelect.appendChild(option);
    });

    // Populate Subject filter (based on ALL records)
    subjectSelect.innerHTML = '<option value="">All Subjects</option>';
    const uniqueSubjects = [...new Set(marksRecords.map(r => r.subject))];
    uniqueSubjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        subjectSelect.appendChild(option);
    });
}


function generateStudentsReport(students) {
    const reportHead = document.querySelector('#report-display-table thead');
    const reportBody = document.getElementById('report-table-body');
    reportHead.innerHTML = '<tr><th>Roll No.</th><th>Name</th><th>Class</th><th>DOB</th></tr>';
    reportBody.innerHTML = '';

    students.forEach(student => {
        const row = reportBody.insertRow();
        row.insertCell().textContent = student.roll_no;
        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.class;
        row.insertCell().textContent = student.dob;
    });
    
    return [ 'Roll No.', 'Name', 'Class', 'DOB' ]; // Columns for CSV
}

function generateStaffReport(staffList) {
    const reportHead = document.querySelector('#report-display-table thead');
    const reportBody = document.getElementById('report-table-body');
    reportHead.innerHTML = '<tr><th>Staff ID</th><th>Name</th><th>Role</th><th>Department</th></tr>';
    reportBody.innerHTML = '';

    staffList.forEach(staff => {
        const row = reportBody.insertRow();
        row.insertCell().textContent = staff.id;
        row.insertCell().textContent = staff.name;
        row.insertCell().textContent = staff.role;
        row.insertCell().textContent = staff.department;
    });
    
    return [ 'Staff ID', 'Name', 'Role', 'Department' ];
}

function generateFeesReportForReportsModule(feesRecords, students) {
    const reportHead = document.querySelector('#report-display-table thead');
    const reportBody = document.getElementById('report-table-body');
    reportHead.innerHTML = '<tr><th>Roll No.</th><th>Name</th><th>Amount (INR)</th><th>Fee Type</th><th>Payment Date</th></tr>';
    reportBody.innerHTML = '';
    
    feesRecords.forEach(record => {
        const student = students.find(s => s.roll_no === record.roll_no);
        const studentName = student ? student.name : 'Unknown Student';
        
        const row = reportBody.insertRow();
        row.insertCell().textContent = record.roll_no;
        row.insertCell().textContent = studentName;
        row.insertCell().textContent = record.amount.toLocaleString('en-IN');
        row.insertCell().textContent = record.type;
        row.insertCell().textContent = record.date;
    });
    
    return [ 'Roll No.', 'Name', 'Amount (INR)', 'Fee Type', 'Payment Date' ];
}

function generateMarksReport(marksRecords, students, examName, subject) {
    const reportHead = document.querySelector('#report-display-table thead');
    const reportBody = document.getElementById('report-table-body');
    reportBody.innerHTML = '';

    // 1. Determine which records to include
    let filteredExams = marksRecords;
    if (examName) {
        filteredExams = filteredExams.filter(e => e.examName === examName);
    }
    if (subject) {
        filteredExams = filteredExams.filter(e => e.subject === subject);
    }

    if (filteredExams.length === 0) {
        document.getElementById('report-message').textContent = 'No marks data found matching the selected filters.';
        reportHead.innerHTML = '';
        return [];
    }

    // 2. Prepare Headers
    let headers = ['Roll No.', 'Name', 'Class'];
    filteredExams.forEach(exam => {
        headers.push(`${exam.examName} - ${exam.subject} (${exam.maxMarks})`);
    });
    
    reportHead.innerHTML = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;

    // 3. Populate Body
    students.forEach(student => {
        const row = reportBody.insertRow();
        row.insertCell().textContent = student.roll_no;
        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.class;
        
        // Add marks for each filtered exam
        filteredExams.forEach(exam => {
            const marksRecord = exam.records.find(r => r.roll_no === student.roll_no);
            const markCell = row.insertCell();
            const markValue = marksRecord && marksRecord.marks !== null ? marksRecord.marks : '-';
            markCell.textContent = markValue;
            if (markValue !== '-' && markValue < (exam.maxMarks / 2)) {
                markCell.style.color = 'red';
                markCell.style.fontWeight = '600';
            }
        });
    });
    
    return headers; // Columns for CSV
}

function generateAttendanceReport(attendanceRecords, students, className) {
    const reportHead = document.querySelector('#report-display-table thead');
    const reportBody = document.getElementById('report-table-body');
    reportBody.innerHTML = '';

    // Filter students by class if specified
    const filteredStudents = className 
        ? students.filter(s => s.class === className)
        : students;
        
    if (filteredStudents.length === 0) {
        document.getElementById('report-message').textContent = 'No students found for this class.';
        reportHead.innerHTML = '';
        return [];
    }

    // Group attendance records by student roll number and calculate summary
    const studentAttendanceSummary = {};
    const uniqueDates = new Set();
    
    attendanceRecords.forEach(dailyRecord => {
        uniqueDates.add(dailyRecord.date);
        dailyRecord.records.forEach(record => {
            if (filteredStudents.some(s => s.roll_no === record.roll_no)) {
                if (!studentAttendanceSummary[record.roll_no]) {
                    studentAttendanceSummary[record.roll_no] = { present: 0, absent: 0, total: 0 };
                }
                studentAttendanceSummary[record.roll_no].total++;
                if (record.status === 'P') {
                    studentAttendanceSummary[record.roll_no].present++;
                } else {
                    studentAttendanceSummary[record.roll_no].absent++;
                }
            }
        });
    });
    
    const totalDaysRecorded = uniqueDates.size;
    
    // Prepare Headers
    let headers = ['Roll No.', 'Name', 'Class', 'Total Days', 'Days Present', 'Days Absent', 'Attendance %'];
    reportHead.innerHTML = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;

    // Populate Body
    filteredStudents.forEach(student => {
        const summary = studentAttendanceSummary[student.roll_no] || { present: 0, absent: 0, total: 0 };
        const percentage = summary.total > 0 ? ((summary.present / summary.total) * 100).toFixed(1) : '0.0';
        
        const row = reportBody.insertRow();
        row.insertCell().textContent = student.roll_no;
        row.insertCell().textContent = student.name;
        row.insertCell().textContent = student.class;
        row.insertCell().textContent = totalDaysRecorded;
        row.insertCell().textContent = summary.present;
        row.insertCell().textContent = summary.absent;
        row.insertCell().textContent = percentage + '%';
    });
    
    return headers;
}


function handleReportGeneration() {
    const reportType = document.getElementById('report-filter-type').value;
    const reportMessage = document.getElementById('report-message');
    const students = getStudents();
    const staffList = getStaff();
    const marksRecords = getMarksRecords();
    const attendanceRecords = getAttendanceRecords();
    const feesRecords = getFeesRecords();
    
    reportMessage.textContent = '';
    
    // Set a variable to hold the column headers for CSV export
    let csvHeaders = [];

    switch (reportType) {
        case 'students':
            csvHeaders = generateStudentsReport(students);
            if (students.length === 0) reportMessage.textContent = 'No student data found.';
            break;
        case 'staff':
            csvHeaders = generateStaffReport(staffList);
            if (staffList.length === 0) reportMessage.textContent = 'No staff data found.';
            break;
        case 'fees':
            csvHeaders = generateFeesReportForReportsModule(feesRecords, students);
            if (feesRecords.length === 0) reportMessage.textContent = 'No fee records found.';
            break;
        case 'marks':
            const exam = document.getElementById('report-exam-select').value;
            const subject = document.getElementById('report-subject-select').value;
            csvHeaders = generateMarksReport(marksRecords, students, exam, subject);
            break;
        case 'attendance':
            const classFilter = document.getElementById('report-attendance-class').value;
            csvHeaders = generateAttendanceReport(attendanceRecords, students, classFilter);
            break;
        default:
            reportMessage.textContent = 'Invalid report type selected.';
            return;
    }
    
    if (document.getElementById('report-table-body').children.length > 0) {
        reportMessage.textContent = `Report generated successfully for ${reportType}.`;
    }
    
    // Store headers in a data attribute on the export button for later use in exportTableToCSV
    document.getElementById('export-csv-btn').setAttribute('data-csv-headers', JSON.stringify(csvHeaders));
}

function exportTableToCSV(filename) {
    const table = document.getElementById('report-display-table');
    const rows = table.querySelectorAll('tr');
    const exportData = [];
    const reportMessage = document.getElementById('report-message');
    
    if (rows.length <= 1) { // Check if only header row exists
        reportMessage.textContent = 'Cannot export empty report. Please generate a report first.';
        reportMessage.style.color = 'red';
        return;
    }

    // Get the headers stored in the data attribute
    const headerAttr = document.getElementById('export-csv-btn').getAttribute('data-csv-headers');
    const headers = headerAttr ? JSON.parse(headerAttr) : [];
    
    // Add headers as the first row if available
    if (headers.length > 0) {
        exportData.push(headers.join(','));
    } else {
        // Fallback: use visible table headers
        const headerRow = table.querySelector('thead tr');
        if (headerRow) {
            const headerCells = headerRow.querySelectorAll('th');
            const visualHeaders = Array.from(headerCells).map(cell => `"${cell.textContent.trim().replace(/"/g, '""')}"`);
            exportData.push(visualHeaders.join(','));
        }
    }


    // Iterate over table body rows
    table.querySelectorAll('tbody tr').forEach(row => {
        const rowData = [];
        row.querySelectorAll('td').forEach(cell => {
            let text = cell.textContent.trim().replace(/\s*\/\s*100/g, '').replace('INR ', '').replace('%', '');
            // Wrap in quotes and escape internal quotes
            rowData.push(`"${text.replace(/"/g, '""')}"`);
        });
        exportData.push(rowData.join(','));
    });

    const csvContent = "data:text/csv;charset=utf-8," + exportData.join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link); // Required for Firefox
    link.click();
    document.body.removeChild(link);
    
    reportMessage.textContent = `Report exported successfully as ${filename}!`;
    reportMessage.style.color = 'green';
}


// --- TIME TABLE MANAGEMENT FUNCTIONS (NEW) ---

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMETABLE_CLASS_OPTIONS = [
    { value: "10th", text: "10th Grade" },
    { value: "11th", text: "11th Grade" },
    { value: "12th", text: "12th Grade" },
    { value: "B.Tech", text: "B.Tech" },
    { value: "B.C.A", text: "B.C.A" },
    { value: "M.C.A", text: "M.C.A" },
    { value: "B.B.A", text: "B.B.A" },
    { value: "B.COM", text: "B.COM" },
    { value: "B.S.C", text: "B.S.C" },
    { value: "B.A", text: "B.A" },
];

function loadTimetableData() {
    const isAdmin = currentUserRole === 'admin';
    const classSelect = document.getElementById('timetable-class-select');
    const editorDisplay = document.getElementById('timetable-editor-display');
    const adminEditor = document.getElementById('timetable-admin-editor');
    
    // Clear previous options and add new ones
    classSelect.innerHTML = '<option value="">-- Select Class --</option>';
    TIMETABLE_CLASS_OPTIONS.forEach(option => {
        const opt = document.createElement('option');
        opt.value = option.value;
        opt.textContent = option.text;
        classSelect.appendChild(opt);
    });
    
    // Set visibility based on role
    if (isAdmin) {
        adminEditor.classList.remove('hidden');
    } else {
        // Teacher/Student view
        adminEditor.classList.add('hidden');
    }
    
    // Hide editor/viewer until a class is selected
    editorDisplay.classList.add('hidden');
    document.getElementById('timetable-message').textContent = 'Please select a class to view or manage the Time Table.';
    document.getElementById('timetable-periods-container').innerHTML = ''; // Clear form
}

function loadTimetableEditor(className) {
    const editorDisplay = document.getElementById('timetable-editor-display');
    const message = document.getElementById('timetable-message');
    
    editorDisplay.classList.remove('hidden');
    message.textContent = '';
    
    if (!className) {
        editorDisplay.classList.add('hidden');
        message.textContent = 'Please select a class to view or manage the Time Table.';
        return;
    }
    
    // Load existing data for the selected class
    const timetables = getTimetable();
    const classTimetable = timetables[className] || [];

    // --- Editor Setup (Admin Only) ---
    if (currentUserRole === 'admin') {
        const container = document.getElementById('timetable-periods-container');
        container.innerHTML = '';
        
        if (classTimetable.length > 0) {
            classTimetable.forEach(period => {
                addPeriodRow(period);
            });
        } else {
            // Default 4 empty rows if no data
            for(let i=0; i<4; i++) {
                addPeriodRow();
            }
        }
        
    }
    
    // --- Viewer Setup (All Users) ---
    renderTimetableDisplay(className, classTimetable);
}

function renderTimetableDisplay(className, classTimetable) {
    const tbody = document.getElementById('timetable-table-body');
    const viewerMessage = document.getElementById('timetable-viewer-message');
    document.getElementById('viewer-class-name').textContent = className;
    tbody.innerHTML = '';
    viewerMessage.textContent = '';
    
    if (classTimetable.length === 0) {
        viewerMessage.textContent = 'No Time Table found for this class.';
        return;
    }
    
    classTimetable.forEach(period => {
        const row = tbody.insertRow();
        row.insertCell().textContent = period.time;
        DAYS_OF_WEEK.forEach(day => {
            const dayKey = day.toLowerCase().substring(0, 3); // mon, tue, wed...
            row.insertCell().textContent = period[dayKey] || '-';
        });
    });
}


function addPeriodRow(periodData = {}) {
    if (currentUserRole !== 'admin') return; 
    
    const container = document.getElementById('timetable-periods-container');
    const rowDiv = document.createElement('div');
    rowDiv.classList.add('period-row', 'form-group');
    rowDiv.style.display = 'flex';
    rowDiv.style.gap = '10px';
    rowDiv.style.alignItems = 'flex-end';
    
    const timeValue = periodData.time || '';
    
    let rowHTML = `
        <div style="flex: 0 0 100px;">
            <label>Time</label>
            <input type="text" value="${timeValue}" class="timetable-time" placeholder="e.g., 9:00 - 9:50" required>
        </div>
    `;
    
    DAYS_OF_WEEK.forEach(day => {
        const dayKey = day.toLowerCase().substring(0, 3);
        const subjectValue = periodData[dayKey] || '';
        rowHTML += `
            <div style="flex: 1 1 auto;">
                <label>${day}</label>
                <input type="text" value="${subjectValue}" class="timetable-subject" data-day="${dayKey}" placeholder="Subject/Activity" required>
            </div>
        `;
    });
    
    // Delete button
    rowHTML += `
        <button type="button" class="close-btn" style="flex: 0 0 40px; height: 38px; margin-top: 0; background-color: var(--delete-color);" onclick="this.parentNode.remove()">X</button>
    `;
    
    rowDiv.innerHTML = rowHTML;
    container.appendChild(rowDiv);
}

function handleTimetableSubmission(event) {
    event.preventDefault();
    if (currentUserRole !== 'admin') {
        alert("Access Denied: Only Administrators can manage the Time Table.");
        return;
    }
    
    const classSelect = document.getElementById('timetable-class-select');
    const className = classSelect.value;
    const message = document.getElementById('timetable-message');
    
    if (!className) {
        message.textContent = 'Error: Please select a class.';
        message.style.color = 'red';
        return;
    }
    
    const periodRows = document.querySelectorAll('#timetable-periods-container .period-row');
    const newClassTimetable = [];
    let allValid = true;
    
    periodRows.forEach(row => {
        const timeInput = row.querySelector('.timetable-time');
        const subjectInputs = row.querySelectorAll('.timetable-subject');
        
        // Basic validation check to ensure time is present
        if (!timeInput.value.trim()) return; 
        
        const period = { time: timeInput.value.trim() };
        
        subjectInputs.forEach(input => {
            const dayKey = input.getAttribute('data-day');
            period[dayKey] = input.value.trim();
        });
        
        // Check if all fields (time + 6 subjects) are filled before pushing
        if (period.time && DAYS_OF_WEEK.every(day => period[day.toLowerCase().substring(0, 3)])) {
             newClassTimetable.push(period);
        } else {
            allValid = false;
        }
    });
    
    if (newClassTimetable.length === 0) {
        message.textContent = 'Error: Please add at least one complete period.';
        message.style.color = 'red';
        return;
    }
    
    if (!allValid) {
        message.textContent = 'Warning: Only complete rows were saved. Please fill out all Time and Subject fields in a row.';
        message.style.color = 'orange';
    }

    let allTimetables = getTimetable();
    allTimetables[className] = newClassTimetable;

    try {
        localStorage.setItem(STORAGE_KEYS.TIMETABLE, JSON.stringify(allTimetables));
        if (allValid) {
            message.textContent = `Time Table for ${className} saved successfully!`;
            message.style.color = 'green';
        }
        
        // Update the display viewer and reload the editor with saved data
        renderTimetableDisplay(className, newClassTimetable);
        loadTimetableEditor(className); // Reload editor to show saved state
        
    } catch (e) {
        message.textContent = 'Saving Time Table failed. Local storage error.';
        message.style.color = 'red';
        console.error("Error saving timetable:", e);
    }
}
// END NEW TIME TABLE FUNCTIONS


// --- INITIALIZATION ---

document.addEventListener('DOMContentLoaded', () => {
    // Check if the login form exists and add the submit listener
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    // Add listeners for other forms
    const registrationForm = document.getElementById('registrationForm');
    if (registrationForm) registrationForm.addEventListener('submit', handleRegistration);
    
    const editForm = document.getElementById('editForm');
    if (editForm) editForm.addEventListener('submit', handleSaveEdit);
    
    const attendanceForm = document.getElementById('attendanceForm');
    if (attendanceForm) attendanceForm.addEventListener('submit', handleAttendanceSubmission);
    
    const marksEntryForm = document.getElementById('marksEntryForm');
    if (marksEntryForm) marksEntryForm.addEventListener('submit', handleMarksSubmission);

    const staffRegistrationForm = document.getElementById('staffRegistrationForm');
    if (staffRegistrationForm) staffRegistrationForm.addEventListener('submit', handleStaffRegistration);
    
    // NEW STAFF EDIT LISTENER
    const staffEditForm = document.getElementById('staffEditForm');
    if (staffEditForm) staffEditForm.addEventListener('submit', handleSaveStaffEdit);
    // END: NEW STAFF EDIT LISTENER
    
    const feeEntryForm = document.getElementById('feeEntryForm');
    if (feeEntryForm) feeEntryForm.addEventListener('submit', handleFeeEntry);
    
    // NEW: Time Table Listener
    const timetableForm = document.getElementById('timetableForm');
    if (timetableForm) timetableForm.addEventListener('submit', handleTimetableSubmission); 
    // END NEW
    
    // Reports listeners
    document.getElementById('report-filter-type').addEventListener('change', updateReportControls);
    document.getElementById('generate-report-btn').addEventListener('click', handleReportGeneration);
    // Marks-specific control listener
    document.getElementById('report-subject-select').addEventListener('change', handleReportGeneration); 

    // Attendance-specific control listener
    const generateAttendanceBtn = document.getElementById('generate-attendance-report-btn');
    if (generateAttendanceBtn) generateAttendanceBtn.addEventListener('click', handleReportGeneration);

    // Export Button Listener
    document.getElementById('export-csv-btn').addEventListener('click', () => {
        const reportType = document.getElementById('report-filter-type').value;
        const filename = `${reportType}_report_${new Date().toLocaleDateString('en-CA')}.csv`; 
        exportTableToCSV(filename);
    });

    // Initial check to load dashboard or show login
    if (currentUserRole) {
        initializeDashboard();
    } else {
        showSection('login');
    }
});