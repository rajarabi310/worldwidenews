
// =====================================
// BACKEND API URL
// =====================================

const API_URL = "http://localhost:5000/api/auth";


// =====================================
// HELPER: SAFE JSON RESPONSE
// =====================================

async function getResponseData(response) {
    const text = await response.text();

    try {
        return JSON.parse(text);
    } catch {
        throw new Error(
            "Server returned HTML instead of JSON. API URL check karo."
        );
    }
}


// =====================================
// SIGNUP FUNCTIONALITY
// =====================================

const signupForm = document.getElementById("signup-form");

if (signupForm) {

    signupForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm-password").value;
        const terms = document.getElementById("terms").checked;

        const message = document.getElementById("signup-message");
        const button = document.getElementById("signup-btn");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.style.color = "red";
            return;
        }

        if (password.length < 8) {
            message.textContent = "Password must be at least 8 characters.";
            message.style.color = "red";
            return;
        }

        if (!terms) {
            message.textContent = "Please accept Terms and Privacy Policy.";
            message.style.color = "red";
            return;
        }

        try {

            button.disabled = true;
            button.textContent = "Sending Verification Code...";

            const response = await fetch(`${API_URL}/send-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            const data = await getResponseData(response);

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Signup failed!");
            }

            sessionStorage.setItem("pendingSignupEmail", email);

            message.textContent = "Verification code sent to your email!";
            message.style.color = "green";

            setTimeout(() => {
                window.location.href = "./verify-otp.html";
            }, 1000);

        } catch (error) {

            message.textContent = error.message;
            message.style.color = "red";

        } finally {

            button.disabled = false;
            button.textContent = "Create Account";

        }

    });

}


// =====================================
// OTP VERIFICATION FUNCTIONALITY
// =====================================

const otpForm =
    document.getElementById("verify-otp-form") ||
    document.getElementById("otp-form");

if (otpForm) {

    const pendingEmail = sessionStorage.getItem("pendingSignupEmail");

    const emailDisplay = document.getElementById("otp-email");

    if (emailDisplay && pendingEmail) {
        emailDisplay.textContent = pendingEmail;
    }

    otpForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const otpInput = document.getElementById("otp");
        const message = document.getElementById("verify-otp-message");
        const button = document.getElementById("verify-otp-btn");

        const otp = otpInput.value.trim();

        if (!pendingEmail) {
            message.textContent = "Signup session expired. Please signup again.";
            message.style.color = "red";
            return;
        }

        if (!/^\d{6}$/.test(otp)) {
            message.textContent = "Please enter a valid 6-digit OTP.";
            message.style.color = "red";
            return;
        }

        try {

            button.disabled = true;
            button.textContent = "Verifying...";

            const response = await fetch(`${API_URL}/verify-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: pendingEmail,
                    otp
                })
            });

            const data = await getResponseData(response);

            if (!response.ok || !data.success) {
                throw new Error(data.message || "OTP verification failed!");
            }

            sessionStorage.removeItem("pendingSignupEmail");

            message.textContent = "Email verified! Account created successfully.";
            message.style.color = "green";

            setTimeout(() => {
                window.location.href = "./login.html";
            }, 1500);

        } catch (error) {

            message.textContent = error.message;
            message.style.color = "red";

        } finally {

            button.disabled = false;
            button.textContent = "Verify OTP";

        }

    });

}


// =====================================
// LOGIN FUNCTIONALITY
// =====================================

const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("login-message");
        const button = document.getElementById("login-btn");

        try {

            button.disabled = true;
            button.textContent = "Signing In...";

            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await getResponseData(response);

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Invalid email or password!");
            }

            if (!data.token || !data.user) {
                throw new Error("Login response is missing user or token.");
            }

            localStorage.setItem("wwnewsToken", data.token);
            localStorage.setItem("wwnewsUser", JSON.stringify(data.user));

            message.textContent = "Login successful! Redirecting...";
            message.style.color = "green";

            setTimeout(() => {
                window.location.href = "./home.html";
            }, 1000);

        } catch (error) {

            message.textContent = error.message;
            message.style.color = "red";

        } finally {

            button.disabled = false;
            button.textContent = "Sign In";

        }

    });

}


// =====================================
// FORGOT PASSWORD FUNCTIONALITY
// =====================================

const forgotPasswordForm = document.getElementById("forgot-password-form");

if (forgotPasswordForm) {

    forgotPasswordForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("forgot-email").value.trim();

        const message = document.getElementById("forgot-message");
        const button = document.getElementById("forgot-password-btn");

        try {

            button.disabled = true;
            button.textContent = "Sending Code...";

            const response = await fetch(`${API_URL}/forgot-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email })
            });

            const data = await getResponseData(response);

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to send verification code.");
            }

            sessionStorage.setItem("pendingResetEmail", email);

            message.textContent = data.message;
            message.style.color = "green";

            setTimeout(() => {
                window.location.href = "./reset-password.html";
            }, 1200);

        } catch (error) {

            message.textContent = error.message;
            message.style.color = "red";

        } finally {

            button.disabled = false;
            button.textContent = "Send Verification Code";

        }

    });

}


// =====================================
// RESET PASSWORD FUNCTIONALITY
// =====================================

const resetPasswordForm = document.getElementById("reset-password-form");

if (resetPasswordForm) {

    const resetEmailInput = document.getElementById("reset-email");

    const pendingResetEmail = sessionStorage.getItem("pendingResetEmail");

    if (pendingResetEmail && resetEmailInput) {
        resetEmailInput.value = pendingResetEmail;
    }

    resetPasswordForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = resetEmailInput.value.trim();

        const otp = document.getElementById("reset-otp").value.trim();

        const newPassword = document.getElementById("new-password").value;

        const confirmPassword = document.getElementById("confirm-password").value;

        const message = document.getElementById("reset-message");

        const button = document.getElementById("reset-password-btn");

        if (!/^\d{6}$/.test(otp)) {
            message.textContent = "Please enter a valid 6-digit OTP.";
            message.style.color = "red";
            return;
        }

        if (newPassword.length < 8) {
            message.textContent = "Password must be at least 8 characters.";
            message.style.color = "red";
            return;
        }

        if (newPassword !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.style.color = "red";
            return;
        }

        try {

            button.disabled = true;
            button.textContent = "Resetting Password...";

            const response = await fetch(`${API_URL}/reset-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    otp,
                    newPassword
                })
            });

            const data = await getResponseData(response);

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Password reset failed!");
            }

            sessionStorage.removeItem("pendingResetEmail");

            message.textContent = "Password changed successfully! Redirecting to login...";
            message.style.color = "green";

            resetPasswordForm.reset();

            setTimeout(() => {
                window.location.href = "./login.html";
            }, 1800);

        } catch (error) {

            message.textContent = error.message;
            message.style.color = "red";

        } finally {

            button.disabled = false;
            button.textContent = "Reset Password";

        }

    });

}
