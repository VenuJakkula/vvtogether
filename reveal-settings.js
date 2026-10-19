(() => {
  const key = 'vvtogether.babyNames';
  const defaultTime = '2026-10-22T12:00:00';
  const time = document.getElementById('revealTime');
  function istInput(timestamp) {
    return new Date(timestamp + 330 * 60000).toISOString().slice(0, 19);
  }
  time.value = defaultTime;
  const input = document.getElementById('babyName');
  const telugu = document.getElementById('babyNameTelugu');
  const password = document.getElementById('settingsPassword');
  const status = document.getElementById('saveStatus');
  const preview = document.getElementById('preview');
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    input.value = saved?.english || localStorage.getItem('vvtogether.babyName') || '';
    telugu.value = saved?.telugu || '';
    if (typeof saved?.revealAt === 'string' && Number.isFinite(Date.parse(saved.revealAt))) time.value = istInput(Date.parse(saved.revealAt));
    status.textContent = input.value ? 'A name is saved in this browser. You can change it below.' : 'No name saved yet.';
  } catch {
    status.textContent = 'Browser storage is unavailable. Allow site storage to save a name.';
  }
  document.getElementById('showName').addEventListener('change', event => {
    input.type = event.target.checked ? 'text' : 'password';
    telugu.type = input.type;
  });
  function allowed() {
    if (password.value === "VVvasdfghjkl;'") return true;
    status.textContent = 'Not allowed to set the name.';
    password.focus();
    return false;
  }
  document.getElementById('settingsForm').addEventListener('submit', event => {
    event.preventDefault();
    if (!allowed()) return;
    const name = input.value.trim();
    const teluguName = telugu.value.trim();
    if (!name || !teluguName) { status.textContent = 'Please enter the name in both English and Telugu.'; return; }
    const revealAt = time.value + '+05:30';
    if (!time.value || !Number.isFinite(Date.parse(revealAt))) { status.textContent = 'Please choose a valid reveal date and time in IST.'; return; }
    try {
      localStorage.setItem(key, JSON.stringify({ english: name, telugu: teluguName, revealAt }));
      localStorage.removeItem('vvtogether.babyName');
      password.value = '';
      status.textContent = 'Name and reveal time saved for ' + time.value.replace('T', ' at ') + ' IST. Open the family page to test the countdown.';
    } catch {
      status.textContent = 'Could not save. Check that browser site storage is enabled.';
    }
  });
  document.getElementById('clearButton').addEventListener('click', () => {
    if (!allowed()) return;
    try {
      localStorage.removeItem(key);
      localStorage.removeItem('vvtogether.babyName');
      input.value = '';
      telugu.value = '';
      password.value = '';
      time.value = defaultTime;
      status.textContent = 'Saved settings cleared. Countdown restored to October 22, 2026, noon IST.';
    } catch {
      status.textContent = 'Could not clear browser storage.';
    }
  });
  document.getElementById('testTimeButton').addEventListener('click', () => {
    time.value = istInput(Date.now() + 60000);
    status.textContent = 'Test time selected. Save name and time, then open the family page.';
  });
  document.getElementById('resetTimeButton').addEventListener('click', () => {
    time.value = defaultTime;
    status.textContent = 'Event time restored in the form. Save to apply it.';
  });
  document.getElementById('previewButton').addEventListener('click', () => {
    if (!input.value.trim() || !telugu.value.trim()) { status.textContent = 'Enter both English and Telugu names to preview.'; return; }
    document.getElementById('previewTitle').textContent = telugu.value.trim();
    document.getElementById('previewEnglish').textContent = input.value.trim();
    preview.showModal();
  });
  document.getElementById('closePreview').addEventListener('click', () => preview.close());
})();
