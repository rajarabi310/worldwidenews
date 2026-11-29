
document.addEventListener("DOMContentLoaded", loadHomepageNews);

const NEWS_API_URL = "http://localhost:5000/api/news";
const SAVED_NEWS_API_URL = "http://localhost:5000/api/saved-news";
const NEWS_DETAIL_PAGE = "./news-detail.html";

let savedNewsIds = new Set();

// LOAD SAVED NEWS IDS
async function loadSavedNewsIds() {
    const token = localStorage.getItem("wwnewsToken");

    if (!token) {
        savedNewsIds = new Set();
        return;
    }

    try {
        const response = await fetch(SAVED_NEWS_API_URL, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Saved news load nahi hui.");
        }

        const data = await response.json();

        const savedNews = data.savedNews || [];

        savedNewsIds = new Set(
            savedNews.map(news => String(news._id || news))
        );

    } catch (error) {
        console.error("Saved News Error:", error);
        savedNewsIds = new Set();
    }
}

// CREATE SAVE / UNSAVE BUTTON
function createSaveButton(news) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = "save-news-btn";

    const newsId = String(news._id);

    function updateButton() {
        const isSaved = savedNewsIds.has(newsId);

        button.textContent = isSaved
            ? "✓ Saved"
            : "☆ Save News";

        button.setAttribute(
            "aria-pressed",
            String(isSaved)
        );
    }

    updateButton();

    button.addEventListener("click", async function () {

        const token = localStorage.getItem("wwnewsToken");

        if (!token) {
            alert("News save karne ke liye pehle login karein.");

            window.location.href = "./login.html";
            return;
        }

        button.disabled = true;

        try {

            const isSaved = savedNewsIds.has(newsId);

            const response = await fetch(
                `${SAVED_NEWS_API_URL}/${encodeURIComponent(newsId)}`,
                {
                    method: isSaved ? "DELETE" : "POST",

                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "News save nahi ho saki."
                );
            }

            if (isSaved) {
                savedNewsIds.delete(newsId);
            } else {
                savedNewsIds.add(newsId);
            }

            updateButton();

        } catch (error) {

            console.error("Save News Error:", error);

            alert(error.message || "Kuch ghalat ho gaya.");

        } finally {

            button.disabled = false;

        }
    });

    return button;
}

// CATEGORY NAME FIX
function normalizeCategory(category = "") {

    const value = category.trim().toLowerCase();

    const aliases = {
        "busniess": "business",
        "business & finance": "business",
        "world affairs": "world",
        "science & discoveries": "science"
    };

    return aliases[value] || value;
}

// IMAGE URL
function getImageUrl(imagePath) {

    if (!imagePath) return "";

    if (imagePath.startsWith("http")) return imagePath;

    return `http://localhost:5000/${imagePath.replace(/^\/+/, "")}`;
}

// NEWS DETAIL LINK
function getNewsLink(news) {

    return `${NEWS_DETAIL_PAGE}?id=${encodeURIComponent(news._id)}`;
}

