document.addEventListener("DOMContentLoaded", function () {

    const authButtons = document.getElementById("auth-buttons");
    const userAccount = document.getElementById("user-account");

    const accountBtn = document.getElementById("account-btn");
    const accountDropdown = document.getElementById("account-dropdown");

    const headerUserName = document.getElementById("header-user-name");
    const dropdownUserName = document.getElementById("dropdown-user-name");
    const dropdownUserEmail = document.getElementById("dropdown-user-email");
    const userAvatar = document.getElementById("user-avatar");

    const logoutBtn = document.getElementById("logout-btn");

    // Local Storage se user data lena
    const token = localStorage.getItem("wwnewsToken");
    const savedUser = localStorage.getItem("wwnewsUser");

    let user = null;

    try {
        user = savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
        console.error("User data error:", error);
    }

    // Check karna ke user login hai ya nahi
    if (token && user) {

        authButtons.style.display = "none";
        userAccount.style.display = "block";

        const name = user.name || "User";
        const email = user.email || "";

        // User ka naam show karna
        headerUserName.textContent = name;
        dropdownUserName.textContent = name;
        dropdownUserEmail.textContent = email;

        // Naam ka pehla letter profile icon mein
        userAvatar.textContent = name.charAt(0).toUpperCase();

    } else {

        authButtons.style.display = "flex";
        userAccount.style.display = "none";

    }

    // Dropdown open / close
    accountBtn.addEventListener("click", function () {
        accountDropdown.classList.toggle("show");
    });

    // Dropdown ke bahar click karne par close
    document.addEventListener("click", function (event) {

        if (!userAccount.contains(event.target)) {
            accountDropdown.classList.remove("show");
        }

    });

    // Logout
    logoutBtn.addEventListener("click", function () {

        localStorage.removeItem("wwnewsToken");
        localStorage.removeItem("wwnewsUser");

        window.location.reload();

    });

});