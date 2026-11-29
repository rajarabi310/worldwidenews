
document.addEventListener("DOMContentLoaded", function () {

    // Login information
    const token = localStorage.getItem("wwnewsToken");
    const savedUser = localStorage.getItem("wwnewsUser");

    // Check login status
    if (!token || !savedUser) {
        window.location.href = "./login.html";
        return;
    }

    let user;

    try {
        user = JSON.parse(savedUser);
    } catch (error) {
        alert("User information is invalid. Please login again.");
        window.location.href = "./login.html";
        return;
    }

    // Profile elements
    const profileName = document.getElementById("profile-name");
    const profileEmail = document.getElementById("profile-email");
    const detailName = document.getElementById("detail-name");
    const detailEmail = document.getElementById("detail-email");
    const profileAvatar = document.getElementById("profile-avatar");

    // User information
    const name = user.name || "User";
    const email = user.email || "";

    // Display profile information
    profileName.textContent = name;
    profileEmail.textContent = email;

    detailName.textContent = name;
    detailEmail.textContent = email;

    // Profile avatar initial
    profileAvatar.textContent = name.charAt(0).toUpperCase();

});
