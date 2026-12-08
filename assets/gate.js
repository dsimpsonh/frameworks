/* DSH download gate: first name + email (Systeme.io) before a free download.
   Mark any link or button with data-gate="<resource-id>". After one sign-up
   the visitor is remembered in this browser and is not asked again. */
(function () {
  // One Systeme.io form per resource, so each form's Leads tab shows who wanted what.
  var FORMS = {
    'rediscovery-canvas': 47530699,
    'empathy-canvas': 47530743,
    'category-design-canvas': 47530747,
    'user-story-evaluation-matrix': 47530749,
    'ux-strategy-canvas': 47530754,
    'ai-agent-design-canvas': 47530769
  };
  var DEFAULT_FORM = 47530699;
  function endpoint(res) {
    var base = String(res || '').replace(/-(pdf|md)$/, '');
    return 'https://systeme.io/embedded/' + (FORMS[base] || DEFAULT_FORM) + '/subscription';
  }
  var PRIVACY = 'https://dianasimpsonhernandez.com/privacy/';
  var KEY = 'dsh_gate_ok';

  function who() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function remember(first, email) { try { localStorage.setItem(KEY, JSON.stringify({ f: first, e: email, r: [] })); } catch (e) {} }
  function seen(res) { var w = who(); return !!(w && w.r && w.r.indexOf(res) > -1); }
  function markSeen(res) { var w = who(); if (!w) return; w.r = w.r || []; if (w.r.indexOf(res) < 0) w.r.push(res); try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {} }
  function sink() { var f = document.querySelector('iframe[name=dshg_sink]'); if (!f) { f = document.createElement('iframe'); f.name = 'dshg_sink'; f.title = 'sign-up'; f.style.display = 'none'; document.body.appendChild(f); } }
  // Returning visitor: record this resource in its own Systeme form, silently.
  function quietSubmit(res) {
    var w = who(); if (!w || !w.e || seen(res)) return;
    sink();
    var f = document.createElement('form'); f.method = 'post'; f.action = endpoint(res); f.target = 'dshg_sink'; f.style.display = 'none';
    [['email', w.e], ['first_name', w.f || '']].forEach(function (kv) { var i = document.createElement('input'); i.type = 'hidden'; i.name = kv[0]; i.value = kv[1]; f.appendChild(i); });
    document.body.appendChild(f); f.submit(); setTimeout(function () { f.remove(); }, 4000);
    markSeen(res);
  }
  function track(name, data) { try { window.umami && umami.track(name, data); } catch (e) {} }

  var css = '' +
  '.dshg-back{position:fixed;inset:0;z-index:9999;background:rgba(26,22,51,.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;transition:opacity .2s}' +
  '.dshg-back.on{opacity:1}' +
  '.dshg{position:relative;width:min(520px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:20px;padding:34px 30px 26px;box-shadow:0 40px 90px -30px rgba(26,22,51,.6);font-family:"Schibsted Grotesk",system-ui,-apple-system,sans-serif;color:#1A1633;transform:translateY(12px);transition:transform .25s}' +
  '.dshg-back.on .dshg{transform:none}' +
  '.dshg::before{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:linear-gradient(100deg,#5B4BC4 6%,#8A7BE8 46%,#F96167 94%)}' +
  '.dshg .x{position:absolute;top:14px;right:14px;width:34px;height:34px;border:0;border-radius:50%;background:#F2EFFB;color:#1A1633;font-size:18px;cursor:pointer;line-height:1}' +
  '.dshg .eb{font:500 10.5px/1 "Martian Mono",ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:#5B4BC4;margin:0 0 12px}' +
  '.dshg h2{font:500 26px/1.15 "Schibsted Grotesk",system-ui,sans-serif;letter-spacing:-.01em;margin:0 0 8px;color:#1A1633}' +
  '.dshg h2 em{font-style:normal;background:linear-gradient(100deg,#5B4BC4 6%,#8A7BE8 46%,#F96167 94%);-webkit-background-clip:text;background-clip:text;color:transparent}' +
  '.dshg p.s{margin:0 0 20px;font-size:15px;line-height:1.5;color:#3A3560}' +
  '.dshg form{display:grid;gap:14px}' +
  '.dshg label.fl{display:grid;gap:8px;font:500 10.5px/1 "Martian Mono",ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#5B4BC4}' +
  '.dshg input[type=text],.dshg input[type=email]{-webkit-appearance:none;appearance:none;width:100%;box-sizing:border-box;font:400 17px/1.2 "Schibsted Grotesk",system-ui,sans-serif;color:#1A1633;padding:14px 18px;border:1.5px solid transparent;border-radius:12px;background:linear-gradient(#F2EFFB,#F2EFFB) padding-box,linear-gradient(#D9D1FF,#D9D1FF) border-box;outline:none;transition:background .2s,box-shadow .2s;letter-spacing:0;text-transform:none}' +
  '.dshg input::placeholder{color:#9A94BA}' +
  '.dshg input:focus{background:linear-gradient(#fff,#fff) padding-box,linear-gradient(100deg,#5B4BC4 6%,#8A7BE8 46%,#F96167 94%) border-box;box-shadow:0 10px 26px -14px rgba(91,75,196,.55)}' +
  '.dshg .consent{display:flex;gap:12px;align-items:flex-start;font-size:13.5px;line-height:1.5;color:#3A3560;cursor:pointer;text-transform:none;letter-spacing:0}' +
  '.dshg .consent input{-webkit-appearance:none;appearance:none;flex:none;width:20px;height:20px;margin:1px 0 0;border:1.5px solid #8A7BE8;border-radius:6px;background:#fff;display:grid;place-content:center;cursor:pointer}' +
  '.dshg .consent input::after{content:"";width:10px;height:6px;border-left:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(-45deg) translate(1px,-1px);opacity:0}' +
  '.dshg .consent input:checked{background:linear-gradient(100deg,#5B4BC4,#F96167);border-color:transparent}.dshg .consent input:checked::after{opacity:1}' +
  '.dshg .consent a{color:#5B4BC4}' +
  '.dshg .go{justify-self:start;display:inline-flex;align-items:center;gap:8px;padding:15px 26px;border-radius:999px;border:0;background:#F96167;color:#1A1633;font:600 15px/1 "Schibsted Grotesk",system-ui,sans-serif;cursor:pointer;transition:background .15s}' +
  '.dshg .go:hover{background:#f74d54}' +
  '.dshg .fine{font:500 10px/1.4 "Martian Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#6E6A8A;margin:4px 0 0}' +
  '.dshg .done{text-align:left}.dshg .done .tick{width:44px;height:44px;border-radius:50%;background:linear-gradient(100deg,#5B4BC4,#F96167);color:#fff;display:grid;place-content:center;font-size:22px;margin-bottom:14px}';

  var back, pending;
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    sink();
    back = document.createElement('div'); back.className = 'dshg-back'; back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-labelledby', 'dshg-t');
    back.innerHTML =
      '<div class="dshg"><button class="x" type="button" aria-label="Close">×</button>' +
      '<div class="body"><p class="eb">Free download</p><h2 id="dshg-t">One step to your <em>free download</em>.</h2>' +
      '<p class="s">Your download starts as soon as you sign up. You only do this once.</p>' +
      '<form method="post" action="" target="dshg_sink">' +
      '<label class="fl">First name<input type="text" name="first_name" autocomplete="given-name" placeholder="Your first name" required></label>' +
      '<label class="fl">Email<input type="email" name="email" autocomplete="email" placeholder="you@studio.com" required></label>' +
      '<label class="consent"><input type="checkbox" required> <span>Yes, give me the download and send me occasional notes from Diana on design, AI and new tools. Unsubscribe in one click, any time. How your details are used: <a href="' + PRIVACY + '" target="_blank" rel="noopener">privacy notice</a>.</span></label>' +
      '<button class="go" type="submit">Get my download ↓</button><p class="fine">Free · no spam · unsubscribe any time</p></form></div></div>';
    document.body.appendChild(back);
    back.querySelector('.x').onclick = close;
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && back.classList.contains('on')) close(); });
    back.querySelector('form').addEventListener('submit', function () {
      var fm = back.querySelector('form');
      remember(fm.first_name.value, fm.email.value);
      markSeen(pending && pending.res);
      track('gate_signup', { resource: pending && pending.res });
      var go = pending; close();
      setTimeout(function () { if (go) go.run(); }, 260);
    });
  }
  function open(res, run) {
    if (!back) build();
    pending = { res: res, run: run };
    back.querySelector('form').action = endpoint(res);
    back.style.display = 'flex'; requestAnimationFrame(function () { back.classList.add('on'); });
    var f = back.querySelector('input[name=first_name]'); f && setTimeout(function () { f.focus(); }, 60);
    track('gate_open', { resource: res });
  }
  function close() { back.classList.remove('on'); setTimeout(function () { back.style.display = 'none'; }, 200); }

  function proceed(el) {
    el.setAttribute('data-gate-pass', '1');
    el.click();
    setTimeout(function () { el.removeAttribute('data-gate-pass'); }, 0);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-gate]');
    if (!el || el.hasAttribute('data-gate-pass')) return;
    if (who()) { quietSubmit(el.getAttribute('data-gate')); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    open(el.getAttribute('data-gate'), function () { proceed(el); });
  }, true);
})();
