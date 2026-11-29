
(function () {
    const THEME_KEY = "wwnewsTheme";

    function applyWebsiteTheme() {
        const savedTheme = localStorage.getItem(THEME_KEY) || "system";

        let activeTheme = savedTheme;

        if (savedTheme === "system") {
            activeTheme = window.matchMedia(
                "(prefers-color-scheme: dark)"
            ).matches ? "dark" : "light";
        }

        // Apply theme to the whole website
        document.documentElement.classList.toggle(
            "dark-mode",
            activeTheme === "dark"
        );

        document.body.classList.toggle(
            "dark-mode",
            activeTheme === "dark"
        );
    }

    // Apply theme when page loads
    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            applyWebsiteTheme
        );
    } else {
        applyWebsiteTheme();
    }

    // Update automatically if device theme changes
    window.matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", function () {
            if (localStorage.getItem(THEME_KEY) === "system") {
                applyWebsiteTheme();
            }
        });

    // Make function available to other page scripts
    window.applyWebsiteTheme = applyWebsiteTheme;
})();
