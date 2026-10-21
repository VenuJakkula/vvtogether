# vvtogether

## Shared name reveal settings

The public family page reads `reveal-config.json` for every visitor. Local browser drafts only apply when opening `index.html?revealTest=1`.

1. Open `reveal-settings.html`, enter both names and the reveal time in IST.
2. For a rehearsal, save the test draft and use **Test countdown with draft**.
3. Set the real event time and click **Download shared settings**.
4. Replace `reveal-config.json` in the repository root with the downloaded file, then commit and push.
5. Wait for GitHub Pages deployment. Open pages refresh the shared configuration every 30 seconds.

GitHub Pages serves static files; the settings form cannot write back to the deployed repository. Published names are readable in the configuration file before the reveal time. A backend is required to save globally from the form or keep the name inaccessible until the reveal.


## Google Sheets as the shared source

1. Import `reveal-sheet-template.csv` into a Google Sheet in Drive. Keep the headers `english,telugu,revealAt` and exactly one data row. Replace the example names.
2. Format the revealAt cell as **Plain text**. Enter `2026-10-22T12:00:00+05:30` (IST). A value such as `2026-10-22 12:00:00` also means IST; avoid locale-specific dates.
3. In Sheets, use **File > Share > Publish to web**, choose the settings tab and **Comma-separated values (.csv)**. Leave automatic republishing enabled.
4. Paste the published CSV link into `googleSheetCsvUrl` in `reveal-source.json`, then commit and deploy once. Use the published `/spreadsheets/d/e/.../pub?...&output=csv` URL, not the editor or Drive sharing link.
5. Future name/time edits happen in the sheet, without repo changes. Open pages check every 30 seconds; Google may take longer to republish changes.

When a sheet is configured, it replaces `reveal-config.json` as the public source. If a refresh fails, the page keeps its last successfully loaded settings; a new page with no successful load uses the default event date without a name. Clear `googleSheetCsvUrl` to use the JSON source again. Local test drafts still require `?revealTest=1`.

The sheet must be readable without sign-in. Publishing makes its names public before reveal time. This integration reads the sheet; the settings page does not write to Google Drive.

The connected sheet also supports the existing headers `time_countdown,telugu_name,english_name`. Its countdown format `DD/MM/YYYY HH:mm:ss` is interpreted as IST (24-hour clock). For example, `22/10/2026 12:11:00` is October 22 at 12:11 PM IST.
