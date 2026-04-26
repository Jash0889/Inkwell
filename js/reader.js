/* ==============================
   READER.JS — Article reader
   ============================== */

let currentArticle = null;
let isLiked = false;
let fontPanelOpen = false;

// INIT
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) { window.location.href = 'index.html'; return; }

  const article = Storage.getArticle(id);
  if (!article) {
    document.body.innerHTML = '<div style="text-align:center;padding:5rem;font-family:Georgia,serif;color:#8A7F6F"><h2>Article not found.</h2><br><a href="index.html" style="color:#C9A96E">← Go back</a></div>';
    return;
  }

  currentArticle = article;
  renderArticle(article);
  setupReadingProgress();
  loadLikes(article.id);
  loadComments(article.id);
  loadMoreArticles(article.id);

  // Show edit button (always for own blog)
  document.getElementById('editBtn').style.display = 'flex';
});

/* ==============================
   RENDER ARTICLE
   ============================== */
function renderArticle(article) {
  document.title = `${article.title} — Ink & Ether`;

  // Cover
  if (article.coverImage) {
    document.getElementById('coverImg').src = article.coverImage;
    document.getElementById('articleCover').style.display = 'block';
  }

  // Topics
  const topicsEl = document.getElementById('articleTopicsDisplay');
  if (article.topics && article.topics.length) {
    topicsEl.innerHTML = article.topics.map(t =>
      `<span class="topic-tag">${escapeHtml(t)}</span>`
    ).join('');
  }

  // Mood
  const moodEmojis = { reflective: '🌙 Reflective', energetic: '⚡ Energetic', curious: '🔭 Curious', poetic: '🌿 Poetic', analytical: '🔬 Analytical' };
  if (article.mood) {
    document.getElementById('articleMoodDisplay').textContent = moodEmojis[article.mood] || '';
  }

  // Title & meta
  document.getElementById('articleTitle').textContent = article.title;
  if (article.subtitle) {
    document.getElementById('articleSubtitle').textContent = article.subtitle;
  } else {
    document.getElementById('articleSubtitle').style.display = 'none';
  }
  document.getElementById('articleDate').textContent = Storage.formatDate(article.publishedAt);
  document.getElementById('articleReadTime').textContent = `~${article.readTime || 1} min read`;

  // Body (HTML content)
  document.getElementById('articleBody').innerHTML = article.content || '';
}

/* ==============================
   READING PROGRESS
   ============================== */
function setupReadingProgress() {
  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = window.scrollY;
    const pct = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;
    document.getElementById('readingProgress').style.width = pct + '%';
  }, { passive: true });
}

/* ==============================
   LIKES
   ============================== */
function loadLikes(id) {
  const count = Storage.getLikes(id);
  isLiked = Storage.hasLiked(id);
  document.getElementById('likeCount').textContent = count;
  if (isLiked) {
    document.getElementById('likeBtn').classList.add('liked');
    document.getElementById('likeHeart').textContent = '♥';
  }
}

function toggleLike() {
  if (!currentArticle) return;
  isLiked = !isLiked;
  let count = Storage.getLikes(currentArticle.id);
  if (isLiked) count++; else count = Math.max(0, count - 1);
  Storage.setLikes(currentArticle.id, count);
  Storage.setLiked(currentArticle.id, isLiked);
  document.getElementById('likeCount').textContent = count;
  const btn = document.getElementById('likeBtn');
  const heart = document.getElementById('likeHeart');
  if (isLiked) {
    btn.classList.add('liked');
    heart.textContent = '♥';
    heart.style.transform = 'scale(1.4)';
    setTimeout(() => { heart.style.transform = ''; }, 300);
  } else {
    btn.classList.remove('liked');
    heart.textContent = '♡';
  }
}

/* ==============================
   COMMENTS
   ============================== */
function loadComments(id) {
  const comments = Storage.getComments(id);
  renderComments(comments);
}

function renderComments(comments) {
  const list = document.getElementById('commentsList');
  if (!comments.length) {
    list.innerHTML = '<p class="no-comments">Be the first to leave a thought.</p>';
    return;
  }
  list.innerHTML = comments.map(c => `
    <div class="comment-item">
      <div class="comment-meta">
        <span class="comment-author">${escapeHtml(c.author)}</span>
        <span class="comment-date">${Storage.formatDateShort(c.date)}</span>
      </div>
      <p class="comment-text">${escapeHtml(c.text)}</p>
    </div>
  `).join('');
}

