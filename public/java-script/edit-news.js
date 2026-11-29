
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("wwnewsAdminToken");
const adminData = localStorage.getItem("wwnewsAdmin");

const params = new URLSearchParams(window.location.search);
const newsId = params.get("id");

const editForm = document.getElementById("edit-news-form");
const updateBtn = document.getElementById("update-btn");
const message = document.getElementById("edit-message");
const categorySelect = document.getElementById("category");

// CHECK ADMIN LOGIN
if (!token || !adminData) {
    window.location.href = "./admin-login.html";
}

// CHECK NEWS ID
if (!newsId) {
    alert("News ID missing!");
    window.location.href = "./manage-news.html";
}

// APPLY SAVED THEME
const savedTheme = localStorage.getItem("wwnewsAdminTheme") || "light";

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}

// LOGOUT
document.getElementById("logout-btn").addEventListener("click", function () {
    localStorage.removeItem("wwnewsAdminToken");
    localStorage.removeItem("wwnewsAdmin");
    window.location.href = "./admin-login.html";
});

// CANCEL
document.getElementById("cancel-btn").addEventListener("click", function () {
    window.location.href = "./manage-news.html";
});

// LOAD CATEGORIES FROM DATABASE
async function loadCategories(selectedCategory) {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Categories load nahi ho sakin.");
        }

        categorySelect.innerHTML =
            `<option value="">Select Category</option>`;

        let categoryExists = false;

        (data.categories || []).forEach(category => {
            const option = document.createElement("option");

            option.value = category.name;
            option.textContent = category.name;

            if (category.name === selectedCategory) {
                option.selected = true;
                categoryExists = true;
            }

            categorySelect.appendChild(option);
        });

        // Preserve old category if it was removed from Categories Management
        if (selectedCategory && !categoryExists) {
            const oldOption = document.createElement("option");
            oldOption.value = selectedCategory;
            oldOption.textContent = selectedCategory + " (Existing category)";
            oldOption.selected = true;

            categorySelect.appendChild(oldOption);
        }

        if (!categorySelect.options.length) {
            categorySelect.innerHTML =
                `<option value="">No categories available</option>`;
        }

    } catch (error) {
        console.error("Category Loading Error:", error);

        categorySelect.innerHTML =
            `<option value="">Failed to load categories</option>`;

        throw error;
    }
}

// LOAD EXISTING NEWS
async function loadNewsDetails() {
    try {
        const response = await fetch(`${API_URL}/news/${newsId}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "News load nahi ho saki.");
        }

        const news = data.news;

        document.getElementById("title").value = news.title || "";

        // LOAD CATEGORIES AND SELECT EXISTING CATEGORY
        await loadCategories(news.category || "");

        document.getElementById("author").value = news.author || "";
        document.getElementById("description").value = news.description || "";
        document.getElementById("content").value = news.content || "";
        document.getElementById("status").value = news.status || "Draft";

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
        message.style.color = "red";
    }
}

// UPDATE NEWS
editForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    updateBtn.disabled = true;
    updateBtn.textContent = "Updating...";

    const updatedNews = {
        title: document.getElementById("title").value.trim(),
        category: categorySelect.value,
        author: document.getElementById("author").value.trim(),
        description: document.getElementById("description").value.trim(),
        content: document.getElementById("content").value.trim(),
        status: document.getElementById("status").value
    };

    try {
        const response = await fetch(`${API_URL}/news/${newsId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(updatedNews)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "News update nahi hui.");
        }

        message.textContent = "News updated successfully!";
        message.style.color = "green";

        setTimeout(() => {
            window.location.href = "./manage-news.html";
        }, 1000);

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        updateBtn.disabled = false;
        updateBtn.textContent = "Update News";
    }
});

// INITIAL LOAD
loadNewsDetails();
