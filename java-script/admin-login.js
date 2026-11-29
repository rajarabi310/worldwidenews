const loginForm = document.getElementById("admin-login-form");
const loginMessage = document.getElementById("login-message");
const loginBtn = document.getElementById("login-btn");

loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Logging in...";
    loginMessage.style.color = "#6b7280";
    loginBtn.disabled = true;

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/admin-login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Admin login failed.");
        }

        // Admin session alag store hogi
        localStorage.setItem("wwnewsAdminToken", data.token);
        localStorage.setItem("wwnewsAdmin", JSON.stringify(data.admin));

        loginMessage.textContent = "Login successful!";
        loginMessage.style.color = "green";

        window.location.href = "./admin-dashboard.html";

    } catch (error) {
        loginMessage.textContent = error.message;
        loginMessage.style.color = "red";
    } finally {
        loginBtn.disabled = false;
    }
});