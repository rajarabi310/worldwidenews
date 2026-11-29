
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("wwnewsAdminToken");

const passwordForm = document.getElementById("password-form");
const message = document.getElementById("message");

const themeToggle = document.getElementById("theme-toggle");
const themeLabel = document.getElementById("theme-label");

// Admin Authentication
if (!token) {
    window.location.href = "./admin-login.html";
}

// Back to Dashboard
document.getElementById("back-btn").addEventListener("click", () => {
    window.location.href = "./admin-dashboard.html";
});

// LOAD SAVED THEME
const savedTheme = localStorage.getItem("wwnewsAdminTheme") || "light";

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.checked = true;
    themeLabel.textContent = "Dark Mode";
} else {
    themeLabel.textContent = "Light Mode";
}

// CHANGE THEME
themeToggle.addEventListener("change", () => {

    if (themeToggle.checked) {
        document.body.classList.add("dark-mode");

        localStorage.setItem("wwnewsAdminTheme", "dark");

        themeLabel.textContent = "Dark Mode";

    } else {
        document.body.classList.remove("dark-mode");

        localStorage.setItem("wwnewsAdminTheme", "light");

        themeLabel.textContent = "Light Mode";
    }

});

// CHANGE PASSWORD
passwordForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const currentPassword =
        document.getElementById("current-password").value;

    const newPassword =
        document.getElementById("new-password").value;

    const confirmPassword =
        document.getElementById("confirm-password").value;

    if (newPassword !== confirmPassword) {
        message.textContent = "New passwords do not match.";
        message.style.color = "red";
        return;
    }

    try {

        const response = await fetch(`${API_URL}/admin/change-password`, {
            method: "PUT",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Password update failed.");
        }

        message.textContent = data.message;
        message.style.color = "green";

        passwordForm.reset();

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "red";

    }

});

// ADMIN LOGOUT
document.getElementById("logout-btn").addEventListener("click", () => {

    localStorage.removeItem("wwnewsAdminToken");
    localStorage.removeItem("wwnewsAdmin");

    window.location.href = "./admin-login.html";

});
