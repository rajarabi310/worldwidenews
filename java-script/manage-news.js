
const savedTheme = localStorage.getItem("wwnewsAdminTheme") || "light";

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}

const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("wwnewsAdminToken");
const adminData = localStorage.getItem("wwnewsAdmin");

const newsTableBody = document.getElementById("news-table-body");
const logoutBtn = document.getElementById("logout-btn");

if (!token || !adminData) {
    window.location.href = "./admin-login.html";
}

// LOGOUT
logoutBtn.addEventListener("click", function () {
    localStorage.removeItem("wwnewsAdminToken");
    localStorage.removeItem("wwnewsAdmin");

    window.location.href = "./admin-login.html";
});

// DATE FORMAT
function formatDate(date) {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// LOAD ALL NEWS
async function loadNews() {
    try {
        const response = await fetch(`${API_URL}/news`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("News load nahi ho saki.");
        }

        newsTableBody.innerHTML = "";

        const news = data.news || [];

        if (news.length === 0) {
            newsTableBody.innerHTML = `
                <tr>
                    <td colspan="6">No news articles found.</td>
                </tr>
            `;
            return;
        }

        news.forEach(item => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(item.title || "Untitled")}</td>
                <td>${escapeHTML(item.category || "N/A")}</td>
                <td>${escapeHTML(item.author || "N/A")}</td>
                <td>${escapeHTML(item.status || "Draft")}</td>
                <td>${formatDate(item.createdAt)}</td>
                <td>
                    <button class="edit-btn" data-id="${item._id}">
                        Edit
                    </button>

                    <button class="delete-btn" data-id="${item._id}">
                        Delete
                    </button>
                </td>
            `;

            newsTableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Manage News Error:", error);

        newsTableBody.innerHTML = `
            <tr>
                <td colspan="6">${escapeHTML(error.message)}</td>
            </tr>
        `;
    }
}

// HTML SAFETY
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// EDIT AND DELETE BUTTONS
newsTableBody.addEventListener("click", async function (e) {

    // EDIT NEWS
    const editButton = e.target.closest(".edit-btn");

    if (editButton) {
        const newsId = editButton.dataset.id;

        window.location.href =
            `./edit-news.html?id=${encodeURIComponent(newsId)}`;

        return;
    }

    // DELETE NEWS
    const deleteButton = e.target.closest(".delete-btn");

    if (deleteButton) {

        const newsId = deleteButton.dataset.id;

        const confirmDelete = confirm(
            "Are you sure you want to delete this news article?"
        );

        if (!confirmDelete) return;

        deleteButton.disabled = true;
        deleteButton.textContent = "Deleting...";

        try {
            const response = await fetch(`${API_URL}/news/${newsId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "News delete nahi ho saki.");
            }

            alert("News deleted successfully!");

            loadNews();

        } catch (error) {
            console.error("Delete News Error:", error);
            alert(error.message);

            deleteButton.disabled = false;
            deleteButton.textContent = "Delete";
        }
    }
});

// INITIAL LOAD
loadNews();
