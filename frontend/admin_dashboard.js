const API_BASE = "http://127.0.0.1:4000/api";

let allUsers = [];

async function fetchAllUsers() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "index.html";
        return;
    }

    try {
        // Fetch Admin Profile for Header
        const profileRes = await fetch(`${API_BASE}/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const profileData = await profileRes.json();
        if (profileRes.ok) {
            document.getElementById("admin-info").innerHTML = `
                <span style="color: #1e293b; font-weight: 700;">${profileData.name}</span> 
                <span style="margin: 0 5px; color: #cbd5e1;">|</span> 
                ${profileData.email}
            `;
        }

        // Fetch All Users List
        const res = await fetch(`${API_BASE}/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 401 || res.status === 403) {
            alert("Unauthorized access!");
            window.location.href = "index.html";
            return;
        }

        allUsers = await res.json();
        renderUsers(allUsers);
    } catch (e) {
        console.error("Error fetching data:", e);
    }
}

function renderUsers(users) {
    const tbody = document.getElementById("users-list");
    const countText = document.getElementById("count-text");
    tbody.innerHTML = "";

    countText.textContent = `${users.length} Total Users Found`;

    users.forEach(user => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>
                <button onclick="viewHistory('${user._id}', '${user.name}')" style="background: #2563eb; color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-size: 0.75rem; font-weight: 600;">View History</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function viewHistory(userId, userName) {
    const token = localStorage.getItem("token");
    document.getElementById("modal-title").textContent = `Session History for ${userName}`;
    document.getElementById("history-modal").style.display = "block";
    const logsTbody = document.getElementById("history-logs");
    logsTbody.innerHTML = "<tr><td colspan='2' style='text-align:center; padding:20px;'>Loading history...</td></tr>";

    try {
        const res = await fetch(`${API_BASE}/history?userId=${userId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const logs = await res.json();

        logsTbody.innerHTML = "";
        if (logs.length === 0) {
            logsTbody.innerHTML = "<tr><td colspan='2' style='text-align:center; padding:20px;'>No login history found for this user.</td></tr>";
            return;
        }

        logs.forEach(log => {
            const tr = document.createElement("tr");
            const entry = new Date(log.loginTime).toLocaleString();
            const exit = log.logoutTime ? new Date(log.logoutTime).toLocaleString() : '<span style="color:#10b981;font-weight:600;">Active Session</span>';
            tr.innerHTML = `
                <td style="padding:12px; border-bottom:1px solid #f1f5f9;">${entry}</td>
                <td style="padding:12px; border-bottom:1px solid #f1f5f9;">${exit}</td>
            `;
            logsTbody.appendChild(tr);
        });
    } catch (e) {
        console.error("Error fetching user history:", e);
        logsTbody.innerHTML = "<tr><td colspan='2' style='text-align:center; padding:20px; color:red;'>Error loading history.</td></tr>";
    }
}

function closeModal() {
    document.getElementById("history-modal").style.display = "none";
}

const searchInput = document.getElementById("user-search");
if (searchInput) {
    searchInput.addEventListener("input", (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = allUsers.filter(u =>
            u.name.toLowerCase().includes(term) ||
            u.username.toLowerCase().includes(term) ||
            u.email.toLowerCase().includes(term)
        );
        renderUsers(filtered);
    });
}

document.addEventListener("DOMContentLoaded", fetchAllUsers);

