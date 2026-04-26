/* ==============================
   EDITOR.JS — Full writing editor
   ============================== */

let currentDraftId = null;
let autosaveTimer = null;
let isDarkMode = false;
let isFocusMode = false;
let activeMood = 'reflective';

// INIT
document.addEventListener('DOMContentLoaded', () => {
  // Load from URL param (edit existing)
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('edit');
  const draftId = params.get('draft');

  if (editId) {
    loadArticleForEdit(editId);
  } else if (draftId) {
    loadDraft(draftId);
  } else {
    newDraft();
  }

  setupEditorEvents();
  renderDraftsList();

  // Keyboard shortcuts
  document.addEventListener('keydown', handleKeyShortcuts);
});

function setupEditorEvents() {
  const content = document.getElementById('editorContent');
  const titleInput = document.getElementById('articleTitle');
  const topicsInput = document.getElementById('articleTopics');

  content.addEventListener('input', () => {
    updateWordCount();
    triggerAutosave();
  });

  content.addEventListener('paste', (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  });

  titleInput.addEventListener('input', () => {
    document.getElementById('titleCount').textContent = `${titleInput.value.length}/120`;
    triggerAutosave();
  });

  topicsInput.addEventListener('input', () => {
    renderTopicPills();
    triggerAutosave();
  });

  // Mood buttons
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeMood = btn.getAttribute('data-mood');
      triggerAutosave();
    });
  });
}

/* ==============================
   TOOLBAR COMMANDS
   ============================== */
function execCmd(cmd, val = null) {
  document.getElementById('editorContent').focus();
  document.execCommand(cmd, false, val);
}

function formatHeading(tag) {
  document.getElementById('editorContent').focus();
  document.execCommand('formatBlock', false, tag);
}

function insertBlockquote() {
  document.getElementById('editorContent').focus();
  const sel = window.getSelection();
  const text = sel.toString();
  const bq = document.createElement('blockquote');
  bq.textContent = text || 'A thought worth dwelling on...';
  if (sel.rangeCount) {
    const range = sel.getRangeAt(0);
    range.deleteContents();
    range.insertNode(bq);
    range.setStartAfter(bq);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  } else {
    document.getElementById('editorContent').appendChild(bq);
  }
  updateWordCount();
  triggerAutosave();
}

function insertCode() {
  document.getElementById('editorContent').focus();
  const pre = document.createElement('pre');
  const code = document.createElement('code');
  code.textContent = '// code here';
  pre.appendChild(code);
  insertNodeAtCursor(pre);
}

function insertDivider() {
  document.getElementById('editorContent').focus();
  const hr = document.createElement('hr');
  insertNodeAtCursor(hr);
}

function insertLink() {
  const url = prompt('Enter URL:', 'https://');
  if (!url) return;
  document.getElementById('editorContent').focus();
  const text = window.getSelection().toString() || url;
  document.execCommand('createLink', false, url);
}

function insertImage() {
  const url = prompt('Enter image URL:', 'https://');
  if (!url) return;
  document.getElementById('editorContent').focus();
  const img = document.createElement('img');
  img.src = url;
  img.style.maxWidth = '100%';
  img.alt = 'Image';
  insertNodeAtCursor(img);
}

function insertDropCap() {
  document.getElementById('editorContent').focus();
  const sel = window.getSelection();
  if (!sel.rangeCount) return;
  const range = sel.getRangeAt(0);
  const p = document.createElement('p');
  p.setAttribute('style',
    'font-size: inherit; line-height: inherit;'
  );
  const span = document.createElement('span');
  span.setAttribute('style',
    `float: left;
     font-family: 'Playfair Display', Georgia, serif;
     font-size: 4.5em;
     line-height: 0.75;
     margin-right: 0.08em;
     margin-top: 0.05em;
     color: #C9A96E;
     font-weight: 900;`
  );
  span.textContent = 'D';
  p.appendChild(span);
  p.appendChild(document.createTextNode('rop cap paragraph text here...'));
  range.insertNode(p);
  updateWordCount();
  triggerAutosave();
}

