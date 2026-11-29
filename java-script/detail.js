
document.addEventListener("DOMContentLoaded", async function () {

    const API_URL = "http://localhost:5000/api";

    const container = document.getElementById("news-detail-container");

    // Agar News Detail page nahi hai to script stop
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const newsId = urlParams.get("id");

    if (!newsId) {
        showNotFound();
        return;
    }

    // LOAD NEWS FROM DATABASE
    async function loadNews() {
        try {
            const response = await fetch(`${API_URL}/news/${encodeURIComponent(newsId)}`);
            const data = await response.json();

            if (!response.ok || !data.success || !data.news) {
                throw new Error("News not found.");
            }

            const news = data.news;

            // Only show published news
            if (news.status !== "Published") {
                showNotFound();
                return;
            }

            document.getElementById("news-category").textContent =
                news.category || "";

            document.getElementById("news-title").textContent =
                news.title || "";

            document.getElementById("news-description").textContent =
                news.description || "";

            document.getElementById("news-author").textContent =
                "By " + (news.author || "News Desk");

            document.getElementById("news-date").textContent =
                news.createdAt
                    ? new Date(news.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                    })
                    : "";

            const newsImage = document.getElementById("news-image");

            if (newsImage) {
                newsImage.src = news.image
                    ? (news.image.startsWith("http")
                        ? news.image
                        : `http://localhost:5000/${news.image.replace(/^\/+/, "")}`)
                    : "";

                newsImage.alt = news.title || "News Image";
            }

            document.getElementById("news-content").innerHTML =
                news.content || "";

            document.title = news.title + " | WORLD WIDE NEWS";

        } catch (error) {
            console.error("News Detail Error:", error);
            showNotFound();
        }
    }

    // NEWS NOT FOUND
    function showNotFound() {
        container.innerHTML = `
            <div class="news-not-found">
                <h1>News Not Found</h1>
                <p>The news you are looking for does not exist or is not published.</p>
                <a href="index.html">Back to Home</a>
            </div>
        `;
    }

    loadNews();

});
