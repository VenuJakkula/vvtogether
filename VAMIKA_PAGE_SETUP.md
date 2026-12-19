# Vamika's page: setup (about 15 minutes, once)

## 1. Copy the files into the `vvtogether` repo

```
index.html              ← replaces the old one
vamika/                 ← new folder (CSS, JS, config, album, photos, Drive script)
```
The page keeps using the existing `photos/` folder (family tree portraits, baby hand,
family photo), so leave it alone. `style.css`, `albums.html` and `archives.html` are
not touched. The old `celebration.js`, `name-reveal.js` and `reveal-config.js`
are no longer used by `index.html`. Keep them if the other pages need them.

Commit and push. GitHub Pages updates within a minute or two.

## 2. Monthly photos from Google Drive (no code changes after this)

1. In Google Drive, create a folder, e.g. **"Vamika Monthly"**.
2. Inside it, create sub-folders: `Month 01`, `Month 02`, … `Month 11`, `Birthday`.
   (You can also skip the sub-folders and name files like `03_cake.jpg`. A photo
   with no number is placed by its upload date.)
3. Share the folder: **Share → General access → Anyone with the link → Viewer**.
   Images can't show on the page without this. Everything inside inherits it.
4. Copy the folder ID from its URL: `drive.google.com/drive/folders/`**`THIS_PART`**
5. Go to <https://script.google.com> → **New project** → paste `vamika/drive/Code.gs`
   → put the folder ID in `FOLDER_ID` → Save.
6. Click **Run** on `test` once and allow access (it's your own script reading your own folder).
7. **Deploy → New deployment → ⚙ Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   → Deploy → copy the URL ending in `/exec`.
8. Paste it into `vamika/config.js`:
   ```js
   appsScriptUrl: "https://script.google.com/macros/s/AKfy.../exec",
   ```
   Commit and push. **That's the last code change.**

From then on: after each celebration on the 2nd, drop photos into that month's
folder. They show on the page within about 30 minutes (Google caches the list for 10 min,
and each visitor's browser re-checks every 20 min). The first photo (by name)
becomes the cover, so name your favourite `01_...`. To add a caption, open the file's
details in Drive and fill in **Description**.

If you edit `Code.gs` later, use **Deploy → Manage deployments → Edit → New version**
so the same URL keeps working.

## 3. Things you'll update by hand (all in `vamika/config.js`)

- **Her firsts**: add a date like `"2027-01-14"` as each one happens.
- **Final album**: replace `vamika/album/cradle/spread-01.jpg … spread-26.jpg` (and
  `thumbs/`) with the final pages, then set `draft: false`. If the page count
  changes, update `pages` and the `chapters` page numbers.

## 4. Letters to her future self

The form sends nothing from the website. It opens Gmail in the visitor's
**own** account, already addressed to `vamikajkvenk@gmail.com` with the subject and letter
filled in. They can attach photos there and press Send. "Use another email app"
does the same with their phone's default mail app. Change the address in
`config.js → futureEmail`.

Tip: in Vamika's Gmail, create a filter on subject `For Vamika` → apply label
**"Letters from family"** so they all stay together for her.