function insertCallout() {
  document.getElementById('editorContent').focus();
  const div = document.createElement('div');
  div.setAttribute('style',
    `background: rgba(201,169,110,0.1);
     border: 1px solid rgba(201,169,110,0.3);
     border-radius: 4px;
     padding: 1rem 1.2rem;
     margin: 1.5rem 0;
     position: relative;`
  );
  div.innerHTML = '📌 <strong>Note:</strong> Add your callout text here.';
  div.contentEditable = 'true';
  insertNodeAtCursor(div);
}

function insertNodeAtCursor(node) {
  const sel = window.getSelection();
  if (sel.rangeCount) {
    const range = sel.getRangeAt(0);
    range.deleteContents();
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  } else {
    document.getElementById('editorContent').appendChild(node);
  }
  updateWordCount();
  triggerAutosave();
}

function changeFontSize(size) {
  if (!size) return;
  document.getElementById('editorContent').focus();
  document.execCommand('fontSize', false, size);
}

function changeTextColor(color) {
  if (!color) return;
  document.getElementById('editorContent').focus();
  document.execCommand('foreColor', false, color);
}

/* ==============================
   WORD COUNT & READ TIME
   ============================== */
function updateWordCount() {
  const html = document.getElementById('editorContent').innerHTML;
  const words = Storage.countWords(html);
  const readTime = Math.max(1, Math.round(words / 200));
  document.getElementById('wordCount').textContent = `${words.toLocaleString()} words`;
  document.getElementById('readTime').textContent = `~${readTime} min read`;
}

/* ==============================
   MODES
   ============================== */
function toggleFocusMode() {
  isFocusMode = !isFocusMode;
  const shell = document.querySelector('.editor-shell');
  if (isFocusMode) {
    shell.classList.add('focus-mode');
    document.getElementById('focusModeBtn').textContent = '🎯 Exit Focus';
  } else {
    shell.classList.remove('focus-mode');
    document.getElementById('focusModeBtn').textContent = '🎯 Focus';
  }
}

function toggleDarkMode() {
  isDarkMode = !isDarkMode;
  const btn = document.getElementById('themeBtn');
  if (isDarkMode) {
    document.body.style.setProperty('--bg', '#09090A');
    document.body.style.setProperty('--bg2', '#111110');
    btn.textContent = '☀️';
  } else {
    document.body.style.removeProperty('--bg');
    document.body.style.removeProperty('--bg2');
    btn.textContent = '🌙';
  }
}

/* ==============================
   COVER IMAGE PREVIEW
   ============================== */
function previewCover(url) {
  const preview = document.getElementById('coverPreview');
  const img = document.getElementById('coverPreviewImg');
  if (url && url.startsWith('http')) {
    img.src = url;
    img.onload = () => { preview.style.display = 'block'; };
    img.onerror = () => { preview.style.display = 'none'; };
  } else {
    preview.style.display = 'none';
  }
}

function clearCover() {
  document.getElementById('coverImage').value = '';
  document.getElementById('coverPreview').style.display = 'none';
}

/* ==============================
   TOPIC PILLS
   ============================== */
function renderTopicPills() {
  const val = document.getElementById('articleTopics').value;
  const container = document.getElementById('topicTagsPreview');
  const topics = val.split(',').map(t => t.trim()).filter(Boolean);
  container.innerHTML = topics.map(t =>
    `<span class="topic-tag-pill">${escapeHtml(t)}</span>`
  ).join('');
}

/* ==============================
   AUTOSAVE & DRAFTS
   ============================== */
function triggerAutosave() {
  const status = document.getElementById('autosaveStatus');
  status.textContent = 'Saving...';
  status.classList.add('saving');
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    saveDraft(false);
    status.textContent = 'Draft saved';
    status.classList.remove('saving');
  }, 1500);
}

