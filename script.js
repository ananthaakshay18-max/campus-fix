// initialize users list with default admin if not already present
(function () {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (!users.find(u => u.user === 'admin')) {
        users.push({
            name: 'Administrator',
            email: 'admin@campus.com',
            user: 'admin',
            pass: 'admin',
            role: 'admin'
        });
        localStorage.setItem('users', JSON.stringify(users));
    }
})();

// register a new user
function register() {
    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let user = document.getElementById("user").value;
    let pass = document.getElementById("pass").value;

    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.user === user)) {
        alert('Username already taken');
        return;
    }

    users.push({ name: name, email: email, user: user, pass: pass, role: 'user' });
    localStorage.setItem('users', JSON.stringify(users));

    alert("Registration Successful");
    window.location = "login.html";
}

// handle login form submission
function login() {
    let u = document.getElementById("loginUser").value;
    let p = document.getElementById("loginPass").value;

    let users = JSON.parse(localStorage.getItem('users')) || [];
    let found = users.find(uobj => uobj.user === u && uobj.pass === p);

    if (found) {
        localStorage.setItem("login", "true");
        localStorage.setItem("role", found.role || 'user');
        localStorage.setItem("currentUser", found.user);
        window.location = "dashboard.html";
    } else {
        document.getElementById("error").innerHTML = "Invalid Login";
    }
}

// guard pages that require login
function checkLogin() {
    if (localStorage.getItem("login") != "true") {
        window.location = "login.html";
    }
}

// update the counts on the dashboard
function updateDashboardStats() {
    let list = JSON.parse(localStorage.getItem("complaints")) || [];
    let total = list.length;
    let solved = list.filter(c => c.status === 'Solved').length;
    let pending = total - solved;

    document.getElementById('totalCount').innerText = total;
    document.getElementById('pendingCount').innerText = pending;
    document.getElementById('solvedCount').innerText = solved;

    // also show the "clear all" button for admins
    if (localStorage.getItem('role') === 'admin') {
        let btn = document.getElementById('adminClear');
        if (btn) btn.style.display = 'block';
    }
}

// logout the current user
function logout() {
    localStorage.removeItem("login");
    localStorage.removeItem("role");
    localStorage.removeItem("currentUser");
}

// submit a complaint from the form
function submitComplaint() {
    let title = document.getElementById("title").value;
    let category = document.getElementById("category").value;
    let desc = document.getElementById("desc").value;

    let complaint = {
        title: title,
        category: category,
        desc: desc,
        status: "Pending"
    };

    let list = JSON.parse(localStorage.getItem("complaints")) || [];
    list.push(complaint);
    localStorage.setItem("complaints", JSON.stringify(list));

    document.getElementById("msg").innerHTML = "Complaint Submitted Successfully";

    // reset inputs so refresh won't resubmit
    document.getElementById("title").value = "";
    document.getElementById("category").selectedIndex = 0;
    document.getElementById("desc").value = "";

    // after a short pause, send user back to dashboard
    setTimeout(function () {
        window.location = "dashboard.html";
    }, 2000);

    return false;
}

// populate the complaints table (admins see a solve button)
function loadComplaints() {
    let list = JSON.parse(localStorage.getItem("complaints")) || [];
    let table = document.getElementById("table");
    let role = localStorage.getItem("role") || 'user';

    table.innerHTML = '';

    list.forEach(function (c, idx) {
        let actions = '';
        if (role === 'admin') {
            actions = '<button class="btn" onclick="solveComplaint(' + idx + ')">Solve</button>';
        }
        table.innerHTML +=
            '<tr>' +
            '<td>' + c.title + '</td>' +
            '<td>' + c.category + '</td>' +
            '<td>' + c.desc + '</td>' +
            '<td>' + c.status + '</td>' +
            '<td>' + actions + '</td>' +
            '</tr>';
    });
}

// solve (delete) a complaint and refresh stats
function solveComplaint(index) {
    let list = JSON.parse(localStorage.getItem("complaints")) || [];
    if (list[index]) {
        list.splice(index, 1);
        localStorage.setItem("complaints", JSON.stringify(list));
    }
    loadComplaints();
    if (typeof updateDashboardStats === 'function') updateDashboardStats();
}

// remove all complaints at once (admin only)
function clearAllComplaints() {
    if (confirm('Are you sure you want to delete all complaints?')) {
        localStorage.removeItem('complaints');
        loadComplaints();
        if (typeof updateDashboardStats === 'function') updateDashboardStats();
    }
}
