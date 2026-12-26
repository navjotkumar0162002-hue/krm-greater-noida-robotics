const app = document.querySelector("#app");
const categories = [
  "All projects",
  "Autonomous robots",
  "Mechanical builds",
  "Wireless control",
  "Interactive electronics",
  "Science & environment",
  "Digital fabrication",
];

const escapeHTML = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const projectNumber = (index) => String(index + 1).padStart(2, "0");

function renderList(items) {
  return `<ul>${items.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>`;
}

function projectCard(project, index) {
  const image = project.images[0];
  const searchable = [
    project.title,
    project.platform,
    project.category,
    project.overview,
    project.skills,
    ...project.applications,
    ...project.objectives,
  ]
    .join(" ")
    .toLowerCase();
  return `
    <article class="project-card" data-category="${escapeHTML(project.category)}" data-search="${escapeHTML(searchable)}">
      <a class="project-card-image" href="#${escapeHTML(project.id)}" aria-label="View ${escapeHTML(project.title)} project">
        <img src="${escapeHTML(image.src)}" alt="${escapeHTML(image.alt)}" loading="lazy">
        <span class="project-number">PROJECT ${projectNumber(index)}</span>
      </a>
      <div class="project-card-body">
        <div class="project-card-meta">
          <span>${escapeHTML(project.category)}</span>
          <span>PDF P. ${escapeHTML(project.pages)}</span>
        </div>
        <h3>${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.overview)}</p>
        <a class="project-card-link" href="#${escapeHTML(project.id)}">
          <span>Explore project</span><span aria-hidden="true">↗</span>
        </a>
        <a class="button button-secondary project-card-download" href="${escapeHTML(project.qrPdf)}" download>
          Download QR PDF <span aria-hidden="true">↓</span>
        </a>
      </div>
    </article>`;
}

function projectGallery(project) {
  const galleryClass = project.images.length > 1 ? "detail-gallery detail-gallery--multiple" : "detail-gallery";
  return `
    <div class="${galleryClass}">
      ${project.images
        .map(
          (image) => `
            <figure class="detail-image-wrap">
              <img src="${escapeHTML(image.src)}" alt="${escapeHTML(image.alt)}">
              ${image.caption ? `<figcaption>${escapeHTML(image.caption)}</figcaption>` : ""}
            </figure>`,
        )
        .join("")}
    </div>`;
}

function renderHome(data) {
  const cards = data.projects.map(projectCard).join("");
  const filters = categories
    .map(
      (category, index) =>
        `<button class="filter-button" type="button" data-filter="${escapeHTML(category)}" aria-pressed="${index === 0}">${escapeHTML(category)}</button>`,
    )
    .join("");
  const outcomes = data.portfolio.outcomes
    .map((outcome, index) => `<li><span>0${index + 1}</span>${escapeHTML(outcome)}</li>`)
    .join("");

  app.innerHTML = `
    <div class="home-view" id="home">
      <section class="hero">
        <div class="hero-copy-block">
          <span class="eyebrow">KRM / GREATER NOIDA</span>
          <h1>Robotics,<br>built to <em>think,</em><br>sense &amp; move.</h1>
          <p class="hero-copy">A hands-on portfolio of ideas made real. Explore student projects in robotics, electronics, coding, environmental science and 3D printing.</p>
          <div class="hero-actions">
            <a class="button" href="#projects">Explore all projects <span aria-hidden="true">↓</span></a>
            <a class="button button-secondary" href="#outcomes">See what we learn</a>
            <a class="button button-secondary" href="qr-pdfs/00-portfolio.pdf" download>Download portfolio QR</a>
          </div>
        </div>
        <div class="hero-art" aria-label="Featured line-following robot project">
          <div class="orbit" aria-hidden="true"></div>
          <figure class="art-card">
            <img src="assets/projects/line-following-robot.jpg" alt="" fetchpriority="high">
            <figcaption>
              <strong>Built to follow a line.</strong>
              <span>NO. 02 / 11</span>
            </figcaption>
          </figure>
          <span class="art-label">Observe · build · improve</span>
        </div>
      </section>
      <div class="hero-stats" aria-label="Portfolio overview">
        <div class="stat"><strong>11</strong><span>hands-on projects</span></div>
        <div class="stat"><strong>06</strong><span>ways to explore</span></div>
        <div class="stat"><strong>01</strong><span>engineering mindset</span></div>
      </div>
    </div>

    <section class="project-index-view" id="projects">
      <div class="section-heading">
        <div>
          <span class="eyebrow">THE PROJECT INDEX</span>
          <h2>Small ideas.<br>Real-world thinking.</h2>
        </div>
        <p>Browse all eleven builds. Search by project, platform or skill, open a project, or download its individual QR PDF directly from its card.</p>
      </div>
      <div class="project-controls">
        <label class="search-wrap">
          <span class="visually-hidden">Search projects</span>
          <input class="search-input" type="search" placeholder="Search projects, platforms or skills…" autocomplete="off">
        </label>
        <div class="filter-list" aria-label="Filter projects by category">${filters}</div>
      </div>
      <div class="results-row"><span class="results-count" aria-live="polite">11 projects</span><span>SELECT A PROJECT TO EXPLORE ↗</span></div>
      <div class="project-grid">${cards}</div>
    </section>

    <section class="outcomes" id="outcomes">
      <div class="outcomes-heading">
        <span class="eyebrow">THE ENGINEERING CYCLE</span>
        <h2>Make it.<br>Test it.<br>Make it better.</h2>
        <p>${escapeHTML(data.portfolio.summary)}</p>
      </div>
      <ul class="outcomes-list">${outcomes}</ul>
    </section>`;

  const search = app.querySelector(".search-input");
  const cardsElements = [...app.querySelectorAll(".project-card")];
  const count = app.querySelector(".results-count");
  const empty = document.createElement("p");
  empty.className = "empty-results";
  empty.hidden = true;
  empty.textContent = "No projects match that search. Try another project name, platform or skill.";
  app.querySelector(".project-grid").append(empty);
  let activeCategory = "All projects";

  const updateResults = () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const card of cardsElements) {
      const matchesCategory =
        activeCategory === "All projects" || card.dataset.category === activeCategory;
      const matchesQuery = card.dataset.search.includes(query);
      card.hidden = !(matchesCategory && matchesQuery);
      if (!card.hidden) visible += 1;
    }
    count.textContent = `${visible} ${visible === 1 ? "project" : "projects"}`;
    empty.hidden = visible !== 0;
  };

  search.addEventListener("input", updateResults);
  app.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.filter;
      app.querySelectorAll("[data-filter]").forEach((filter) => {
        filter.setAttribute("aria-pressed", String(filter === button));
      });
      updateResults();
    });
  });
}

