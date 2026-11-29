// APPLY SAVED CMS THEME
const savedTheme = localStorage.getItem("wwnewsAdminTheme") || "light";

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("wwnewsAdminToken");
const adminData = JSON.parse(localStorage.getItem("wwnewsAdmin") || "null");

// Admin login check
if (!token || !adminData) {
    window.location.href = "./admin-login.html";
}

// Dashboard elements
const adminName = document.querySelector(".admin-profile h4");
const totalNewsElement = document.getElementById("total-news");
const publishedElement = document.getElementById("published-news");
const draftElement = document.getElementById("draft-news");
const totalUsersElement = document.getElementById("total-users");
const newsTableBody = document.getElementById("news-table-body");

// Admin information
if (adminName) {
    adminName.textContent = adminData.name;
}

// Date formatting
function formatDate(date) {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Load news in table
function displayNews(news) {
    newsTableBody.innerHTML = "";

    if (!news.length) {
        newsTableBody.innerHTML = `
            <tr>
                <td colspan="6">No news articles found.</td>
            </tr>
        `;
        return;
    }

    news.forEach(item => {
        const row = document.createElement("tr");

        const titleCell = document.createElement("td");
        titleCell.textContent = item.title || "Untitled";

        const categoryCell = document.createElement("td");
        categoryCell.textContent = item.category || "N/A";

        const authorCell = document.createElement("td");
        authorCell.textContent = item.author || "N/A";

        const statusCell = document.createElement("td");
        statusCell.textContent = item.status || "Draft";

        const dateCell = document.createElement("td");
        dateCell.textContent = formatDate(item.createdAt);

        const actionsCell = document.createElement("td");
        actionsCell.textContent = "—";

        row.append(
            titleCell,
            categoryCell,
            authorCell,
            statusCell,
            dateCell,
            actionsCell
        );

        newsTableBody.appendChild(row);
    });
}

// Dashboard data
async function loadDashboard() {
    try {
        // Verify admin
        const adminResponse = await fetch(`${API_URL}/admin/dashboard`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const adminResult = await adminResponse.json();

        if (!adminResponse.ok || !adminResult.success) {
            throw new Error("Admin authentication failed.");
        }

        // Fetch news
        const newsResponse = await fetch(`${API_URL}/news`);
        const newsResult = await newsResponse.json();

        if (!newsResponse.ok || !newsResult.success) {
            throw new Error("Unable to load news.");
        }

        const news = newsResult.news || [];

        // News statistics
        const publishedCount = news.filter(
            item => (item.status || "").toLowerCase() === "published"
        ).length;

        const draftCount = news.filter(
            item => (item.status || "").toLowerCase() === "draft"
        ).length;

        totalNewsElement.textContent = news.length;
        publishedElement.textContent = publishedCount;
        draftElement.textContent = draftCount;

        // Display recent news
        displayNews(news);

        // Fetch total users
        const usersResponse = await fetch(`${API_URL}/admin/users-count`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const usersResult = await usersResponse.json();

        if (usersResponse.ok && usersResult.success) {
            totalUsersElement.textContent = usersResult.totalUsers;
        }

    } catch (error) {
        console.error("Dashboard Error:", error);

        alert(error.message);

        localStorage.removeItem("wwnewsAdminToken");
        localStorage.removeItem("wwnewsAdmin");

        window.location.href = "./admin-login.html";
    }
}

// Logout
function logoutAdmin() {
    localStorage.removeItem("wwnewsAdminToken");
    localStorage.removeItem("wwnewsAdmin");

    window.location.href = "./admin-login.html";
}

// Logout button
document.getElementById("logout-btn").addEventListener("click", logoutAdmin);

// Add news button
document.getElementById("add-news-btn").addEventListener("click", function () {
    window.location.href = "./add-news.html";
});

// Load dashboard
loadDashboard();
