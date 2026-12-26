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

// Fix a wrong or misspelled name everywhere it is kept. Returns the saved name, or '' when nothing changed.
async function fixName(wa, current) {
  var n = window.prompt('Correct name for +' + wa + ':', current || '');
  if (n === null) return '';
  n = n.replace(/\s+/g, ' ').trim();
  if (!n || n === current) return '';
  try { var j = await call({ op: 'rename', wa_id: String(wa), name: n }); if (!j.ok) { window.alert(j.error || 'Could not save the name.'); return ''; } return j.name; }
  catch (e) { window.alert(e.message || 'Could not save the name.'); return ''; }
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
var MENU_GROUPS = [
  ['People', [['live.html', 'Live demo activity'], ['requests.html', 'Demo requests'], ['index.html', 'Conversations (leads)'], ['access.html', 'Access list'], ['clear.html', 'Clear memory']]],
  ['Samples', [['kitchen.html', 'Restaurant kitchen']]],
  ['Quality', [['review.html', 'Weekly review']]]
];
function menuBar() {
  if (document.getElementById('pmenu')) return;
  var here = (location.pathname.split('/').pop() || 'index.html');
  var cur = MENU_GROUPS.filter(function (g) { return g[1].some(function (p) { return p[0] === here; }); })[0] || MENU_GROUPS[0];
  var st = document.createElement('style');
  st.textContent = '#pmenu{position:fixed;top:0;left:0;right:0;z-index:8;background:#0b1020ee;backdrop-filter:blur(10px);border-bottom:1px solid #ffffff17;font:14px system-ui,-apple-system,sans-serif}'
    + '#pmenu .r{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:9px 14px}#pmenu .r2{padding-top:0;border-top:0}'
    + '#pmenu b{color:#e8ecf7;margin-right:10px}#pmenu a{color:#8b95b3;text-decoration:none;padding:8px 14px;border-radius:99px;border:1px solid #ffffff17;background:#ffffff0c;transition:all .2s}'
    + '#pmenu a:hover{color:#fff;transform:translateY(-1px)}#pmenu a.on{color:#fff;border-color:transparent;background:linear-gradient(135deg,#2563eb,#0d9488)}'
    + '#pmenu .r2 a{font-size:13px;padding:6px 12px;background:none}#pmenu .r2 a.on{background:#ffffff1c;border-color:#ffffff33}'
    + '#pmenu span{margin-left:auto;color:#8b95b3;font-size:12.5px;cursor:pointer;padding:8px}#pmenu span:hover{color:#fff}';
  document.head.appendChild(st);
  var n = document.createElement('nav'); n.id = 'pmenu';
  n.innerHTML = '<div class="r"><b>Sarah</b>' + MENU_GROUPS.map(function (g) { return '<a href="' + g[1][0][0] + '"' + (g === cur ? ' class="on"' : '') + '>' + g[0] + '</a>'; }).join('') + '<span id="pout">Sign out</span></div>'
    + '<div class="r r2">' + cur[1].map(function (p) { return '<a href="' + p[0] + '"' + (p[0] === here ? ' class="on"' : '') + '>' + p[1] + '</a>'; }).join('') + '</div>';
  document.body.insertBefore(n, document.body.firstChild);
  var pad = function () { document.body.style.paddingTop = n.offsetHeight + 'px'; };
  pad(); window.addEventListener('resize', pad); window.addEventListener('load', pad);
  document.getElementById('pout').onclick = function () { localStorage.removeItem('sarah-panel'); location.reload(); };
}
function safeMenu() { try { menuBar(); } catch (e) { console.error('menu', e); } }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeMenu); else safeMenu();
