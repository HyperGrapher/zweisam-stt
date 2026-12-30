{
  const root = document.documentElement, store = {};
  for (const t of document.querySelectorAll('template[data-s]')) store[t.dataset.p + t.dataset.s] = t.innerHTML;
  for (const f of document.querySelectorAll('.shot .phone[data-s]')) store[f.dataset.p + f.dataset.s] ??= f.innerHTML;
  const now = { b: 'preview', s: 'chat' }, timer = {};
  const next = { translating: ['preview', 1300], transcribing: ['edit-heard', 1500], 'translating-long': ['preview-long', 1600], copied: ['preview', 1600] };
  const draw = (p, s, focus) => {
    const el = document.getElementById('live-' + p);
    if (!el || !store[p + s]) return;
    clearTimeout(timer[p]); now[p] = s; el.innerHTML = store[p + s];
    for (const l of el.querySelectorAll('.list')) l.scrollTop = s === 'received-long' ? 0 : l.scrollHeight; // a new long message is read from its start
    if (focus) el.querySelector('.dock .btn.primary, .dock .field, .btn, button')?.focus({ preventScroll: true });
    if (next[s]) timer[p] = setTimeout(() => draw(p, next[s][0]), next[s][1]);
    const o = p === 'b' ? 's' : 'b';
    const there = { sent: 'received', 'chat-long': 'received-long' }[s];
    if (there) setTimeout(() => { if (['chat', 'received', 'sent', 'empty', 'chat-long', 'received-long'].includes(now[o])) draw(o, there); }, 700);
  };
  const who = p => {
    root.dataset.who = p;
    for (const b of document.querySelectorAll('[data-who-pick]')) b.setAttribute('aria-pressed', b.dataset.whoPick === p);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button,[data-go]'); if (!b) return;
    const live = b.closest('[id^=live-]');
    if (live && b.classList.contains('more')) { const open = !b.previousElementSibling.classList.toggle('cut'); b.setAttribute('aria-expanded', open); b.textContent = open ? b.dataset.less : b.dataset.more; return; }
    if (live) { if (b.dataset.go) { e.preventDefault(); draw(live.id.slice(5), b.dataset.go, true); } return; }
    if (b.dataset.whoPick) who(b.dataset.whoPick);
    if (b.dataset.theme !== undefined) root.classList.toggle('dark');
    if (b.dataset.open) { const p = root.dataset.who; draw(p, b.dataset.open); document.getElementById('live-' + p).scrollIntoView({ block: 'center' }); }
  });
  document.addEventListener('submit', e => e.preventDefault());
  if (root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme:dark)').matches)) root.classList.add('dark');
  for (const m of document.querySelectorAll('.shot .msg.long')) m.parentElement.scrollTop = m.parentElement.scrollHeight;
  who('b'); draw('b', now.b); draw('s', now.s);
}
