
// APPLY SAVED THEME
const savedTheme = localStorage.getItem("wwnewsAdminTheme") || "light";

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}

const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("wwnewsAdminToken");
const adminData = localStorage.getItem("wwnewsAdmin");

const newsForm = document.getElementById("news-form");
const logoutBtn = document.getElementById("logout-btn");
const categorySelect = document.getElementById("category");

// ADMIN AUTHENTICATION
if (!token || !adminData) {
    window.location.href = "./admin-login.html";
}

// LOGOUT
logoutBtn.addEventListener("click", function () {
    localStorage.removeItem("wwnewsAdminToken");
    localStorage.removeItem("wwnewsAdmin");

    window.location.href = "./admin-login.html";
});

// LOAD CATEGORIES FROM DATABASE
async function loadCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Categories could not be loaded.");
        }

        categorySelect.innerHTML = "";

        if (!data.categories || data.categories.length === 0) {
            categorySelect.innerHTML =
                `<option value="">No categories available</option>`;
            return;
        }

        categorySelect.innerHTML =
            `<option value="">Select Category</option>`;

        data.categories.forEach(category => {
            const option = document.createElement("option");

            option.value = category.name;
            option.textContent = category.name;

            categorySelect.appendChild(option);
        });

    } catch (error) {
        console.error("Category Loading Error:", error);

        categorySelect.innerHTML =
            `<option value="">Failed to load categories</option>`;

        alert("Categories load nahi ho sakin. Backend check karo.");
    }
}

// ADD NEWS
newsForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const submitButton = e.submitter;
    const status = submitButton.value;

    const formData = new FormData(newsForm);

    // SET ARTICLE STATUS
    formData.set("status", status);

    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    try {
        const response = await fetch(`${API_URL}/news`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "News could not be saved.");
        }

        alert(
            status === "Published"
                ? "News published successfully!"
                : "News saved as draft successfully!"
        );

        newsForm.reset();

    } catch (error) {
        console.error("Add News Error:", error);
        alert(error.message);

    } finally {
        submitButton.disabled = false;

        submitButton.textContent =
            status === "Published" ? "Publish News" : "Save as Draft";
    }
});

// RUN CATEGORY LOADING
loadCategories();