function getCurrentDraftData() {
  const html = document.getElementById('editorContent').innerHTML;
  const topics = document.getElementById('articleTopics').value
    .split(',').map(t => t.trim()).filter(Boolean);
  return {
    id: currentDraftId,
    title: document.getElementById('articleTitle').value || 'Untitled',
    subtitle: document.getElementById('articleSubtitle').value,
    coverImage: document.getElementById('coverImage').value,
    topics,
    mood: activeMood,
    content: html,
    wordCount: Storage.countWords(html),
    readTime: Storage.calcReadTime(html),
    savedAt: new Date().toISOString()
  };
}

function saveDraft(notify = true) {
  const draft = getCurrentDraftData();
  Storage.saveDraft(draft);
  renderDraftsList();
  if (notify) {
    document.getElementById('autosaveStatus').textContent = 'Draft saved';
  }
}

function newDraft() {
  currentDraftId = Storage.generateId();
  document.getElementById('editorContent').innerHTML = '';
  document.getElementById('articleTitle').value = '';
  document.getElementById('articleSubtitle').value = '';
  document.getElementById('coverImage').value = '';
  document.getElementById('articleTopics').value = '';
  document.getElementById('coverPreview').style.display = 'none';
  document.getElementById('topicTagsPreview').innerHTML = '';
  document.getElementById('titleCount').textContent = '0/120';
  updateWordCount();
  renderDraftsList();
  // Close sidebar
  document.getElementById('draftsSidebar').classList.remove('open');
}

function loadDraft(id) {
  const draft = Storage.getDraft(id);
  if (!draft) return;
  currentDraftId = id;
  document.getElementById('editorContent').innerHTML = draft.content || '';
  document.getElementById('articleTitle').value = draft.title || '';
  document.getElementById('articleSubtitle').value = draft.subtitle || '';
  document.getElementById('coverImage').value = draft.coverImage || '';
  document.getElementById('articleTopics').value = (draft.topics || []).join(', ');
  if (draft.coverImage) previewCover(draft.coverImage);
  renderTopicPills();
  updateWordCount();
  activeMood = draft.mood || 'reflective';
  document.querySelectorAll('.mood-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-mood') === activeMood);
  });
  renderDraftsList();
  document.getElementById('draftsSidebar').classList.remove('open');
}

function loadArticleForEdit(id) {
  const article = Storage.getArticle(id);
  if (!article) return;
  currentDraftId = 'edit_' + id;
  document.getElementById('editorContent').innerHTML = article.content || '';
  document.getElementById('articleTitle').value = article.title || '';
  document.getElementById('articleSubtitle').value = article.subtitle || '';
  document.getElementById('coverImage').value = article.coverImage || '';
  document.getElementById('articleTopics').value = (article.topics || []).join(', ');
  if (article.coverImage) previewCover(article.coverImage);
  renderTopicPills();
  updateWordCount();
  activeMood = article.mood || 'reflective';
  // Store edit target
  window.__editingArticleId = id;
}

function deleteDraft(id, e) {
  e.stopPropagation();
  if (!confirm('Delete this draft?')) return;
  Storage.deleteDraft(id);
  if (currentDraftId === id) newDraft();
  else renderDraftsList();
}

function renderDraftsList() {
  const list = document.getElementById('draftsList');
  const drafts = Storage.getDrafts();
  if (!drafts.length) {
    list.innerHTML = '<p style="color:var(--text-dim);font-size:0.8rem;font-style:italic;">No drafts yet.</p>';
    return;
  }
  list.innerHTML = drafts.map(d => `
    <div class="draft-item ${d.id === currentDraftId ? 'active' : ''}" onclick="loadDraft('${d.id}')">
      <div class="draft-title">${escapeHtml(d.title)}</div>
      <div class="draft-date">${Storage.formatDateShort(d.savedAt)}</div>
      <div class="draft-actions">
        <button class="draft-del-btn" onclick="deleteDraft('${d.id}', event)">Delete</button>
      </div>
    </div>
  `).join('');
}

function toggleDrafts() {
  const sidebar = document.getElementById('draftsSidebar');
  sidebar.classList.toggle('open');
}

/* ==============================
   PUBLISH
   ============================== */
