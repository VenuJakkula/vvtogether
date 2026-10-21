(() => {
  const defaults = { english: '', telugu: '', revealAt: '2026-10-22T12:00:00+05:30' };
  let published = { ...defaults };
  const testMode = new URLSearchParams(window.location.search).get('revealTest') === '1';
  function valid(value) {
    return value && typeof value.english === 'string' && typeof value.telugu === 'string'
      && typeof value.revealAt === 'string'
      && /(?:Z|[+-]\d{2}:\d{2})$/.test(value.revealAt)
      && Number.isFinite(Date.parse(value.revealAt));
  }
  function parseSheet(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    text = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        if (quoted && text[i + 1] === '"') { field += '"'; i++; }
        else quoted = !quoted;
      } else if (!quoted && (char === ',' || char === '\n' || char === '\r')) {
        row.push(field.trim()); field = '';
        if (char !== ',') {
          if (char === '\r' && text[i + 1] === '\n') i++;
          if (row.some(Boolean)) rows.push(row);
          row = [];
        }
      } else field += char;
    }
    if (quoted) throw new Error('The Google Sheet CSV has an unclosed quote.');
    row.push(field.trim());
    if (row.some(Boolean)) rows.push(row);
    if (rows.length !== 2) throw new Error('Use a header row and exactly one settings row in the sheet.');
    const headers = rows[0];
    const aliases = { english: ['english', 'english_name'], telugu: ['telugu', 'telugu_name'], revealAt: ['revealAt', 'time_countdown'] };
    const value = {};
    for (const key of ['english', 'telugu', 'revealAt']) {
      const matches = headers.map((header, index) => aliases[key].includes(header) ? index : -1).filter(index => index >= 0);
      if (matches.length !== 1) throw new Error(`Missing or repeated sheet column: ${key}`);
      value[key] = rows[1][matches[0]] || '';
    }
    const localDate = value.revealAt.match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (localDate) {
      const [, day, month, year, hour, minute, second = '00'] = localDate;
      const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}`;
      const timestamp = Date.parse(iso + '+05:30');
      if (!Number.isFinite(timestamp) || new Date(timestamp + 330 * 60000).toISOString().slice(0, 19) !== iso) {
        throw new Error('Invalid countdown date in the Google Sheet.');
      }
      value.revealAt = iso + '+05:30';
    }
    // A spreadsheet text value without an offset is always interpreted as IST.
    if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/.test(value.revealAt)) {
      value.revealAt = value.revealAt.replace(' ', 'T') + '+05:30';
    }
    if (!value.english || !value.telugu) throw new Error('Enter both names in the Google Sheet.');
    return value;
  }
  async function get(url, signal) {
    const target = new URL(url, window.location.href);
    target.searchParams.set('_reveal', Date.now());
    const response = await fetch(target.href, { cache: 'no-store', signal });
    if (!response.ok) throw new Error('Could not load reveal settings. Check sheet publishing and permissions.');
    return response;
  }
  async function loadSettings(signal) {
    const source = await (await get('reveal-source.json', signal)).json();
    let value;
    if (source.googleSheetCsvUrl) {
      const url = new URL(source.googleSheetCsvUrl);
      if (url.protocol !== 'https:' || url.hostname !== 'docs.google.com'
          || !/^\/spreadsheets\/d\/e\/[^/]+\/pub$/.test(url.pathname)
          || url.searchParams.get('output') !== 'csv') {
        throw new Error('Use the published Google Sheets CSV link, ending in output=csv.');
      }
      value = parseSheet(await (await get(url.href, signal)).text());
    } else {
      value = await (await get('reveal-config.json', signal)).json();
    }
    if (!valid(value)) throw new Error('Invalid shared reveal settings.');
    published = value;
    return published;
  }
  async function load() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try { return await loadSettings(controller.signal); }
    finally { clearTimeout(timer); }
  }
  function current() {
    if (testMode) {
      try {
        const draft = JSON.parse(localStorage.getItem('vvtogether.babyNames') || 'null');
        if (valid(draft)) return draft;
      } catch { /* Fall back to the published settings. */ }
    }
    return published;
  }
  window.RevealConfig = { load, current, testMode };
})();
