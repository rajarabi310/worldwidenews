
document.addEventListener("DOMContentLoaded", loadCategoryNews);

const API_URL = "http://localhost:5000/api/news";

async function loadCategoryNews() {

    const container = document.querySelector("[data-category]");
    if (!container) return;

    const category = container.dataset.category.toLowerCase();

    container.innerHTML = "<p>Loading news...</p>";

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("News API request failed");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.news)) {
            throw new Error("Invalid API response");
        }

        // Only Published News
        const newsList = data.news
            .filter(news => {
                const newsCategory = (news.category || "")
                    .trim()
                    .toLowerCase();

                const normalizedCategory =
                    newsCategory === "busniess"
                        ? "business"
                        : newsCategory;

                return news.status === "Published" &&
                    normalizedCategory === category;
            })
            .sort((a, b) => {
                return new Date(b.createdAt) - new Date(a.createdAt);
            });

        container.innerHTML = "";

        if (newsList.length === 0) {

            container.innerHTML =
                `<p>No Published ${category} News Available.</p>`;

            return;
        }

        newsList.forEach(news => {

            const card = document.createElement("article");
            card.className = "latest-card";

            // IMAGE
            if (news.image) {

                const image = document.createElement("img");

                image.src = news.image.startsWith("http")
                    ? news.image
                    : `http://localhost:5000/${news.image.replace(/^\/+/, "")}`;

                image.alt = news.title || "News image";
                image.loading = "lazy";

                image.onerror = function () {
                    this.style.display = "none";
                };

                card.appendChild(image);
            }

            // CONTENT
            const content = document.createElement("div");
            content.className = "latest-content";

            // CATEGORY
            const categoryLabel = document.createElement("span");
            categoryLabel.className = "category";
            categoryLabel.textContent = news.category || "World";

            content.appendChild(categoryLabel);

            // TITLE
            const heading = document.createElement("h3");

            const titleLink = document.createElement("a");

            titleLink.href =
                `./news-detail.html?id=${encodeURIComponent(news._id)}`;

            titleLink.textContent = news.title || "Untitled News";

            heading.appendChild(titleLink);
            content.appendChild(heading);

            // DESCRIPTION
            const description = document.createElement("p");
            description.textContent = news.description || "";

            content.appendChild(description);

            // DATE
            const date = document.createElement("span");
            date.className = "story-time";

            date.textContent = news.createdAt
                ? new Date(news.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                })
                : "";

            content.appendChild(date);

            card.appendChild(content);

            container.appendChild(card);

        });

    } catch (error) {

        console.error("Category News Error:", error);

        container.innerHTML =
            "<p>News load nahi ho saki. Backend check karein.</p>";
    }
}
