/* ==============================
   STORAGE.JS — Local data layer
   All articles, drafts, likes, comments stored in localStorage
   ============================== */

const Storage = {

  // ARTICLES
  getArticles() {
    try { return JSON.parse(localStorage.getItem('ink_articles') || '[]'); }
    catch { return []; }
  },

  saveArticles(articles) {
    localStorage.setItem('ink_articles', JSON.stringify(articles));
  },

  getArticle(id) {
    return this.getArticles().find(a => a.id === id) || null;
  },

  saveArticle(article) {
    const articles = this.getArticles();
    const idx = articles.findIndex(a => a.id === article.id);
    if (idx >= 0) articles[idx] = article;
    else articles.unshift(article);
    this.saveArticles(articles);
  },

  deleteArticle(id) {
    const articles = this.getArticles().filter(a => a.id !== id);
    this.saveArticles(articles);
    // clean up related data
    localStorage.removeItem('ink_likes_' + id);
    localStorage.removeItem('ink_comments_' + id);
  },

  // DRAFTS
  getDrafts() {
    try { return JSON.parse(localStorage.getItem('ink_drafts') || '[]'); }
    catch { return []; }
  },

  saveDrafts(drafts) {
    localStorage.setItem('ink_drafts', JSON.stringify(drafts));
  },

  getDraft(id) {
    return this.getDrafts().find(d => d.id === id) || null;
  },

  saveDraft(draft) {
    const drafts = this.getDrafts();
    const idx = drafts.findIndex(d => d.id === draft.id);
    if (idx >= 0) drafts[idx] = draft;
    else drafts.unshift(draft);
    this.saveDrafts(drafts);
  },

  deleteDraft(id) {
    const drafts = this.getDrafts().filter(d => d.id !== id);
    this.saveDrafts(drafts);
  },

  // LIKES
  getLikes(articleId) {
    return parseInt(localStorage.getItem('ink_likes_' + articleId) || '0');
  },

  setLikes(articleId, count) {
    localStorage.setItem('ink_likes_' + articleId, count);
  },

  hasLiked(articleId) {
    return localStorage.getItem('ink_liked_' + articleId) === '1';
  },

  setLiked(articleId, val) {
    if (val) localStorage.setItem('ink_liked_' + articleId, '1');
    else localStorage.removeItem('ink_liked_' + articleId);
  },

  // COMMENTS
  getComments(articleId) {
    try { return JSON.parse(localStorage.getItem('ink_comments_' + articleId) || '[]'); }
    catch { return []; }
  },

  addComment(articleId, comment) {
    const comments = this.getComments(articleId);
    comment.id = Date.now().toString();
    comment.date = new Date().toISOString();
    comments.push(comment);
    localStorage.setItem('ink_comments_' + articleId, JSON.stringify(comments));
    return comment;
  },

  deleteComment(articleId, commentId) {
    const comments = this.getComments(articleId).filter(c => c.id !== commentId);
    localStorage.setItem('ink_comments_' + articleId, JSON.stringify(comments));
  },

  // UTILS
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  },

  formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  },

  formatDateShort(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  calcReadTime(html) {
    const text = html.replace(/<[^>]*>/g, '');
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  },

  countWords(html) {
    const text = html.replace(/<[^>]*>/g, '');
    return text.trim().split(/\s+/).filter(Boolean).length;
  }
};
