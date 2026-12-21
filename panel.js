// Shared sign-in and data link. No secrets here: the server checks the password and the session.
var API = 'https://euzchogqxwbkanafjroj.supabase.co/functions/v1/sarah-call/panel';
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function session() { return localStorage.getItem('sarah-panel') || ''; }
async function call(body) {
  body.session = session();
  var r = await fetch(API, { method: 'POST', body: JSON.stringify(body) });
  var j = await r.json();
  if (r.status === 401 && body.op !== 'login') { localStorage.removeItem('sarah-panel'); signIn(); throw new Error('sign in'); }
  if (!r.ok) throw new Error(j.error || 'Could not load.');
  return j;
}
function signIn() {
  if (document.getElementById('gate')) return;
  var g = document.createElement('div'); g.id = 'gate';
  g.innerHTML = '<form><h2>Sign in</h2><input type="password" id="pw" placeholder="Dashboard password" autocomplete="current-password" required><button>Open</button><p id="why" role="alert"></p></form>';
  document.body.appendChild(g);
  g.querySelector('form').addEventListener('submit', async function (e) {
    e.preventDefault();
    try {
      var j = await call({ op: 'login', password: document.getElementById('pw').value });
      localStorage.setItem('sarah-panel', j.session); location.reload();
    } catch (x) { document.getElementById('why').textContent = x.message; }
  });
  document.getElementById('pw').focus();
}
