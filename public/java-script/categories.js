const savedTheme = localStorage.getItem("wwnewsAdminTheme") || "light";

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("wwnewsAdminToken");
const adminData = localStorage.getItem("wwnewsAdmin");

const categoryForm = document.getElementById("category-form");
const categoryId = document.getElementById("category-id");
const categoryName = document.getElementById("category-name");
const categoryDescription = document.getElementById("category-description");
const tableBody = document.getElementById("categories-table-body");
const message = document.getElementById("category-message");
const saveBtn = document.getElementById("save-btn");

if (!token || !adminData) {
    window.location.href = "./admin-login.html";
}

// BACK TO DASHBOARD
document.getElementById("back-btn").addEventListener("click", function () {
    window.location.href = "./admin-dashboard.html";
});

// CANCEL EDIT
document.getElementById("cancel-btn").addEventListener("click", resetForm);

// HTML SAFETY
function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// DATE FORMAT
function formatDate(date) {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// LOAD CATEGORIES
async function loadCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Categories load nahi ho sakin.");
        }

        tableBody.innerHTML = "";

        const categories = data.categories || [];

        if (categories.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="4">No categories found.</td>
                </tr>
            `;
            return;
        }

        categories.forEach(category => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(category.name)}</td>
                <td>${escapeHTML(category.description || "No description")}</td>
                <td>${formatDate(category.createdAt)}</td>
                <td>
                    <button class="edit-btn" data-id="${escapeHTML(category._id)}">
                        Edit
                    </button>

                    <button class="delete-btn" data-id="${escapeHTML(category._id)}">
                        Delete
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error(error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="4">${escapeHTML(error.message)}</td>
            </tr>
        `;
    }
}

// ADD OR UPDATE CATEGORY
categoryForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const id = categoryId.value;

    const categoryData = {
        name: categoryName.value.trim(),
        description: categoryDescription.value.trim()
    };

    if (!categoryData.name) {
        message.textContent = "Category name is required.";
        message.style.color = "red";
        return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {
        const response = await fetch(
            id
                ? `${API_URL}/categories/${id}`
                : `${API_URL}/categories`,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(categoryData)
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Category save nahi hui.");
        }

        message.textContent = data.message;
        message.style.color = "green";

        resetForm();
        await loadCategories();

        message.textContent = data.message;
        message.style.color = "green";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = categoryId.value ? "Update Category" : "Add Category";
    }
});

// EDIT AND DELETE BUTTONS
tableBody.addEventListener("click", async function (e) {

    const editButton = e.target.closest(".edit-btn");
    const deleteButton = e.target.closest(".delete-btn");

    // EDIT
    if (editButton) {
        const id = editButton.dataset.id;

        try {
            const response = await fetch(`${API_URL}/categories`);
            const data = await response.json();

            const category = data.categories.find(item => item._id === id);

            if (!category) {
                throw new Error("Category not found.");
            }

            categoryId.value = category._id;
            categoryName.value = category.name;
            categoryDescription.value = category.description || "";

            document.getElementById("form-heading").textContent = "Edit Category";
            saveBtn.textContent = "Update Category";

            message.textContent = "Editing category...";
            message.style.color = "#555";

            window.scrollTo({ top: 0, behavior: "smooth" });

        } catch (error) {
            alert(error.message);
        }
    }

    // DELETE
    if (deleteButton) {
        const id = deleteButton.dataset.id;

        const confirmed = confirm("Are you sure you want to delete this category?");

        if (!confirmed) return;

        try {
            const response = await fetch(`${API_URL}/categories/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Category delete nahi hui.");
            }

            resetForm();
            await loadCategories();

            message.textContent = "Category deleted successfully!";
            message.style.color = "green";

        } catch (error) {
            alert(error.message);
        }
    }
});

// RESET FORM
function resetForm() {
    categoryForm.reset();
    categoryId.value = "";

    document.getElementById("form-heading").textContent = "Add New Category";
    saveBtn.textContent = "Add Category";

    message.textContent = "";
}

// INITIAL LOAD
loadCategories();
