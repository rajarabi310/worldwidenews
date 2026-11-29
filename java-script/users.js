const savedTheme = localStorage.getItem("wwnewsAdminTheme") || "light";

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("wwnewsAdminToken");
const adminData = localStorage.getItem("wwnewsAdmin");

const tableBody = document.getElementById("users-table-body");
const totalUsers = document.getElementById("total-users");
const backBtn = document.getElementById("back-btn");

// Admin authentication check
if (!token || !adminData) {
    window.location.href = "./admin-login.html";
}

// Back to Dashboard
backBtn.addEventListener("click", () => {
    window.location.href = "./admin-dashboard.html";
});

// Load all registered users
async function loadUsers() {
    try {
        const response = await fetch(`${API_URL}/admin/users`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Users load nahi ho sake.");
        }

        totalUsers.textContent = data.totalUsers;

        tableBody.innerHTML = "";

        if (data.users.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="3">Abhi koi registered user nahi hai.</td>
                </tr>
            `;
            return;
        }

        data.users.forEach(user => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = user.name;

            const emailCell = document.createElement("td");
            emailCell.textContent = user.email;

            const dateCell = document.createElement("td");
            dateCell.textContent = new Date(user.createdAt).toLocaleDateString();

            row.append(nameCell, emailCell, dateCell);
            tableBody.appendChild(row);
        });

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="3">${error.message}</td>
            </tr>
        `;
    }
}

loadUsers();