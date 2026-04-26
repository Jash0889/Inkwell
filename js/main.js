/* ==============================
   MAIN.JS — Landing page logic
   ============================== */

let allArticles = [];
let activeFilter = 'all';
let activeSortMode = 'date';

// INIT
document.addEventListener('DOMContentLoaded', () => {
  loadArticles();
  buildTopicFilters();
  animateOnScroll();
});

function loadArticles() {
  allArticles = Storage.getArticles();
  buildTopicFilters();
  renderArticles();
}

function buildTopicFilters() {
  const topicsSet = new Set();
  allArticles.forEach(a => {
    if (a.topics) a.topics.forEach(t => topicsSet.add(t));
  });

  const container = document.getElementById('topicFilters');
  container.innerHTML = '<button class="filter-btn active" data-topic="all" onclick="filterByTopic(\'all\', this)">All</button>';

  [...topicsSet].sort().forEach(topic => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn';
    btn.setAttribute('data-topic', topic);
    btn.textContent = topic;
    btn.onclick = function() { filterByTopic(topic, this); };
    container.appendChild(btn);
  });
}

function filterByTopic(topic, btn) {
  activeFilter = topic;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderArticles();
}

function sortArticles(mode) {
  activeSortMode = mode;
  document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
  const btns = document.querySelectorAll('.sort-btn');
  btns.forEach(b => {
    if (b.getAttribute('onclick') && b.getAttribute('onclick').includes(`'${mode}'`)) {
      b.classList.add('active');
    }
  });
  renderArticles();
}

function renderArticles() {
  const grid = document.getElementById('articlesGrid');
  const noArticles = document.getElementById('noArticles');

  let articles = [...allArticles];

  // FILTER
  if (activeFilter !== 'all') {
    articles = articles.filter(a =>
      a.topics && a.topics.some(t => t.toLowerCase() === activeFilter.toLowerCase())
    );
  }

  // SORT
  if (activeSortMode === 'date') {
    articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  } else if (activeSortMode === 'title') {
    articles.sort((a, b) => a.title.localeCompare(b.title));
  } else if (activeSortMode === 'likes') {
    articles.sort((a, b) => Storage.getLikes(b.id) - Storage.getLikes(a.id));
  }

  // CLEAR GRID (keep noArticles)
  const existing = grid.querySelectorAll('.article-card');
  existing.forEach(el => el.remove());

  if (articles.length === 0) {
    if (noArticles) noArticles.style.display = '';
    return;
  }
  if (noArticles) noArticles.style.display = 'none';

  articles.forEach((article, i) => {
    const card = createArticleCard(article);
    card.style.animationDelay = `${i * 0.07}s`;
    card.classList.add('card-animate');
    grid.appendChild(card);
  });
}

function createArticleCard(article) {
  const likes = Storage.getLikes(article.id);
  const el = document.createElement('div');
  el.className = 'article-card';
  el.onclick = () => openArticle(article.id);

  const topicsHtml = (article.topics || [])
    .map(t => `<span class="card-topic">${escapeHtml(t)}</span>`)
    .join('');

  const coverHtml = article.coverImage
    ? `<img class="card-cover" src="${escapeHtml(article.coverImage)}" alt="${escapeHtml(article.title)}" onerror="this.style.display='none'">`
    : `<div class="card-cover-placeholder">✍</div>`;

  el.innerHTML = `
    ${coverHtml}
    <div class="card-body">
      <div class="card-topics">${topicsHtml}</div>
      <div class="card-title">${escapeHtml(article.title)}</div>
      ${article.subtitle ? `<div class="card-subtitle">${escapeHtml(article.subtitle)}</div>` : ''}
      <div class="card-footer">
        <span>${Storage.formatDateShort(article.publishedAt)}</span>
        <span>~${article.readTime || 1} min read</span>
        <span class="card-likes">♡ ${likes}</span>
        <button class="card-delete-btn" title="Delete article" onclick="confirmDelete(event, '${article.id}', ${JSON.stringify(escapeHtml(article.title))})">🗑</button>
      </div>
    </div>
  `;
  return el;
}

function confirmDelete(e, id, title) {
  e.stopPropagation();
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <h2>Delete Article</h2>
      <p>Are you sure you want to permanently delete this article?</p>
      <div class="modal-meta">
        <p><strong>${title}</strong></p>
      </div>
      <div class="modal-actions">
        <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        <button class="btn-danger" onclick="deleteArticle('${id}')">Delete</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', (ev) => { if (ev.target === overlay) overlay.remove(); });
}

function deleteArticle(id) {
  Storage.deleteArticle(id);
  document.querySelector('.modal-overlay')?.remove();
  allArticles = allArticles.filter(a => a.id !== id);
  buildTopicFilters();
  renderArticles();
}

function openArticle(id) {
  window.location.href = `reader.html?id=${id}`;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ==============================
   QUOTE CAROUSEL
   ============================== */
let currentQuote = 0;
let quoteTimer;

function startQuoteCarousel() {
  const quotes = document.querySelectorAll('.quote');
  if (!quotes.length) return;
  quoteTimer = setInterval(() => {
    goToQuote((currentQuote + 1) % quotes.length);
  }, 5000);
}

function goToQuote(idx) {
  const quotes = document.querySelectorAll('.quote');
  const dots = document.querySelectorAll('.dot');
  quotes[currentQuote].classList.remove('active');
  if (dots[currentQuote]) dots[currentQuote].classList.remove('active');
  currentQuote = idx;
  quotes[currentQuote].classList.add('active');
  if (dots[currentQuote]) dots[currentQuote].classList.add('active');
  clearInterval(quoteTimer);
  quoteTimer = setInterval(() => {
    goToQuote((currentQuote + 1) % quotes.length);
  }, 5000);
}

/* ==============================
   SCROLL ANIMATION
   ============================== */
function animateOnScroll() {
  const style = document.createElement('style');
  style.textContent = `
    .card-animate {
      animation: cardFadeIn 0.5s ease both;
    }
    @keyframes cardFadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
}
