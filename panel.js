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

// One menu bar for every dashboard page (22 Dec 2026). Add a new page by adding one line to PAGES.
var PAGES = [
  ['index.html', 'Leads'],
  ['requests.html', 'Demo requests'],
  ['kitchen.html', 'Restaurant sample: kitchen']
];
function menuBar() {
  if (document.getElementById('pmenu')) return;
  var here = (location.pathname.split('/').pop() || 'index.html');
  var st = document.createElement('style');
  st.textContent = '#pmenu{position:sticky;top:0;z-index:5;display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:10px 14px;background:#0b1020ee;backdrop-filter:blur(10px);border-bottom:1px solid #ffffff17;font:14px system-ui,-apple-system,sans-serif}'
    + '#pmenu b{color:#e8ecf7;margin-right:10px;font-size:14px}#pmenu a{color:#8b95b3;text-decoration:none;padding:8px 14px;border-radius:99px;border:1px solid #ffffff17;background:#ffffff0c;transition:all .2s}'
    + '#pmenu a:hover{color:#fff;transform:translateY(-1px)}#pmenu a.on{color:#fff;border-color:transparent;background:linear-gradient(135deg,#2563eb,#0d9488)}'
    + '#pmenu span{margin-left:auto;color:#8b95b3;font-size:12.5px;cursor:pointer;padding:8px}#pmenu span:hover{color:#fff}';
  document.head.appendChild(st);
  var n = document.createElement('nav'); n.id = 'pmenu';
  n.innerHTML = '<b>Sarah</b>' + PAGES.map(function (p) { return '<a href="' + p[0] + '"' + (p[0] === here ? ' class="on"' : '') + '>' + p[1] + '</a>'; }).join('') + '<span id="pout">Sign out</span>';
  document.body.insertBefore(n, document.body.firstChild);
  document.getElementById('pout').onclick = function () { localStorage.removeItem('sarah-panel'); location.reload(); };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', menuBar); else menuBar();
