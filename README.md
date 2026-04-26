# Ink & Ether — Personal Writing Space

A beautiful static blog you can host for free on GitHub Pages.

## 🚀 How to Deploy on GitHub Pages

### Step 1 — Create a GitHub repository
1. Go to [github.com](https://github.com) and sign in (or create a free account)
2. Click **New repository**
3. Name it `your-username.github.io` (replace `your-username` with your actual GitHub username)
4. Set it to **Public**
5. Click **Create repository**

### Step 2 — Upload your files
1. In your new repository, click **Add file → Upload files**
2. Drag and drop ALL files and folders from this project:
   - `index.html`
   - `editor.html`
   - `reader.html`
   - `css/` folder (with `style.css`, `editor.css`, `reader.css`)
   - `js/` folder (with `storage.js`, `main.js`, `editor.js`, `reader.js`)
3. Click **Commit changes**

### Step 3 — Enable GitHub Pages
1. Go to your repository **Settings**
2. Click **Pages** in the left sidebar
3. Under "Source", select **Deploy from a branch**
4. Select **main** branch and **/ (root)** folder
5. Click **Save**

### Step 4 — Wait 1–2 minutes
Your site will be live at: `https://your-username.github.io`

---

## ✍️ How to Write & Publish Articles

1. Visit your site and click **Write** in the top navigation
2. Fill in the title, subtitle, topics (comma separated), and write your article
3. Use the toolbar for formatting — bold, italic, headings, quotes, etc.
4. Click **Publish →** to publish
5. Your article appears instantly on the homepage

**Important:** Articles are stored in your browser's localStorage. This means:
- Articles are saved on the device/browser where you publish them
- If you clear browser data, articles will be lost
- For a backup, see the tip below ↓

## 💾 Backing Up Articles

Since this is a static site, articles live in localStorage. To back them up:
1. Open browser DevTools (F12)
2. Go to Application → Local Storage → your site URL
3. Copy the `ink_articles` value and save it somewhere safe

To restore: paste the value back into `ink_articles` in Local Storage.

---

## 📁 File Structure

```
/
├── index.html          # Landing page with article grid
├── editor.html         # Rich text article editor
├── reader.html         # Immersive article reader
├── css/
│   ├── style.css       # Core styles (dark theme, nav, cards)
│   ├── editor.css      # Editor-specific styles
│   └── reader.css      # Reader-specific styles
└── js/
    ├── storage.js      # Data layer (localStorage)
    ├── main.js         # Landing page logic
    ├── editor.js       # Editor features
    └── reader.js       # Reader features
```

## ✨ Features

**Editor:**
- Rich text formatting (bold, italic, underline, strikethrough)
- Headings H1–H3, paragraph
- Bullet & numbered lists
- Blockquotes, code blocks, dividers
- Text alignment (left, center, right)
- Link & image insertion
- Drop cap & callout box
- Font size & text color
- Word count & read time
- Focus mode (distraction-free writing)
- Dark/light theme toggle
- Autosave to drafts every 1.5s
- Multiple drafts management
- Article preview before publishing
- Keyboard shortcuts (Ctrl+B, Ctrl+I, Ctrl+S, etc.)

**Reader:**
- Reading progress bar
- Fullscreen mode
- Font size, line height, width controls
- Multiple font families
- Dark/light/sepia theme
- Share (native, Twitter, WhatsApp, copy link)
- Print support
- Like button (heart animation)
- Comments section
- "More articles" recommendations
- Edit button to go back to editor

**Homepage:**
- Rotating quote carousel
- Filter articles by topic
- Sort by date, title, or most liked
- Beautiful article cards with cover images
