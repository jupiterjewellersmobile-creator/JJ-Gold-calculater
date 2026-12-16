/* Loose Gold Fixing - add-on tab. Does not edit existing code. */
(function () {
  var API = 'https://api.gold-api.com/price/XAU', KEY = 'jj_fix_live';
  var live = 0, when = '';

  function leaf(text) {
    var all = document.body.querySelectorAll('button,a,div,span,li,label');
    for (var i = 0; i < all.length; i++)
      if (all[i].textContent.trim().toLowerCase() === text) return all[i].closest('button') || all[i];
    return null;
  }
  var last = leaf('budget'), first = leaf('sale');
  var bodyCS = getComputedStyle(document.body);
  var bg = bodyCS.backgroundColor;
  if (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') bg = '#fff';
  var on = first ? getComputedStyle(first) : null;
  var accent = on && on.backgroundColor !== 'rgba(0, 0, 0, 0)' ? on.backgroundColor : '#8a6a14';
  var accentText = on && on.backgroundColor !== 'rgba(0, 0, 0, 0)' ? on.color : '#fff';
  var inp = document.querySelector('input');
  var ic = inp ? getComputedStyle(inp) : null;
  var border = ic && ic.borderTopStyle !== 'none' ? ic.borderTopWidth + ' solid ' + ic.borderTopColor : '1px solid #ccc';
  var radius = ic ? ic.borderTopLeftRadius : '10px';

  var css = document.createElement('style');
  css.textContent =
    '#jjfx{display:none;position:fixed;inset:0;z-index:99999;overflow:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;' +
    'padding:calc(env(safe-area-inset-top,0px) + 14px) 16px calc(env(safe-area-inset-bottom,0px) + 30px)}' +
    '#jjfx *{box-sizing:border-box}#jjfx .w{max-width:480px;margin:auto}#jjfx h2{margin:14px 0;font-size:20px;text-align:center}' +
    '#jjfx h3{margin:18px 0 6px;font-size:15px}#jjfx .r{display:flex;gap:8px}' +
    '#jjfx input{width:100%;min-width:0;padding:12px;font-size:18px;font-family:inherit;border:' + border + ';border-radius:' + radius + ';background:transparent;color:inherit}' +
    '#jjfx button{padding:12px 14px;font-size:15px;font-family:inherit;border:0;white-space:nowrap;border-radius:' + radius + ';background:' + accent + ';color:' + accentText + '}' +
    '#jjfx .o{padding:12px;margin-top:8px;border:' + border + ';border-radius:' + radius + ';text-align:center;font-size:20px;font-weight:700}' +
    '#jjfx small{display:block;margin-top:6px;opacity:.7}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'jjfx';
  box.style.background = bg;
  box.style.color = bodyCS.color;
  box.style.fontFamily = bodyCS.fontFamily;
  box.innerHTML =
    '<div class="w"><button type="button" id="fxBack">‹ Back</button><h2>LOOSE GOLD FIXING</h2>' +
    '<h3>Live dollar (USD per ounce)</h3><div class="o" id="fxLive">Loading…</div><small id="fxWhen"></small>' +
    '<button type="button" id="fxRef" style="width:100%;margin-top:8px">Refresh</button>' +
    '<h3>Manual dollar</h3><input id="fxMan" inputmode="decimal" placeholder="Leave empty to use live">' +
    '<h3>Premium ($)</h3><div class="r"><button type="button" id="fxDn">− $1</button><input id="fxPre" inputmode="decimal" value="0"><button type="button" id="fxUp">+ $1</button></div>' +
    '<h3>Final dollar rate</h3><div class="o" id="fxFinal">–</div>' +
    '<h3>24K rate (AED per gram)</h3><div class="o" id="fxRate">–</div>' +
    '<h3>Gram to AED</h3><input id="fxG" inputmode="decimal" placeholder="Enter grams"><div class="o" id="fxGA">AED 0.00</div>' +
    '<h3>AED to gram</h3><input id="fxA" inputmode="decimal" placeholder="Enter AED amount"><div class="o" id="fxAG">0.000 g</div></div>';
  document.body.appendChild(box);

  function el(id) { return document.getElementById(id); }
  function num(id) { return parseFloat(el(id).value.replace(/,/g, '')) || 0; }
  function fmt(v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }

  function calc() {
    var base = num('fxMan') || live;
    var fin = base ? base + num('fxPre') : 0;
    var rate = fin > 0 ? fin / 31.1034 * 3.674 : 0;
    el('fxFinal').textContent = rate ? '$ ' + fmt(fin, 2) + (num('fxMan') ? ' (manual)' : ' (live)') : '–';
    el('fxRate').textContent = rate ? 'AED ' + fmt(rate, 2) : '–';
    el('fxGA').textContent = 'AED ' + fmt(num('fxG') * rate, 2);
    el('fxAG').textContent = fmt(rate ? num('fxA') / rate : 0, 3) + ' g';
  }
  function show(note) {
    el('fxLive').textContent = live ? '$ ' + fmt(live, 2) : 'Not available';
    el('fxWhen').textContent = note + (when ? ' Updated ' + when : '');
    calc();
  }
  function load() {
    fetch(API, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        if (!(d.price > 0)) throw 0;
        live = d.price;
        when = new Date().toLocaleString('en-GB');
        try { localStorage.setItem(KEY, JSON.stringify({ p: live, t: when })); } catch (e) {}
        show('');
      })
      .catch(function () { show(live ? 'Offline. Showing last rate.' : 'No live price. Enter the rate manually.'); });
  }
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { live = s.p; when = s.t; } } catch (e) {}

  ['fxMan', 'fxPre', 'fxG', 'fxA'].forEach(function (id) { el(id).addEventListener('input', calc); });
  function step(n) { el('fxPre').value = Math.round((num('fxPre') + n) * 100) / 100; calc(); }
  el('fxUp').onclick = function () { step(1); };
  el('fxDn').onclick = function () { step(-1); };
  el('fxRef').onclick = function () { el('fxLive').textContent = 'Loading…'; load(); };
  el('fxBack').onclick = function () { box.style.display = 'none'; };

  var tab = document.createElement('button');
  tab.type = 'button';
  tab.textContent = 'Loose Gold Fixing';
  tab.onclick = function (e) { e.preventDefault(); e.stopPropagation(); box.style.display = 'block'; load(); };
  if (last && first && last.parentNode !== document.body) {
    tab.className = last.className.replace(/\b(active|on|selected|sel)\b/g, '');
    if (!tab.className.trim()) tab.style.cssText = 'padding:10px;font:inherit';
    last.parentNode.appendChild(tab);
    var p = last.parentNode;
    if (getComputedStyle(p).display === 'grid') p.style.gridTemplateColumns = 'repeat(' + p.children.length + ',1fr)';
  } else {
    tab.style.cssText = 'position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:9999;padding:12px 16px;border:0;border-radius:24px;background:' + accent + ';color:' + accentText;
    document.body.appendChild(tab);
  }
  show('');
  load();
  setInterval(function () { if (box.style.display === 'block') load(); }, 60000);
})();