function submitComment() {
  if (!currentArticle) return;
  const name = document.getElementById('commenterName').value.trim();
  const text = document.getElementById('commentText').value.trim();
  if (!name) { alert('Please enter your name.'); return; }
  if (!text) { alert('Please write something.'); return; }

  Storage.addComment(currentArticle.id, { author: name, text });
  document.getElementById('commentText').value = '';
  loadComments(currentArticle.id);
}

/* ==============================
   MORE ARTICLES
   ============================== */
function loadMoreArticles(currentId) {
  const all = Storage.getArticles().filter(a => a.id !== currentId);
  const picks = all.sort(() => Math.random() - 0.5).slice(0, 4);
  const grid = document.getElementById('moreArticlesGrid');
  if (!picks.length) {
    document.getElementById('moreArticles').style.display = 'none';
    return;
  }
  grid.innerHTML = picks.map(a => `
    <div class="more-card" onclick="window.location.href='reader.html?id=${a.id}'">
      <div class="more-card-title">${escapeHtml(a.title)}</div>
      <div class="more-card-date">${Storage.formatDateShort(a.publishedAt)}</div>
    </div>
  `).join('');
}

/* ==============================
   READER CONTROLS
   ============================== */
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
    document.getElementById('fsBtn').textContent = '⛶';
    document.body.classList.add('fullscreen-mode');
  } else {
    document.exitFullscreen();
    document.getElementById('fsBtn').textContent = '⛶';
    document.body.classList.remove('fullscreen-mode');
  }
}

function toggleDarkReader() {
  const btn = document.getElementById('darkBtn');
  const body = document.body;
  if (body.classList.contains('reader-light')) {
    body.classList.remove('reader-light');
    body.classList.add('reader-dark');
    btn.textContent = '☀️';
  } else if (body.classList.contains('reader-dark')) {
    body.classList.remove('reader-dark');
    btn.textContent = '🌙';
  } else {
    body.classList.add('reader-light');
    btn.textContent = '🌙';
  }
}

function showFontPanel() {
  fontPanelOpen = !fontPanelOpen;
  document.getElementById('fontPanel').style.display = fontPanelOpen ? 'flex' : 'none';
}

// Close font panel on outside click
document.addEventListener('click', (e) => {
  const panel = document.getElementById('fontPanel');
  if (fontPanelOpen && !panel.contains(e.target) && !e.target.closest('.reader-ctrl-btn')) {
    panel.style.display = 'none';
    fontPanelOpen = false;
  }
});

function changeFontSize(val) {
  document.getElementById('articleBody').style.fontSize = val + 'px';
  document.getElementById('fontSizeVal').textContent = val + 'px';
}

function changeLineHeight(val) {
  document.getElementById('articleBody').style.lineHeight = val;
}

function changeWidth(val) {
  document.querySelector('.article-wrapper').style.maxWidth = val + 'px';
}

function setFont(name) {
  const fonts = {
    cormorant: "'Cormorant Garamond', Georgia, serif",
    playfair: "'Playfair Display', Georgia, serif",
    mono: "'Space Mono', monospace",
    serif: "Georgia, 'Times New Roman', serif"
  };
  document.getElementById('articleBody').style.fontFamily = fonts[name] || fonts.cormorant;
  document.querySelectorAll('.font-opt').forEach(b => {
    b.classList.toggle('active', b.getAttribute('onclick').includes(name));
  });
}

/* ==============================
   SHARE
   ============================== */
function shareArticle() {
  if (navigator.share && currentArticle) {
    navigator.share({
      title: currentArticle.title,
      text: currentArticle.subtitle || '',
      url: window.location.href
    }).catch(() => copyLink());
  } else {
    copyLink();
  }
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href)
    .then(() => { showToast('Link copied!'); })
    .catch(() => {
      const el = document.createElement('textarea');
      el.value = window.location.href;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      showToast('Link copied!');
    });
}

function shareTwitter() {
  if (!currentArticle) return;
  const text = encodeURIComponent(`"${currentArticle.title}" — ${window.location.href}`);
  window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
}

function shareWhatsApp() {
  if (!currentArticle) return;
  const text = encodeURIComponent(`${currentArticle.title} — ${window.location.href}`);
  window.open(`https://wa.me/?text=${text}`, '_blank');
}

function printArticle() {
  window.print();
}

function editCurrentArticle() {
  if (!currentArticle) return;
  window.location.href = `editor.html?edit=${currentArticle.id}`;
}

/* ==============================
   TOAST
   ============================== */
function showToast(msg) {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.textContent = msg;
  toast.style.cssText = `
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    background: var(--accent);
    color: var(--bg);
    padding: 0.6rem 1.5rem;
    border-radius: 2px;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    letter-spacing: 0.1em;
    z-index: 9999;
    animation: fadeInUp 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