// DATE FORMAT
function formatNewsDate(dateValue) {

    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// CREATE IMAGE
function createNewsImage(news) {

    const image = document.createElement("img");

    image.src = getImageUrl(news.image);
    image.alt = news.title || "News image";
    image.loading = "lazy";

    image.onerror = function () {
        this.style.display = "none";
    };

    return image;
}

// CREATE LINK
function createNewsLink(news, text, className = "") {

    const link = document.createElement("a");

    link.href = getNewsLink(news);
    link.textContent = text;

    if (className) link.className = className;

    return link;
}

// CATEGORY LABEL
function createCategoryLabel(news, className = "category") {

    const label = document.createElement("span");

    label.className = className;
    label.textContent = news.category || "NEWS";

    return label;
}

// EMPTY MESSAGE
function showEmpty(container, message) {

    if (!container) return;

    container.innerHTML = "";

    const paragraph = document.createElement("p");

    paragraph.textContent = message;

    container.appendChild(paragraph);
}

// LATEST NEWS CARD
function createLatestCard(news) {

    const card = document.createElement("article");

    card.className = "latest-card";

    card.appendChild(createNewsImage(news));

    const content = document.createElement("div");

    content.className = "latest-content";

    content.appendChild(createCategoryLabel(news));

    const title = document.createElement("h3");

    title.appendChild(
        createNewsLink(news, news.title || "Untitled news")
    );

    content.appendChild(title);

    const description = document.createElement("p");

    description.textContent = news.description || "";

    content.appendChild(description);

    const date = document.createElement("span");

    date.className = "story-time";
    date.textContent = formatNewsDate(news.createdAt);

    content.appendChild(date);

    content.appendChild(createSaveButton(news));

    card.appendChild(content);

    return card;
}

// BREAKING NEWS
function renderBreakingNews(newsList) {

    const container = document.getElementById(
        "breaking-news-container"
    );

    if (!container) return;

    container.innerHTML = "";

    newsList.slice(0, 4).forEach(news => {

        const item = document.createElement("article");

        item.className = "breaking-item";

        item.appendChild(createCategoryLabel(news));

        const heading = document.createElement("h3");

        heading.appendChild(
            createNewsLink(news, news.title || "Untitled news")
        );

        item.appendChild(heading);

        const date = document.createElement("small");

        date.textContent = formatNewsDate(news.createdAt);

        item.appendChild(date);

        item.appendChild(createSaveButton(news));

        container.appendChild(item);

    });

    if (!newsList.length) {

        showEmpty(
            container,
            "Abhi koi Published News available nahi hai."
        );

    }
}

// FEATURED NEWS
function renderFeaturedNews(newsList) {

    const mainContainer = document.getElementById(
        "featured-news-container"
    );

    const sideContainer = document.getElementById(
        "featured-side-container"
    );

    if (mainContainer) mainContainer.innerHTML = "";

    if (sideContainer) sideContainer.innerHTML = "";

    if (!newsList.length) {

        showEmpty(
            mainContainer,
            "Abhi koi Published News available nahi hai."
        );

        showEmpty(
            sideContainer,
            "More stories yahan show hongi."
        );

        return;
    }

    const featured = newsList[0];

    const article = document.createElement("article");

    article.className = "main-story";

    article.appendChild(createNewsImage(featured));

    const content = document.createElement("div");

    content.className = "story-content";

    content.appendChild(createCategoryLabel(featured));

    const heading = document.createElement("h1");

    heading.appendChild(
        createNewsLink(featured, featured.title || "Untitled news")
    );

    content.appendChild(heading);

    const description = document.createElement("p");

    description.textContent = featured.description || "";

    content.appendChild(description);

    const date = document.createElement("span");

    date.className = "story-time";

    date.textContent = `Published ${formatNewsDate(featured.createdAt)}`;

    content.appendChild(date);

    content.appendChild(createSaveButton(featured));

    article.appendChild(content);

    if (mainContainer) {
        mainContainer.appendChild(article);
    }

    newsList.slice(1, 3).forEach(news => {

        const side = document.createElement("article");

        side.className = "time-card";

        side.appendChild(createCategoryLabel(news));

        const title = document.createElement("h3");

        title.appendChild(
            createNewsLink(news, news.title || "Untitled news")
        );

        side.appendChild(title);

        const date = document.createElement("span");

        date.className = "story-time";

        date.textContent = formatNewsDate(news.createdAt);

        side.appendChild(date);

        side.appendChild(createSaveButton(news));

        if (sideContainer) {
            sideContainer.appendChild(side);
        }

    });
}

// WORLD NEWS SECTION
function renderWorldSection(newsList) {

    const container = document.getElementById(
        "home-world-container"
    );

    if (!container) return;

    container.innerHTML = "";

    if (!newsList.length) {

        showEmpty(
            container,
            "Abhi World category mein Published News nahi hai."
        );

        return;
    }

    const feature = document.createElement("article");

    feature.className = "world-feature";

    feature.appendChild(createNewsImage(newsList[0]));

    const content = document.createElement("div");

    content.className = "world-content";

    content.appendChild(createCategoryLabel(newsList[0]));

    const title = document.createElement("h2");

    title.appendChild(
        createNewsLink(
            newsList[0],
            newsList[0].title || "Untitled news"
        )
    );

    content.appendChild(title);

    const description = document.createElement("p");

    description.textContent = newsList[0].description || "";

    content.appendChild(description);

    content.appendChild(createSaveButton(newsList[0]));

    feature.appendChild(content);

    const side = document.createElement("div");

    side.className = "world-side";

    newsList.slice(1, 3).forEach(news => {

        const item = document.createElement("article");

        item.className = "world-small";

        item.appendChild(createNewsImage(news));

        const details = document.createElement("div");

        details.appendChild(createCategoryLabel(news));

        const heading = document.createElement("h3");

        heading.appendChild(
            createNewsLink(news, news.title || "Untitled news")
        );

        details.appendChild(heading);

        details.appendChild(createSaveButton(news));

        item.appendChild(details);

        side.appendChild(item);

    });

    const view = document.createElement("div");

    view.className = "world-view";

    const viewLink = document.createElement("a");

    viewLink.href = "./world.html";

    viewLink.textContent = "View All World News →";

    view.appendChild(viewLink);

    side.appendChild(view);

    container.append(feature, side);
}

// OTHER CATEGORY SECTIONS
function renderCategorySection(
    newsList,
    category,
    prefix,
    featureClass,
    contentClass,
    smallClass,
    sideClass
) {

    const container = document.getElementById(
        `home-${category}-container`
    );

    if (!container) return;

    container.innerHTML = "";

    if (!newsList.length) {

        showEmpty(
            container,
            `Abhi ${category} category mein Published News nahi hai.`
        );

        return;
    }

    const feature = document.createElement("article");

    feature.className = featureClass;

    feature.appendChild(createNewsImage(newsList[0]));

    const content = document.createElement("div");

    content.className = contentClass;

    content.appendChild(
        createCategoryLabel(newsList[0], `${prefix}-tag`)
    );

    const title = document.createElement("h2");

    title.appendChild(
        createNewsLink(
            newsList[0],
            newsList[0].title || "Untitled news"
        )
    );

    content.appendChild(title);

    const description = document.createElement("p");

    description.textContent = newsList[0].description || "";

    content.appendChild(description);

    const date = document.createElement("span");

    date.className = "story-time";

    date.textContent = formatNewsDate(newsList[0].createdAt);

    content.appendChild(date);

    content.appendChild(createSaveButton(newsList[0]));

    feature.appendChild(content);

    const side = document.createElement("div");

    side.className = sideClass;

    newsList.slice(1, 3).forEach(news => {

        const item = document.createElement("article");

        item.className = smallClass;

        item.appendChild(createNewsImage(news));

        const details = document.createElement("div");

        details.appendChild(createCategoryLabel(news));

        const heading = document.createElement("h3");

        heading.appendChild(
            createNewsLink(news, news.title || "Untitled news")
        );

        details.appendChild(heading);

        const readMore = createNewsLink(news, "Read More →");

        details.appendChild(readMore);

        details.appendChild(createSaveButton(news));

        item.appendChild(details);

        side.appendChild(item);

    });

    const ad = document.createElement("div");

    ad.className = `${prefix}-side-ad`;

    const adText = document.createElement("span");

    adText.textContent = "Advertisement";

    ad.appendChild(adText);

    side.appendChild(ad);

    container.append(feature, side);
}

// LOAD ALL HOMEPAGE NEWS
async function loadHomepageNews() {

    try {

        // Pehle saved news IDs load hongi.
        await loadSavedNewsIds();

        const response = await fetch(NEWS_API_URL);

        if (!response.ok) {
            throw new Error(`API returned ${response.status}`);
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.news)) {
            throw new Error("API response format is incorrect");
        }

        const publishedNews = data.news
            .filter(news => news.status === "Published")
            .sort(
                (a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
            );

        // BREAKING NEWS
        renderBreakingNews(publishedNews);

        // FEATURED NEWS
        renderFeaturedNews(publishedNews);

        // LATEST NEWS
        const latestContainer = document.getElementById(
            "cms-news-container"
        );

        if (latestContainer) {

            latestContainer.innerHTML = "";

            publishedNews.slice(0, 6).forEach(news => {

                latestContainer.appendChild(
                    createLatestCard(news)
                );

            });

            if (!publishedNews.length) {

                showEmpty(
                    latestContainer,
                    "Abhi koi Published News available nahi hai."
                );

            }
        }

        // CATEGORY LIST
        const categories = [
            "world",
            "politics",
            "business",
            "technology",
            "science",
            "health",
            "entertainment",
            "sports",
            "environment"
        ];

        categories.forEach(category => {

            const categoryNews = publishedNews.filter(news =>
                normalizeCategory(news.category) === category
            );

            if (category === "world") {

                renderWorldSection(categoryNews);

            } else {

                const settings = {

                    politics: [
                        "politics",
                        "politics-feature",
                        "politics-content",
                        "politics-small",
                        "politics-side"
                    ],

                    business: [
                        "business",
                        "business-feature",
                        "business-content",
                        "business-small",
                        "business-side"
                    ],

                    technology: [
                        "technology",
                        "technology-feature",
                        "technology-content",
                        "technology-small",
                        "technology-side"
                    ],

                    science: [
                        "science",
                        "science-feature",
                        "science-content",
                        "science-small",
                        "science-side"
                    ],

                    health: [
                        "health",
                        "health-feature",
                        "health-content",
                        "health-small",
                        "health-side"
                    ],

                    entertainment: [
                        "entertainment",
                        "entertainment-feature",
                        "entertainment-content",
                        "entertainment-small",
                        "entertainment-side"
                    ],

                    sports: [
                        "sports",
                        "sports-feature",
                        "sports-content",
                        "sports-small",
                        "sports-side"
                    ],

                    environment: [
                        "environment",
                        "environment-feature",
                        "environment-content",
                        "environment-small",
                        "environment-side"
                    ]
                };

                const config = settings[category];

                if (config) {

                    renderCategorySection(
                        categoryNews,
                        config[0],
                        config[0],
                        config[1],
                        config[2],
                        config[3],
                        config[4]
                    );

                }
            }
        });

    } catch (error) {

        console.error("Homepage News Error:", error);

        const containers = [
            "breaking-news-container",
            "featured-news-container",
            "featured-side-container",
            "cms-news-container",
            "home-world-container",
            "home-politics-container",
            "home-business-container",
            "home-technology-container",
            "home-science-container",
            "home-health-container",
            "home-entertainment-container",
            "home-sports-container",
            "home-environment-container"
        ];

        containers.forEach(id => {

            showEmpty(
                document.getElementById(id),
                "News load nahi ho saki. Backend check karein."
            );

        });
    }
}
