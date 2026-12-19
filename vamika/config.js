/* ==========================================================================
   VAMIKA'S PAGE — the only file you normally need to edit.
   Everything on the page (dates, album pages, firsts, Drive folder) is read
   from here. Save, commit, push — GitHub Pages updates in a minute.
   ========================================================================== */
window.VAMIKA_CONFIG = {

  /* --- Birth details (IST). Monthly celebration dates are worked out from this. */
  birth: "2026-10-02T12:11:00+05:30",

  /* --- MONTHLY CELEBRATION PHOTOS (Google Drive) ---------------------------
     Option A (recommended): paste the Apps Script web-app URL from SETUP.md.
     Option B: a Google API key + the folder ID (flat folder only).
     Leave both empty and the section shows "photo coming soon" tiles.

     How photos are matched to a month (first rule that works wins):
       1. Sub-folder name:  "Month 01", "Month 3", "03", "M5", "Birthday"
       2. File name prefix: "01.jpg", "M02_cake.jpg", "Month 3 - family.jpg"
       3. Upload date: a photo uploaded between the 2nd of one month and the
          2nd of the next is placed in that month.
     A Drive file "description" (right-click > File information > Details)
     becomes its caption.                                                      */
  monthlyPhotos: {
    appsScriptUrl: "",   // e.g. "https://script.google.com/macros/s/AKfy..../exec"
    apiKey: "",          // Option B only
    folderId: "",        // Option B only
    cacheMinutes: 20,    // how long a visitor's browser re-uses the list
    // Photos kept in this repo. Used for a month only until Drive has photos for that month.
    local: [
      { month: 1, src: "vamika/photos/months/01-1.jpg", caption: "" },
      { month: 1, src: "vamika/photos/months/01-2.jpg", caption: "" },
      { month: 2, src: "vamika/photos/months/02-3.jpg", caption: "" },
      { month: 2, src: "vamika/photos/months/02-1.jpg", caption: "" },
      { month: 2, src: "vamika/photos/months/02-2.jpg", caption: "" }
    ]
  },

  /* --- CRADLE CEREMONY ALBUM (temporary draft from the print PDF) ---------
     Replace the files in vamika/album/cradle/ when the final album is ready.
     Set draft:false to hide the "draft" ribbon.                               */
  album: {
    title: "Cradle Ceremony & Naming",
    titleTe: "ఊయల వేడుక & నామకరణం",
    date: "1 November 2026 · our first wedding anniversary",
    draft: true,
    folder: "vamika/album/cradle/",
    pages: 26,             // spread-01.jpg … spread-26.jpg
    chapters: [
      { page: 1,  en: "Cover",              te: "వామిక" },
      { page: 2,  en: "For our Vamika",     te: "మా వామికకు" },
      { page: 3,  en: "Preparations",       te: "ఏర్పాట్లు" },
      { page: 4,  en: "Little Vamika",      te: "చిన్నారి వామిక" },
      { page: 6,  en: "Blessings & Rituals",te: "ఆశీర్వాదాలు" },
      { page: 7,  en: "On our Anniversary", te: "పెళ్లి రోజు" },
      { page: 9,  en: "The Cradle Moment",  te: "ఊయల వేడుక" },
      { page: 10, en: "The Naming",         te: "నామకరణం" },
      { page: 11, en: "Held with Love",     te: "ప్రేమతో" },
      { page: 17, en: "Her Grandparents",   te: "మా పెద్దలు" },
      { page: 19, en: "Thathammas, Aunts & Uncles", te: "తాతమ్మలు & బంధువులు" },
      { page: 21, en: "Chinna Tatayyas",    te: "చిన్న తాతయ్యలు" },
      { page: 22, en: "Family & Friends",   te: "బంధుమిత్రులు" },
      { page: 26, en: "Thank you",          te: "ధన్యవాదాలు" }
    ]
  },

  /* --- HER FIRSTS — fill in a date (YYYY-MM-DD) as each one happens.
     Optional "note". Empty date = shown as "waiting for this one".           */
  firsts: [
    { icon: "😊", en: "First smile",          te: "మొదటి నవ్వు",       date: "", note: "" },
    { icon: "😂", en: "First laugh",          te: "మొదటి కిలకిల",      date: "", note: "" },
    { icon: "🔄", en: "Rolled over",          te: "బోర్లా పడింది",      date: "", note: "" },
    { icon: "🍚", en: "Annaprasana",          te: "అన్నప్రాసన",         date: "", note: "" },
    { icon: "🦷", en: "First tooth",          te: "మొదటి పన్ను",        date: "", note: "" },
    { icon: "🪑", en: "Sat up on her own",    te: "కూర్చుంది",          date: "", note: "" },
    { icon: "🐾", en: "Started crawling",     te: "పాకింది",            date: "", note: "" },
    { icon: "🗣️", en: "First word",           te: "మొదటి మాట",         date: "", note: "" },
    { icon: "👣", en: "First steps",          te: "మొదటి అడుగులు",     date: "", note: "" }
  ],

  /* --- Letters to her future self: her own mailbox, which she'll open when she's older */
  futureEmail: "vamikajkvenk@gmail.com",
  /* --- Quick wishes to Amma & Nanna */
  wishesEmail: "venujkvenk@gmail.com"
};