function publishArticle() {
  const title = document.getElementById('articleTitle').value.trim();
  if (!title) {
    alert('Please give your article a title before publishing.');
    document.getElementById('articleTitle').focus();
    return;
  }
  const html = document.getElementById('editorContent').innerHTML;
  if (!html || html === '<br>') {
    alert('Please write some content before publishing.');
    document.getElementById('editorContent').focus();
    return;
  }
  const topics = document.getElementById('articleTopics').value
    .split(',').map(t => t.trim()).filter(Boolean);
  const wordCount = Storage.countWords(html);
  const readTime = Storage.calcReadTime(html);

  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalTopics').textContent = topics.join(', ') || 'None';
  document.getElementById('modalWords').textContent = wordCount.toLocaleString();
  document.getElementById('modalReadTime').textContent = `~${readTime} min`;
  document.getElementById('publishModal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('publishModal').style.display = 'none';
}

function confirmPublish() {
  const html = document.getElementById('editorContent').innerHTML;
  const topics = document.getElementById('articleTopics').value
    .split(',').map(t => t.trim()).filter(Boolean);

  let articleId;
  if (window.__editingArticleId) {
    articleId = window.__editingArticleId;
  } else {
    articleId = Storage.generateId();
  }

  const article = {
    id: articleId,
    title: document.getElementById('articleTitle').value.trim(),
    subtitle: document.getElementById('articleSubtitle').value.trim(),
    coverImage: document.getElementById('coverImage').value.trim(),
    topics,
    mood: activeMood,
    content: html,
    wordCount: Storage.countWords(html),
    readTime: Storage.calcReadTime(html),
    publishedAt: window.__editingArticleId
      ? (Storage.getArticle(articleId)?.publishedAt || new Date().toISOString())
      : new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  Storage.saveArticle(article);

  // Remove draft if exists
  if (currentDraftId && !currentDraftId.startsWith('edit_')) {
    Storage.deleteDraft(currentDraftId);
  }

  closeModal();
  window.location.href = `reader.html?id=${articleId}`;
}

/* ==============================
   PREVIEW
   ============================== */
function previewArticle() {
  const title = document.getElementById('articleTitle').value || 'Untitled';
  const subtitle = document.getElementById('articleSubtitle').value;
  const content = document.getElementById('editorContent').innerHTML;
  const topics = document.getElementById('articleTopics').value
    .split(',').map(t => t.trim()).filter(Boolean);
  const wordCount = Storage.countWords(content);
  const readTime = Math.max(1, Math.round(wordCount / 200));

  const topicHtml = topics.map(t => `<span class="card-topic">${escapeHtml(t)}</span>`).join('');
  document.getElementById('previewContent').innerHTML = `
    <h1>${escapeHtml(title)}</h1>
    ${subtitle ? `<p class="preview-subtitle">${escapeHtml(subtitle)}</p>` : ''}
    <p class="preview-meta">${new Date().toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'})} &nbsp;·&nbsp; ~${readTime} min read &nbsp;·&nbsp; ${topicHtml}</p>
    ${content}
  `;
  document.getElementById('previewOverlay').style.display = 'flex';
}

function closePreview() {
  document.getElementById('previewOverlay').style.display = 'none';
}

/* ==============================
   KEYBOARD SHORTCUTS
   ============================== */
function handleKeyShortcuts(e) {
  if ((e.ctrlKey || e.metaKey)) {
    switch (e.key) {
      case 'b': e.preventDefault(); execCmd('bold'); break;
      case 'i': e.preventDefault(); execCmd('italic'); break;
      case 'u': e.preventDefault(); execCmd('underline'); break;
      case 's': e.preventDefault(); saveDraft(true); break;
      case 'Enter': if (e.shiftKey) { e.preventDefault(); publishArticle(); } break;
    }
  }
  if (e.key === 'Escape') {
    closeModal();
    closePreview();
  }
  if (e.key === 'F11' || (e.key === 'f' && e.ctrlKey && e.shiftKey)) {
    e.preventDefault();
    toggleFocusMode();
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