function renderDetail(project, index, data) {
  const notes = (project.notes ?? [])
    .map(
      (note) =>
        `<aside class="detail-note"><strong>${escapeHTML(note.title)}</strong>${escapeHTML(note.text)}</aside>`,
    )
    .join("");
  const safety = project.safety
    ? `<aside class="detail-note detail-note--safety"><strong>Safety first</strong>${escapeHTML(data.portfolio.safety)}</aside>`
    : "";
  const applications = [...project.applications];
  const details = [
    ["How the project works", renderList(project.steps)],
    ["Learning objectives", renderList(project.objectives)],
    ["Real-life applications", renderList(applications)],
    ["Key skills developed", `<p>${escapeHTML(project.skills)}</p>`],
  ];

  app.innerHTML = `
    <article class="detail-view">
      <a class="detail-back" href="#projects"><span aria-hidden="true">←</span> Back to all projects</a>
      <header class="detail-header">
        <div>
          <div class="detail-kicker"><span>PROJECT ${projectNumber(index)}</span><span>·</span><span>${escapeHTML(project.category)}</span><span>·</span><span>PDF P. ${escapeHTML(project.pages)}</span></div>
          <h1>${escapeHTML(project.title)}</h1>
          <p class="detail-platform">${escapeHTML(project.platform)}</p>
          <div class="detail-actions">
            <button class="button copy-link" type="button">Copy project link <span aria-hidden="true">↗</span></button>
            <a class="button button-secondary" href="${escapeHTML(project.qrPdf)}" download>Download project QR PDF</a>
            <span class="copy-status" role="status" aria-live="polite"></span>
          </div>
        </div>
        ${projectGallery(project)}
      </header>
      <div class="detail-content">
        <section class="detail-section detail-section--full">
          <h2>Project overview</h2>
          <p>${escapeHTML(project.overview)}</p>
        </section>
        ${details
          .map(
            ([heading, body]) =>
              `<section class="detail-section"><h2>${heading}</h2>${body}</section>`,
          )
          .join("")}
      </div>
      ${notes}${safety}
      <p class="source-note">SOURCE: KRM GREATER NOIDA ROBOTICS PROJECT PORTFOLIO · PDF PAGE ${escapeHTML(project.pages)}</p>
    </article>`;

  app.querySelector(".copy-link").addEventListener("click", async () => {
    const status = app.querySelector(".copy-status");
    try {
      await navigator.clipboard.writeText(window.location.href);
      status.textContent = "Project link copied.";
    } catch (error) {
      status.textContent = "Copy unavailable. Copy the URL from your browser address bar.";
      console.error("Could not copy project link:", error);
    }
  });
}

async function start() {
  try {
    const response = await fetch("projects.json");
    if (!response.ok) {
      throw new Error(`Portfolio data request failed with status ${response.status}.`);
    }
    const data = await response.json();
    if (!Array.isArray(data.projects) || data.projects.length !== 11) {
      throw new Error("The project data must contain all eleven projects.");
    }

    const renderRoute = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const index = data.projects.findIndex((project) => project.id === id);
      if (index === -1) {
        renderHome(data);
        return;
      }
      renderDetail(data.projects[index], index, data);
      window.scrollTo(0, 0);
    };

    window.addEventListener("hashchange", renderRoute);
    renderRoute();
  } catch (error) {
    console.error("Could not load the KRM robotics portfolio:", error);
    app.innerHTML = `
      <section class="error-state">
        <span class="eyebrow">PORTFOLIO UNAVAILABLE</span>
        <h1>We couldn't load the project details.</h1>
        <p>Check your connection and refresh the page. If you opened this page as a local file, start a local web server first.</p>
      </section>`;
  }
}

start();
