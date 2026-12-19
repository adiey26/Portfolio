# Aditya Lal: Portfolio

Plain HTML, CSS and JavaScript. There is no build step, so GitHub Pages can serve it as it is.

- `index.html`: all the content (edit the text here)
- `style.css`: colours and layout (the accent colours are `--accent` and `--accent-2` at the top)
- `script.js`: dark mode, mobile menu, scroll animations
- `assets/Aditya_Lal_Resume.pdf`: the file the "Download Resume" button serves (replace it to update)

## Preview locally

```bash
python -m http.server 4300
```

Then open http://localhost:4300.

## Publish on GitHub Pages

1. Create a new public repository named `portfolio` at https://github.com/new (account `adiey26`).
2. In this folder, run:

```bash
git init -b main
git add .
git commit -m "Portfolio site"
git remote add origin https://github.com/adiey26/portfolio.git
git push -u origin main
```

3. On GitHub, open the repository's **Settings → Pages**, set **Source** to "Deploy from a branch", choose `main` and `/ (root)`, then press **Save**.
4. After about a minute the site is live at **https://adiey26.github.io/portfolio/**.

To update the site later, edit the files, then `git add .`, `git commit -m "Update"` and `git push`.
