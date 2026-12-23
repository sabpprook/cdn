// ==UserScript==
// @name           HVUT 繁體中文優化版
// @namespace      HVUT
// @description    A comprehensive out-of-battle script for Hentaiverse
// @homepageURL    https://forums.e-hentai.org/index.php?showtopic=211883
// @supportURL     https://forums.e-hentai.org/index.php?showtopic=211883
// @version        4.2.42
// @date           2026-09-30
// @author         sssss2
// @match          *://*.hentaiverse.org/*
// @match          *://e-hentai.org/*
// @connect        hentaiverse.org
// @connect        e-hentai.org
// @exclude        *://hentaiverse.org/equip/*
// @exclude        *://alt.hentaiverse.org/equip/*
// @exclude        *://hentaiverse.org/isekai/equip/*
// @exclude        *://alt.hentaiverse.org/isekai/equip/*
// @grant          GM_getValue
// @grant          GM_setValue
// @grant          GM_deleteValue
// @grant          GM_addStyle
// @grant          GM_xmlhttpRequest
// @grant          GM_setClipboard
// @grant          unsafeWindow
// @run-at         document-end
// ==/UserScript==

const settings = {

  // [GENERAL]
  language: 'zh-TW',
  reNotification: true,
  reBattle: true,
  reBattleAjaxRound: 'DOMContentLoaded',
  reGallery: true,
  reGalleryAlt: false,
  reBeep: [0.2, 500, 0.5], // [volume, frequency, duration]

  topMenuIntegration: true,
  topMenuLinks: ['Character', 'Equipment', 'Item Inventory', 'Item Shop', 'The Shrine', 'The Market', 'Monster Lab', 'MoogleMail', 'Organize', 'Modify', 'Purchase', 'Sell', 'The Arena', 'The Tower', 'Ring of Blood', 'GrindFest', 'Item World'],
  confirmStaminaRestorative: true,
  disableStaminaRestorative: 79,
  warnLowStamina: 10,

  showCredits: 0, // 0:disable, 2:always
  showEquipCapacity: 1, // 0:disable, 1:on battle pages only, 2:always
  warnEquipCapacity: 50,
  trainingNotification: true,
  lotteryNotification: true,
  lotteryFilters: [
    'Ethereal && (Axe || Club || Dagger || Rapier || Shortsword || Wakizashi || Estoc || Katana || Longsword || Mace || Scythe || Swordchucks) && Slaughter',
    'Ethereal && (Rapier || Wakizashi) && (Balance || Nimble)',
    '(Dagger || Shortsword || Wakizashi) && (Battlecaster || Focus)',
    'Force Shield || (Tower Shield || Kite Shield || Buckler) && (Barrier || Battlecaster)',
    'Fiery && (Oak || Redwood) && (Destruction || Elementalist || Surtr)',
    'Arctic && (Oak || Redwood) && (Destruction || Elementalist || Niflheim)',
    'Shocking && (Willow || Redwood) && (Destruction || Elementalist || Mjolnir)',
    'Tempestuous && (Willow || Redwood) && (Destruction || Elementalist || Freyr)',
    'Hallowed && (Oak || Katalox) && (Destruction || Heaven-sent || Heimdall)',
    'Demonic && (Willow || Katalox) && (Destruction || Demon-fiend || Fenrir)',
    '(Radiant || Charged) && (Surtr || Niflheim || Mjolnir || Freyr || Heimdall || Fenrir)',
    '(Radiant || Charged) && (Elementalist || Heaven-sent || Demon-fiend)',
    '(Savage || Agile) && Shade && Shadowdancer',
    'Savage && Power && (Slaughter || Balance)',
  ],

  // [EQUIPMENT]
  equipmentIntegration: true,
  equipSort: true,
  equipColor: true,
  equipShowLevel: true,
  equipShowPAB: true,
  equipShowCharms: true,
  equipHideDropInfo: true,
  equipHoverFunctions: true,
  equipTouchFunctions: false,
  equipCode: {
    CATEGORY: '[size=3][b][{$category}][/b][/size]',
    TYPE: '[size=2][b][{$type}][/b][/size]',
    EQUIP: '[{$_eid}] [url={$url}]{$namecode}[/url] ({$level?Lv.$level}{$soulbound?Soulbound}{$unassigned?Unassigned}, AVG: {$avg}, {$pab}{$note?, $note}){$price? @ $price}',
  },
  equipNameCode: [
    'Ultimate : quality=rainbow, name=bold',
    'Peerless : quality=rainbow, name=bold',
    'Legendary : quality=#f90, quality=bold',
    'Magnificent : quality=#69f',
    'Exquisite : quality=#3c3',
    '(Rapier || Shortsword) && Slaughter : type=bold, suffix=bold ; Ethereal : prefix=#f00 ; (Hallowed || Demonic) : prefix=#f90',
    '(Club || Axe) && Slaughter && Ethereal : prefix=#f00, type=bold, suffix=bold',
    '(Rapier || Wakizashi) && (Balance || Nimble) && Ethereal : prefix=#f00, type=bold, suffix=bold',
    '(Dagger || Shortsword || Wakizashi) && (Battlecaster || Focus) && (Fiery || Arctic || Shocking || Tempestuous) : prefix=#f00, type=bold, suffix=bold',
    '(Estoc || Katana || Longsword || Mace || Scythe || Swordchucks) && Slaughter && Ethereal : prefix=#f00, type=bold, suffix=bold',
    'Oak && Hallowed && (Destruction || Heimdall) : prefix=#f00, type=bold, suffix=bold',
    'Willow && Demonic && (Destruction || Fenrir) : prefix=#f00, type=bold, suffix=bold',
    'Willow && (Shocking || Tempestuous) && Destruction : prefix=#f00, type=bold, suffix=bold',
    'Katalox && Hallowed && (Destruction || Heimdall || Heaven-sent) : prefix=#f90, type=bold',
    'Katalox && Demonic && (Destruction || Fenrir || Demon-fiend) : prefix=#f90, type=bold',
    'Redwood && (Fiery || Arctic || Shocking || Tempestuous) && Destruction : prefix=#f00, type=bold, suffix=bold',
    'Redwood && (Fiery || Arctic || Shocking || Tempestuous) && Elementalist : prefix=#f90, type=bold',
    'Redwood && (Fiery && Surtr || Arctic && Niflheim || Shocking && Mjolnir || Tempestuous && Freyr) : prefix=#f90, type=bold',
    'Force Shield : type=bold ; Protection : suffix=bold',
    '(Buckler || Kite Shield || Tower Shield) && (Barrier || Battlecaster) : type=bold, suffix=bold ; Reinforced : prefix=#f90',
    'Phase && (Surtr || Niflheim || Mjolnir || Freyr || Heimdall || Fenrir) : type=bold ; Radiant || Charged : prefix=#f00 ; Mystic || Frugal : prefix=#f90',
    '(Phase || Cotton || Gossamer || Ironsilk) && (Elementalist || Heaven-sent || Demon-fiend) : suffix=bold ; Radiant || Charged : prefix=#f00 ; Elementalist && Shoes || (Heaven-sent || Demon-fiend) && Robe : slot=bold',
    'Shade && Shadowdancer : type=bold, suffix=bold ; Savage : prefix=#f00 ; Agile : prefix=#f90',
    'Power : type=bold ; Savage : prefix=#f90 ; Slaughter : suffix=bold ; Savage && Slaughter : prefix=#f00',
    'Reactive && Barrier : type=bold, suffix=bold',
  ],

  // [Equipment Shop]
  equipmentShopConfirm: 1, // 0: default, 1: auto checkbox, 2: do not confirm
  equipmentShopAutoProtect: false,
  equipmentShopPriceDeductFee: false,

  equipmentShopProtectFilters: [
    'Ultimate',
    'Peerless',
    'Legendary',
    'Magnificent && (Rapier || Shortsword) && Slaughter',
    'Magnificent && (Tower || Kite Shield || Buckler) && Barrier',
    'Magnificent && Fiery && (Oak || Redwood) && (Destruction || Elementalist || Surtr)',
    'Magnificent && Arctic && (Oak || Redwood) && (Destruction || Elementalist || Niflheim)',
    'Magnificent && Shocking && (Willow || Redwood) && (Destruction || Elementalist || Mjolnir)',
    'Magnificent && Tempestuous && (Willow || Redwood) && (Destruction || Elementalist || Freyr)',
    'Magnificent && Hallowed && (Oak || Katalox) && (Destruction || Heaven-sent || Heimdall)',
    'Magnificent && Demonic && (Willow || Katalox) && (Destruction || Demon-fiend || Fenrir)',
    'Magnificent && (Radiant || Charged) && (Surtr || Niflheim || Mjolnir || Freyr || Heimdall || Fenrir || Elementalist || Heaven-sent || Demon-fiend)',
    'Magnificent && (Savage || Agile) && Shadowdancer',
    'Magnificent && Power && (Slaughter || $pab=sde)',
    'Magnificent && Reactive && Barrier',
    'Magnificent',
    '$Superior+ && $prefix && (Rapier || Shortsword) && (Slaughter || Balance)',
    '$Superior+ && $prefix && (Wakizashi || Dagger) && (Nimble || Battlecaster || Balance)',
    '$Superior+ && Ethereal && Katana && (Slaughter || Balance)',
    '$Superior+ && (Buckler || Tower || Kite) && (Barrier || Nimble || Battlecaster)',
    '$Superior+ && Shade && !Negation',
    '$Superior+ && Power && !Warding',
    '$Superior+ && Reactive && Barrier',
  ],

  equipmentShopBazaarFilters: [
    'Peerless',
    'Legendary',
    'Magnificent && (Rapier || Shortsword) && Slaughter',
    'Magnificent && (Tower || Buckler) && Barrier',
    'Magnificent && Fiery && (Oak || Redwood) && (Destruction || Elementalist || Surtr)',
    'Magnificent && Arctic && (Oak || Redwood) && (Destruction || Elementalist || Niflheim)',
    'Magnificent && Shocking && (Willow || Redwood) && (Destruction || Elementalist || Mjolnir)',
    'Magnificent && Tempestuous && (Willow || Redwood) && (Destruction || Elementalist || Freyr)',
    'Magnificent && Hallowed && (Oak || Katalox) && (Destruction || Heaven-sent || Heimdall)',
    'Magnificent && Demonic && (Willow || Katalox) && (Destruction || Demon-fiend || Fenrir)',
    'Magnificent && (Radiant || Charged) && (Surtr || Niflheim || Mjolnir || Freyr || Heimdall || Fenrir || Elementalist || Heaven-sent || Demon-fiend)',
    'Magnificent && (Savage || Agile) && Shadowdancer',
    'Magnificent && Power && (Slaughter || $pab=sde)',
    'Magnificent && Reactive && Barrier',
    '$Superior+ && $prefix && (Rapier || Shortsword) && (Slaughter || Balance)',
    '$Superior+ && $prefix && (Wakizashi || Dagger) && (Nimble || Battlecaster || Balance)',
    '$Superior+ && Ethereal && Katana && (Slaughter || Balance)',
    '$Superior+ && (Buckler || Tower || Kite) && (Barrier || Nimble || Battlecaster)',
    '$Superior+ && Shade && !Negation',
    '$Superior+ && Power && !Warding',
    '$Superior+ && Reactive && Barrier',
  ],

  monsterLab: true,
  monsterLabDefaultSort: 'index',
  monsterLabCloseDefaultPopup: false,

  shrineHideItems: ['Figurine', 'Peerless Voucher'],
  shrineFilters: ['Ultimate', 'Peerless', 'Legendary', 'Magnificent', 'Exquisite'],

  moogleMail: true,

  // [BATTLE]
  equipPanelPosition: 'left',
  equipPanelRepairThreshold: 20,
  equipPanelItemInventory: {
    'Health Draught': 200,
    'Mana Draught': 200,
    'Spirit Draught': 200,
    'Health Potion': 100,
    'Mana Potion': 100,
    'Spirit Potion': 100,
    'Health Elixir': 10,
    'Mana Elixir': 10,
    'Spirit Elixir': 10,
  },

};

/* END OF SETTINGS */

function $id(id, d) { return (d || document).getElementById(id); }
function $qs(q, d) { return (d || document).querySelector(q); }
function $qsa(q, d) { return Array.from((d || document).querySelectorAll(q)); }
function $xpath(x, c = document.body, d = document) { const r = d.evaluate(x, c, null, 8, null); return r.singleNodeValue; }
function $doc(h) { const d = new DOMParser().parseFromString(h, 'text/html'); return d; }
function $element(t, p, a, f) { let e; if (t) { e = document.createElement(t); } else if (t === '') { e = document.createTextNode(a); a = null; } else { return document.createDocumentFragment(); } if (a !== null && a !== undefined) { function ao(e, a) { Object.entries(a).forEach(([an, av]) => { if (typeof av === 'object') { let a; if (an in e) { a = e[an]; } else { e[an] = {}; a = e[an]; }Object.entries(av).forEach(([an, av]) => { a[an] = av; }); } else { if (an === 'style') { e.style.cssText = av; } else if (an in e) { e[an] = av; } else { e.setAttribute(an, av); } } }); } function as(e, a) { const an = { '#': 'id', '.': 'className', '!': 'style', '/': 'innerHTML' }[a[0]]; if (an) { e[an] = a.slice(1); } else if (a !== '') { e.textContent = a; } } if (typeof a === 'string' || typeof a === 'number') { e.textContent = a; } else if (Array.isArray(a)) { a.forEach((a) => { if (typeof a === 'string' || typeof a === 'number') { as(e, a); } else if (typeof a === 'object') { ao(e, a); } }); } else if (typeof a === 'object') { ao(e, a); } } if (f) { if (typeof f === 'function') { e.addEventListener('click', f); } else if (typeof f === 'object') { Object.entries(f).forEach(([ft, fl]) => { e.addEventListener(ft, fl); }); } } if (p) { if (p.nodeType === 1 || p.nodeType === 11) { p.appendChild(e); } else if (Array.isArray(p)) { if (['beforebegin', 'afterbegin', 'beforeend', 'afterend'].includes(p[1])) { p[0].insertAdjacentElement(p[1], e); } else if (!isNaN(p[1])) { p[0].insertBefore(e, p[0].childNodes[p[1]]); } else { p[0].insertBefore(e, p[1]); } } } return e; }
function $input(o, p, a, f) { if (typeof o === 'string') { o = [o]; } const [t, v, l, n, s] = o; let ao; if (!a) { a = {}; ao = a; } else if (Array.isArray(a)) { ao = {}; a.push(ao); } else if (typeof a === 'object') { ao = a; } if (t === 'select') { const i = $element('select', p, a, f); if (v) { v.forEach((v) => { v = split2(v, ':'); if (!v[1]) { v[1] = v[0]; }$element('option', i, { value: v[0], text: v[1] }); }); } return i; }ao.type = t; if (v || typeof v === 'number') { ao.value = v; } if (l) { const b = $element('label', p); const i = $element('input', b, a, f); if (n === 'before') { b.prepend(l, ' '); } else { b.append(' ', l); } if (s) { $element('span', b); b.classList.add('hvut-label'); } return i; } else { const i = $element('input', p, a, f); return i; } }
function time_format(t, o) { t = Math.floor(t / 1000); const h = Math.floor(t / 3600).toString().padStart(2, '0'); const m = Math.floor(t % 3600 / 60).toString().padStart(2, '0'); const s = (t % 60).toString().padStart(2, '0'); return !o ? `${h}:${m}:${s}` : o === 1 ? `${h}:${m}` : o === 2 ? `${m}:${s}` : ''; }
function date_format(t, y = 2) { const d = new Date(t * 1000); const yy = d.getFullYear().toString().slice(-y); const MM = (d.getMonth() + 1).toString().padStart(2, '0'); const dd = d.getDate().toString().padStart(2, '0'); const HH = d.getHours().toString().padStart(2, '0'); const mm = d.getMinutes().toString().padStart(2, '0'); return `${yy}-${MM}-${dd} ${HH}:${mm}`; }
function parse_count(s) { if (!s) { return 0; } return parseInt(s.replace(/,/g, '')) || 0; }
function parse_price(s, f) { if (!s) { return 0; } const e = /([0-9,]+(?:\.\d*)?)([ckm]?)/i.exec(s); if (e) { const u = e[2].toLowerCase(); let n = parseFloat(e[1].replace(/,/g, '')); if (u === 'm') { n *= 1000000; } else if (u === 'k') { n *= 1000; } if (!f) { n = Math.round(n); } return n; } else { return 0; } }
function split2(s, d, t = true) { let a; const p = s.indexOf(d); if (p === -1) { a = [s]; } else { const k = s.slice(0, p); const v = s.slice(p + 1); a = [k, v]; } if (t) { a = a.map((e) => e.trim()); } return a; }
function scrollIntoView(e, p = e.parentNode) { if (!e) { return; }p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top; }
function confirm_event(n, e, m, c, f) { if (!n) { return; } const a = n.getAttribute('on' + e); n.removeAttribute('on' + e); n.addEventListener(e, (e) => { if (!c || c()) { if (confirm(m)) { if (f) { f(); } } else { e.preventDefault(); e.stopImmediatePropagation(); } } }, true); n.setAttribute('on' + e, a); }
function toggle_button(b, s, h, e, n, d, f) { const c = (l) => { l.forEach((m) => { if (m.type === 'attributes' && m.attributeName === 'class') { t(); } }); }; const t = () => { b.value = e.classList.contains(n) ? s : h; }; (new MutationObserver(c)).observe(e, { attributes: true, attributeFilter: ['class'] }); if (d === 'on') { e.classList.add(n); } else if (d === 'off') { e.classList.remove(n); }t(); if (!f) { f = () => { e.classList.toggle(n); }; }b.addEventListener('click', f); }
const _audio = { ctx: null };
function play_beep(volume = 0.2, frequency = 500, duration = 0.5) {
  if (!volume) { return; }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) { return; }
  if (!_audio.ctx || _audio.ctx.state === 'closed') {
    _audio.ctx = new AudioCtx();
  }
  const c = _audio.ctx;
  if (c.state === 'suspended') {
    c.resume().catch(() => {});
  }
  const now = c.currentTime + 0.05;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.value = frequency;
  g.gain.value = volume;
  o.connect(g);
  g.connect(c.destination);
  o.start(now);
  o.stop(now + duration);
}
function popup(t) {
  const html = Array.isArray(t) ? t.join('<br>') : t;
  function r(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.button === 0 || e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      w.remove();
      document.removeEventListener('keydown', r);
    }
  }
  const w = $element('div', document.body, ['!position:fixed;top:0;left:0;width:1236px;height:702px;padding:3px 100% 100% 3px;background-color:#0006;z-index:1001;cursor:pointer;display:flex;justify-content:center;align-items:center;'], r);
  const d = $element('div', w, ['/' + html, '!min-width:400px;min-height:100px;max-width:100%;max-height:100%;padding:10px;background-color:#fff;border:1px solid;display:flex;flex-direction:column;justify-content:center;font-size:10pt;color:#333;']);
  document.addEventListener('keydown', r);
  return d;
}
function popup_text(m, wd, ht, b = []) {
  const v = typeof m === 'string' ? m : m.join('\n');
  const w = $element('div', document.body, ['!position:fixed;top:0;left:0;width:1236px;height:702px;padding:3px 100% 100% 3px;background-color:#0006;z-index:1001;display:flex;justify-content:center;align-items:center;']);
  const d = $element('div', w, ['!border:1px solid;padding:5px;background-color:#fff;']);
  const t = $element('textarea', d, { value: v, spellcheck: false, style: `display:block;margin:0 0 5px;font-size:9pt;line-height:1.5em;width:stretch;min-width:${wd}px;height:${ht}px;white-space:pre;` });
  function c() { w.remove(); }
  b.forEach((o) => {
    $element('input', d, { type: 'button', value: o.text }, () => {
      if (o.click === 'default') { t.value = o.value; }
      else if (o.click === 'revert') { t.value = v; }
      else if (typeof o.click === 'function') { o.click(p); }
    });
  });
  $element('input', d, { type: 'button', value: $t('common.close') }, c);
  const p = { wrapper: w, textarea: t, close: c };
  return p;
}
function get_message(d, s) { if (typeof d === 'string') { d = $doc(d); } const m = $qsa('#messagebox_inner>p', d).map((p) => p.textContent); if (s) { return m; } else { return m.join('\n'); } }

// STANDALONE SHARED UTILITIES (Dependency-Free Pure Helpers)
const $util = {
  parseLevelReadout: function (text) {
    const m = /^(.+) Lv\.(\d+)/.exec((text || '').trim());
    return m ? { difficulty: m[1], level: parseInt(m[2], 10) } : null;
  },
  calcLevelExp: function (level) {
    return Math.round(Math.pow(level + 3, Math.pow(2.850263212287058, 1 + level / 1000)));
  },
  calcTrainingLevelCost: function (b, l, e, level) {
    return Math.round(Math.pow(b + l * level, 1 + e * level));
  },
  buildMonsterUpgradeTables: function (paMax = 25, erMax = 50) {
    const pa_pl = [0], pa_crystal = [0], pa_morale = [0];
    const er_pl = [0], er_crystal = [0], er_morale = [0];
    for (let i = 0; i < paMax; i++) {
      pa_pl[i + 1] = pa_pl[i] + (3 + i * 0.5);
      pa_crystal[i + 1] = pa_crystal[i] + Math.round(50 * Math.pow(1.555079154, i));
      pa_morale[i + 1] = pa_morale[i] + (3 + Math.ceil(i * 0.5)) * 1000;
    }
    for (let i = 0; i < erMax; i++) {
      er_pl[i + 1] = er_pl[i] + Math.floor(1 + i * 0.1);
      er_crystal[i + 1] = er_crystal[i] + Math.round(10 * Math.pow(1.26485522, i));
      er_morale[i + 1] = er_morale[i] + (1 + Math.floor(i * 0.1)) * 2000;
    }
    return { pa_pl, pa_crystal, pa_morale, er_pl, er_crystal, er_morale };
  },
  parseInventoryCapacity: function (html) {
    const exec = /<td>Inventory Capacity:<\/td><td>(\d+)(?: \+ (\d+))?<\/td><td>\/<\/td><td>(\d+)<\/td>/.exec(html || '');
    if (!exec) { return null; }
    const usage = parseInt(exec[1], 10) + parseInt(exec[2] || 0, 10);
    const capacity = parseInt(exec[3], 10);
    return { usage, capacity, free: capacity - usage };
  },
  extractInlineJson: function (html, varName, fallback = null) {
    if (!html) { return fallback; }
    const reg = new RegExp(`${varName}\\s?=\\s?(\\{.*?\\});`);
    const match = reg.exec(html);
    if (!match) { return fallback; }
    try { return JSON.parse(match[1]); } catch (e) { return fallback; }
  },
  buildEquipUrl: function (eid, key, absolute = false) {
    const rel = `equip/${eid}/${key}`;
    return absolute ? `${location.origin}${location.pathname}${rel}` : rel;
  },
  buildEquipBBCode: function (eid, key, label) {
    return `[url=${$util.buildEquipUrl(eid, key, true)}]${label}[/url]`;
  },
  compareByKey: function (a, b, key, order = 1) {
    if (a[key] == b[key]) { return 0; }
    if (a[key] == undefined) { return 1; }
    if (b[key] == undefined) { return -1; }
    return (a[key] > b[key] ? 1 : -1) * order;
  },
  delegateAction: function (root, eventType, handlers, capture = false) {
    if (!root) { return; }
    root.addEventListener(eventType, (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) { return; }
      const handler = handlers[target.dataset.action];
      if (handler) { handler(target.dataset, e, target); }
    }, capture);
  },
  colorizeItemRows: function (selector, getType, doc = document) {
    $qsa(selector, doc).forEach((tr) => {
      const div = tr.cells[0]?.firstElementChild;
      if (!div) { return; }
      const type = getType(div.getAttribute('onmouseover'));
      if (type) { tr.classList.add(`hvut-item-${type}`); }
    });
  },
  renderMailAttachments: function (container, attachments) {
    attachments?.forEach((e) => {
      const span = $element('span', container, [`.hvut-mm-attach-${e.t}`]);
      if (e.t === 'e') {
        if (e.e && e.k) {
          $element('a', span, { textContent: e.n, href: $util.buildEquipUrl(e.e, e.k), target: '_blank' });
        } else {
          span.textContent = e.n;
        }
      } else {
        span.textContent = `${e.c.toLocaleString()} x ${e.n}`;
      }
    });
  },
};

// SVG ICON LIBRARY (Tailored per HV page/tab & UI action)
const $icons = {
  // Semantic category class for color-tailored styling
  theme: {
    'Character': 'char', 'Equipment': 'char', 'Abilities': 'char', 'Training': 'char', 'Item Inventory': 'char', 'Settings': 'char',
    'Item Shop': 'bazaar', 'The Shrine': 'shrine', 'The Market': 'bazaar', 'Monster Lab': 'ml', 'MoogleMail': 'bazaar', 'Weapon Lottery': 'bazaar', 'Armor Lottery': 'bazaar', 'credits': 'bazaar',
    'Organize': 'armory', 'Modify': 'armory', 'Repair': 'armory', 'Soulbind': 'soul', 'Purchase': 'armory', 'Sell': 'armory', 'Salvage': 'armory',
    'The Arena': 'battle', 'The Tower': 'battle', 'Ring of Blood': 'battle', 'GrindFest': 'battle', 'Item World': 'portal',
  },
  paths: {
    // Navigation & Global
    'menu': '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    'settings': '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    'persistent': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
    'isekai': '<path d="M1 6h13v10H1zM14 9h4l3 3v4h-7z"/><circle cx="5.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
    'credits': '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2a4 4 0 1 0 0 5.6"/>',

    // Character
    'Character': '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/>',
    'Equipment': '<path d="M5 11a7 7 0 0 1 14 0v4l-3 5H8l-3-5v-4z"/><path d="M5 12h14M12 12v8"/>',
    'Abilities': '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    'Training': '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 8h6M9 12h4"/>',
    'Item Inventory': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 11h18M9 11v3h6v-3M7 7V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/>',
    'Settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',

    // Bazaar
    'Item Shop': '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
    'The Shrine': '<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/><path d="M9 4l3 3 3-3M9 20l3-3 3 3M4 9l3 3-3 3M20 9l-3 3 3 3"/>',
    'The Market': '<path d="M7 10l-4 4 4 4M3 14h14"/><path d="M17 14l4-4-4-4M21 10H7"/>',
    'Monster Lab': '<path d="M9 3h6M10 3v5.5L4.8 18.2A2 2 0 0 0 6.6 21h10.8a2 2 0 0 0 1.8-2.8L14 8.5V3"/><path d="M7.5 15h9"/>',
    'MoogleMail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    'Weapon Lottery': '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8z"/><path d="M9 15l6-6M13 9h2v2"/>',
    'Armor Lottery': '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8z"/><path d="M12 9l3 1.2v2.2c0 1.6-1.2 2.8-3 3.4-1.8-.6-3-1.8-3-3.4v-2.2L12 9z"/>',

    // Armory
    'Organize': '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9 10h6M9 14h6"/>',
    'Modify': '<path d="M14.5 4.5l5 5-9.5 9.5H5v-5l9.5-9.5z"/><path d="M12 7l5 5M4 20h16"/>',
    'Repair': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.5 5.5 0 0 1-7.4 7.4l-6.6 6.6a2 2 0 1 1-2.8-2.8l6.6-6.6a5.5 5.5 0 0 1 7.4-7.4l-3.3 3.3z"/>',
    'Soulbind': '<circle cx="12" cy="12" r="2.5"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)"/>',
    'Purchase': '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    'Sell': '<circle cx="12" cy="12" r="9"/><path d="M9 15l6-6M10 9h5v5"/>',
    'Salvage': '<path d="M7 19H4.8a2 2 0 0 1-1.7-3l2.4-4.2"/><path d="M11 4.2a2 2 0 0 1 3.4 0l2.4 4.2"/><path d="M19.2 16a2 2 0 0 1-1.7 3H12"/><path d="M5 13l1.2-2.2 2.2 1.2M15.6 8.4l2.2 1.2-1.2 2.2M14 17l-2 2 2 2"/>',

    // Battle
    'The Arena': '<path d="M5 19l14-14M14 5h5v5M5 5l14 14M5 10V5h5"/>',
    'The Tower': '<path d="M7 21h10M8 21l1-12h6l1 12M7 9h10V5h-2v2h-2V5h-2v2H9V5H7v4z"/>',
    'Ring of Blood': '<path d="M12 3.5c-4 5.2-6 8.2-6 11a6 6 0 1 0 12 0c0-2.8-2-5.8-6-11z"/>',
    'GrindFest': '<path d="M12 2c2.5 3.2 5 5.6 5 9.5a5 5 0 0 1-10 0c0-1.7.7-3.4 1.8-4.7 0 1.5.7 2.4 1.6 2.7-.4-2.8.5-5.3 1.6-7.5z"/><path d="M12 14a2 2 0 0 1 2 2c0 1.2-.9 2-2 2s-2-.8-2-2a2 2 0 0 1 2-2z"/>',
    'Item World': '<circle cx="12" cy="12" r="9"/><path d="M12 7a5 5 0 0 1 5 5 3.5 3.5 0 0 1-3.5 3.5A2.2 2.2 0 0 1 11.3 13a1.5 1.5 0 0 1 1.5-1.5"/>',

    // Armory Organize Action Buttons
    'stored': '<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v9"/>',
    'pinned': '<path d="M12 17v5M9 4h6l-1 6 3 3H7l3-3-1-6z"/>',
    'protected': '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/>',
    'locked': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    'unlock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/>',
    'equipped': '<path d="M14.5 3.5l6 6-10 10H4.5v-6l10-10z"/><path d="M12 6l6 6"/>',
  },
  svg: function (key, extraClass = '') {
    const path = $icons.paths[key];
    if (!path) { return ''; }
    const theme = $icons.theme[key] ? ` hvut-ico-${$icons.theme[key]}` : '';
    const cls = `hvut-ico${theme}${extraClass ? ' ' + extraClass : ''}`;
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  },
};

const _window = (typeof unsafeWindow === 'undefined') ? window : unsafeWindow;
const _query = Object.fromEntries(location.search.slice(1).split('&').map((q) => { const [k, v = ''] = q.split('=', 2); return [decodeURIComponent(k.replace(/\+/g, ' ')), decodeURIComponent(v.replace(/\+/g, ' '))]; }));
const _server = {
  name: location.pathname.includes('/isekai/') ? 'isekai' : 'persistent',
  season: $id('world_text')?.textContent.match(/\d+ Season \d+/)?.[0] || '1',
};
_server[_server.name] = true; // _server.persistent || _server.isekai

// I18N TABLE
const I18N = {
  'zh-TW': {
    common: {
      loading: '載入中...',
      close: '關閉',
      save: '儲存',
      revert: '還原',
      reset: '重設',
      clear: '清除',
      completed: '已完成',
      failed: '失敗',
      unknownError: '未知錯誤',
      validationError: '驗證錯誤',
    },
    config: {
      header: 'HV工具箱設定',
      btn: {
        save: '儲存設定',
        close: '關閉選單',
        revert: '還原設定',
        resetDefault: '恢復預設',
        testBeep: '測試提示音',
      },
      section: {
        general: '一般與遭遇戰設定',
        topMenu: '頂部導覽列',
        bottomMenu: '底部狀態列',
        equip: '裝備設定',
        equipShop: '裝備商店設定',
        monsterLab: '怪物實驗室設定',
        shrine: '祭壇獻祭設定',
        moogleMail: '莫古力郵局設定',
        battle: '戰鬥面板設定',
      },
      opt: {
        language: ['zh-TW:繁體中文 (台灣)', 'en:English'],
        showCredits: ['0:停用', '2:一律顯示'],
        showEquipCapacity: ['0:停用', '1:僅於戰鬥頁面', '2:一律顯示'],
        equipmentShopConfirm: ['0:預設', '1:自動勾選核取方塊', '2:略過確認'],
        monsterLabDefaultSort: ['index:編號', 'name:名稱', 'class:種族', 'pl:戰力指數', 'wins:勝場', 'kills:擊殺', 'gains:新禮物', 'gifts:總禮物', 'morale:士氣', 'hunger:飢餓'],
        equipPanelPosition: ['left:左側', 'right:右側'],
      },
      label: {
        language: '介面語言（儲存後重新整理生效）。',
        reNotification: '開啟遭遇戰通知。',
        reBattle: '在戰鬥中顯示遭遇戰通知。',
        reGallery: '在畫廊中顯示遭遇戰通知。',
        reGalleryAlt: '從畫廊進入遭遇戰時，自動導向 [alt.hentaiverse.org]。',
        topMenuIntegration: '將頂部選單整合至左上角按鈕中。',
        confirmStaminaRestorative: '使用精力恢復道具前跳出確認視窗。',
        disableStaminaRestorative: '當精力高於此數值時，停用精力恢復按鈕。',
        warnLowStamina: '當精力低於或等於此數值時發出警告。',
        showCredits: '顯示 Credits 餘額。',
        showEquipCapacity: '顯示裝備倉庫空間。',
        warnEquipCapacity: '當裝備倉庫剩餘空間少於此數量時發出警告。',
        trainingNotification: '顯示進行中的訓練，並自動接續訓練至預設目標等級。',
        lotteryNotification: '顯示目前的武器彩券與防具彩券。',
        equipmentIntegration: '將所有類別的裝備整合至「全部」分頁。',
        equipSort: '自動排序並分類裝備清單。',
        equipColor: '依裝備品質顯示不同底色。',
        equipShowLevel: '顯示裝備等級。',
        equipShowPAB: '顯示裝備的主屬性加成（PAB）。',
        equipShowCharms: '在裝備總覽視窗中顯示鑲嵌的護符。',
        equipHideDropInfo: '在裝備總覽視窗中隱藏掉落資訊。',
        equipHoverFunctions: '滑鼠游標移至裝備上時，啟用鍵盤與滑鼠快速操作。',
        equipTouchFunctions: '啟用行動裝置觸控手勢操作。',
        equipmentShopConfirm: '販售或分解裝備時的二次確認方式。',
        equipmentShopAutoProtect: '自動保護符合規則的裝備。',
        equipmentShopPriceDeductFee: '計算實際價值（扣除交易市場 1% 手續費，以 99% 計算）。',
        monsterLab: '啟用進階怪物實驗室功能。',
        monsterLabDefaultSort: '預設排序規則。',
        monsterLabCloseDefaultPopup: '隱藏預設訊息視窗。',
        moogleMail: '啟用進階莫古力郵局功能。',
        equipPanelPosition: '設定戰鬥整備面板的位置。',
        equipPanelRepairThreshold: '裝備耐久度或能量低於此百分比時發出警告。',
      },
      text: {
        reBeep: '遭遇戰就緒時播放提示音。\n數值順序為 [音量], [頻率], [持續時間]。\n將音量設為 0 即可關閉。',
        topMenuLinks: '於頂部導覽列設定快速按鈕。\n可直接填入預設選單名稱，或自訂格式：\n格式為 "標題 | 標籤 | 連結 (| 伺服器)?"\n伺服器可填 \'persistent\' 或 \'isekai\'，僅會在對應伺服器顯示。\n若按鈕過多導致版面異常，建議維持在 8 個以內。',
        lotteryFilters: '醒目提示符合詞條條件的彩券裝備。\n* 此處暫不支援 $ 裝備屬性篩選。',
        equipHoverFunctions: `
          [C] 在彈出視窗中檢視裝備詳情
          [V] 在新分頁中開啟裝備詳情
          [Z] 於強化頁面開啟該裝備
          [L] 顯示裝備論壇連結代碼
          [K] 顯示套用 BBCode 格式的連結代碼
          [滑鼠連按兩下] 開啟裝備連結
        `,
        equipTouchFunctions: `
          [螢幕連點兩下] 開啟裝備連結
          [長按螢幕] 開啟裝備連結
        `,
        equipCode: '設定論壇裝備代碼（BBCode）的輸出格式。',
        equipNameCode: '設定論壇裝備名稱的上色與粗體美化規則。',
        equipmentShopProtectFilters: '將高價值裝備集中顯示於清單頂端，並避免被「全選」功能選中。',
        equipmentShopBazaarFilters: '在裝備商店購買頁面中，僅顯示符合條件的優質裝備並隱藏其餘裝備。',
        shrineHideItems: '隱藏特定道具或獎盃，避免誤操作獻祭。',
        shrineFilters: '只顯示高價值的獎勵裝備。\n* 此處暫不支援 $ 裝備屬性篩選。',
        equipPanelItemInventory: '顯示消耗品庫存數量，低於設定值時發出警告。\n點擊清單中的道具名稱即可快速從系統商店補貨。\n若項目以 # 開頭（如 #1 : 0, #2 : 0），會在面板中插入空白格。',
      },
      desc: {
        topMenuLinks: `可用選單名稱清單
          Character：角色主頁
          Equipment：配裝
          Abilities：能力加點
          Training：角色訓練
          Item Inventory：道具倉庫
          Settings：遊戲設定

          Item Shop：道具商店
          The Shrine：雪花祭壇
          The Market：交易市場
          Monster Lab：怪物實驗室
          MoogleMail：莫古力郵局
          Weapon Lottery：武器彩券
          Armor Lottery：防具彩券

          Organize：軍械庫
          Modify：強化裝備
          Repair：修理裝備
          Soulbind：魂綁裝備
          Purchase：購買裝備
          Sell：販售裝備
          Salvage：分解裝備

          The Arena：競技場
          The Tower：賽季高塔
          Ring of Blood：浴血擂台
          GrindFest：壓榨世界
          Item World：道具世界
        `,
        equipCode: `語法規則
          {$name}       裝備名稱
          {$namecode}   套用顏色/粗體格式後的裝備名稱
          {$url}        裝備連結
          {$eid}        裝備 ID
          {$_eid}       含透明底線對齊用的 $eid
          {$level}      裝備等級
          {$pab}        裝備主屬性加成 (PAB)
          {$tier}       潛能等級 (IW 層數)
          {$price}      價格輸入欄的值
          {$note}       備註輸入欄的值
                      - 若包含 '$featured'，將自動加入 'Featured' 精選區塊
          {$condition ? text_if_true}
                      - 若 $condition 有值則輸出 'text_if_true'，否則不輸出
                      範例：{$price? @ $price}
          {$condition ? text_if_true : text_if_false}
                      - 若 $condition 有值則輸出 'text_if_true'，否則輸出 'text_if_false'
                      範例：{$level ? Lv.$level : Soulbound}
        `,
        equipNameCode: `語法規則
          基礎比對 : 選項=值, 選項=值, ...
          基礎比對 : 選項=值, ... ; 子比對 : 選項=值, ... ; 子比對 : 選項=值, ...
          - 基礎比對採用與裝備篩選相同的語法。
          - 各個子比對彼此獨立。
          - 範例：Willow Staff of Destruction : name=bold ; Demonic : prefix=red ; Tempestuous || Shocking : prefix=orange
          [選項關鍵字]
          選項 : name (全名), quality (品質), prefix (前綴), type (類型), slot (部位), suffix (後綴)
          數值 : bold (粗體), rainbow (彩虹), 或任意顏色如 'red', '#f00'
          - 範例：Peerless : quality=rainbow, name=bold
        `,
        equipFilters: `語法規則
          ()   : 括號分組
          &&   : 且 (AND)
          ||   : 或 (OR)
          !    : 非 (NOT)
          $QUALITY+   : 裝備品質大於等於指定品質
          $pab=xyz    : 裝備具備指定主屬性加成 (s/d/a/e/i/w)
          $prefix     : 裝備具有前綴詞條
          $level      : 裝備等級數值 (支援 <, <=, >, >=, ==, !=)
          範例：Magnificent && Power && !Warding 代表史詩品質、非守護詞條的動力甲
          範例：$Exquisite+ && (Rapier || Shortsword) && Slaughter && $prefix && $pab=sd && $level<250 代表低於 250 級、精良以上、帶前綴與殺戮詞條、具力量與敏捷加成的西洋劍或短劍
        `,
      },
    },
    ajax: {
      stateLockDesc: '你已達到伺服器連線速率上限。<br>請稍後再試。',
    },
    re: {
      ready: '遭遇戰就緒',
      expired: '已過期',
      checking: '檢查中...',
      failedKey: '無法取得新的遭遇戰金鑰',
    },
    font: {
      customFontRequired: '使用 HVUT 之前，請先設定 [自訂字型 (Custom Font)]。',
    },
    equip: {
      invalidCode: '錯誤：無效的裝備名稱格式代碼\n\n{error}',
      forumLink: '論壇連結：',
    },
    item: {
      emptyList: '購買清單是空的。',
      notEnoughCredits: '你的 Credits 餘額不足。',
      insufficientShopStock: '系統商店的道具庫存不足。',
      errorOccurred: '發生錯誤。',
    },
    price: {
      save: '儲存',
      bid: '收購價',
      ask: '販售價',
      editAll: '編輯全部',
      invalidNumber: '錯誤：價格必須為數字格式\n\n{error}',
      groups: {
        'Consumables': '消耗品',
        'Materials': '材料',
        'Trophies': '獎盃',
        'Crystals': '怪物水晶',
        'Figures': '小馬公仔',
      },
    },
    battle: {
      equipInfo: '裝備資訊',
      consumables: '消耗品庫存',
      repairAll: '修理全部裝備',
      repairSingle: '修理單件裝備',
      slotEmpty: '{slot} - 空',
      noRepairNeeded: '裝備狀況良好，無需修理',
      unusableUntilRepaired: '已損壞，修理後才可使用',
      replaceCharms: '更換護符或護符袋',
      repairMissingShop: '部分修理所需的材料無法在系統商店購買。',
      repairConfirmBuy: '修理所需材料不足。\n是否要直接從系統商店購買缺少的材料並進行修理？',
      confirmBuyItem: '確定要從系統商店購買 {count} 個 {name} 嗎？',
    },
    top: {
      stamina: '精力: {value}',
      switchPersona: '切換人格',
      persistent: '主世界',
      isekai: '異世界',
      currentMode: '目前模式：{mode}',
      clickToSwitch: '點擊切換至 {mode}',
      hvutSettings: 'HVUT 設定',
      useRestorative: '使用精力恢復道具',
      confirmRestorative: '確定要使用精力恢復道具嗎？',
      noRestorative: '沒有可用的精力恢復道具',
      expTotal: '總經驗值: {exp} / {up}',
      expNext: '距離下一級: {next}',
      expCurrent: '本級進度: {exp} / {up} ({pct}%)',
      warnPrefix: '[警告] ',
      staminaText: {
        'Stamina: Great. You receive a 100% EXP Bonus but stamina drains 50% faster.': '精力：充沛。獲得 100% 經驗值加成，但精力消耗速度提高 50%。',
        'Stamina: Normal. You are not receiving any bonuses or penalties.': '精力：正常。目前沒有任何加成或懲罰。',
        'Stamina: Exhausted. You do not receive EXP or drops from monsters, and you cannot gain proficiencies.': '精力：耗盡。無法獲得經驗值與怪物掉落，也無法提升熟練度。',
        'You have increased stamina drain due to low riddle accuracy': '因謎題答對率過低，精力消耗速度提高了。',
        'Caffeinated Candy': '咖啡因糖果',
        'Energy Drink': '能量飲料',
        'No restorative available': '沒有可用的精力恢復道具',
      },
      warnMap: {
        'Repair equipment': '裝備需要修理',
        'Repair weapon': '武器需要修理',
        'Repair armor': '防具需要修理',
        'Check equipment': '請檢查裝備',
        'Check attributes': '請檢查屬性點數',
      },
      menu: {
        'Character': { label: '主頁', title: '角色面板' },
        'Equipment': { label: '配裝', title: '更換配裝' },
        'Abilities': { label: '能力', title: '能力加點' },
        'Training': { label: '訓練', title: '角色訓練' },
        'Item Inventory': { label: '倉庫', title: '道具倉庫' },
        'Settings': { label: '設定', title: '遊戲設定' },
        'Item Shop': { label: '商店', title: '系統道具商店' },
        'The Shrine': { label: '獻祭', title: '雪花女神祭壇' },
        'The Market': { label: '市場', title: '玩家交易市場' },
        'Monster Lab': { label: '養怪', title: '怪物實驗室' },
        'MoogleMail': { label: '郵局', title: '莫古力郵局' },
        'Weapon Lottery': { label: '武器彩券', title: '武器彩券' },
        'Armor Lottery': { label: '防具彩券', title: '防具彩券' },
        'Organize': { label: '軍械庫', title: '管理裝備' },
        'Modify': { label: '強化', title: '強化裝備' },
        'Repair': { label: '修理', title: '修理裝備' },
        'Soulbind': { label: '魂綁', title: '魂綁裝備' },
        'Purchase': { label: '購買', title: '購買裝備' },
        'Sell': { label: '販售', title: '販售裝備' },
        'Salvage': { label: '分解', title: '分解裝備' },
        'The Arena': { label: 'AR', title: '競技場' },
        'The Tower': { label: '高塔', title: '賽季高塔' },
        'Ring of Blood': { label: '血擂', title: '浴血擂台' },
        'GrindFest': { label: 'GF', title: '壓榨世界' },
        'Item World': { label: 'IW', title: '道具世界' },
      },
    },
    dfct: {
      'Normal': '普通  X1',
      'Hard': '困難  X2',
      'Nightmare': '惡夢  X4',
      'Hell': '地獄  X7',
      'Nintendo': '任天堂X10',
      'IWBTH': '大紳士X15',
      'PFUDOR': '彩虹馬X20',
    },
    bottom: {
      equipCapacity: '裝備倉庫空間:',
      inventoryFull: '你的裝備倉庫快滿了。<br>\n請整理裝備以釋放可用空間。',
      initializing: '初始化中...',
      waiting: '等待中...',
      cantStartTraining: '無法開始訓練',
      trainingFinished: '訓練已完成！',
      failedToLoad: '載入失敗',
    },
    ch: {
      expSim: '經驗模擬',
      charLevel: '角色等級',
      assimilatorLevel: '訓練：同化者等級',
      hathDragTitle: '按住拖曳移動，位置會自動儲存',
      buyHath: '購買 Hath',
      buyPerks: '購買 Perks',
    },
    eq: {
      equipCode: '裝備代碼',
      equipOverview: '裝備總覽',
      mageStats: '法師數值',
      mageScore: '{type} 法師綜合評分',
      profFactor: '熟練度係數',
      mitReduction: '抗性減免',
      spellCR: '{type} 法術反抵抗',
      deprCR: '減益法術反抵抗',
      cureBonus: '治療加成',
      charms: '護符',
    },
    ab: {
      abilityCalc: '加點模擬',
      colLevel: '角色等級',
      colPoints: '需求點數',
      colGap: '點數缺口',
      colUnlocks: '解鎖 / 升級能力',
      categoryLabel: {
        'General': '通用',
        'One-handed': '單手',
        'Two-handed': '雙手',
        'Dual-wielding': '雙持',
        '': '',
        'Staff': '法杖',
        'Cloth Armor': '布甲',
        'Light Armor': '輕甲',
        'Heavy Armor': '重甲',
        'Deprecating 1': '減益（1）',
        'Deprecating 2': '減益（2）',
        'Supportive 1': '輔助（1）',
        'Supportive 2': '輔助（2）',
        'Elemental': '元素法術',
        'Forbidden': '暗黑法術',
        'Divine': '神聖法術',
      },
      presetLabel: {
        'Current Set': '目前配置',
        'One-handed': '單手戰士',
        'Two-handed': '雙手戰士',
        'Dual-wielding': '雙持戰士',
        'Niten Ichiryu': '二天一流',
        'Elemental mage': '元素法師',
        'Dark mage': '暗法',
        'Holy mage': '聖法',
      },
    },
    tr: {
      planTraining: '排程訓練...',
      set: '設定',
      resetTraining: '重設訓練',
      cancelConfirm: '確定要取消目前的訓練嗎？',
      spentCredits: '已花費 Credits',
      total: '總計 {total}',
    },
    se: {
      saveCurrent: '儲存目前設定',
      enterName: '請輸入此設定檔的名稱',
    },
    ss: {
      filterOn: '篩選: 開',
      filterOff: '篩選: 關',
      offerResults: '獻祭結果',
      statsData: '統計資料',
      resetData: '重設資料',
      editRules: '編輯規則',
      inventoryCapacity: '裝備倉庫容量',
      inventoryCapacityStatus: '裝備倉庫容量: {total} / {capacity}',
      soldGain: '，已售出: {count}',
      salvagedGain: '，已分解: {count}',
      inventoryFull: '你的裝備倉庫已滿！',
      offer: '獻祭',
      all: '全部',
      selectEquipClass: '請先選擇獎勵裝備的大類。',
      resetConfirm: '瀏覽器快取中的獻祭統計資料將會被清空。\n確定要繼續嗎？',
      trophiesValue: '倉庫中的獎盃總價值為 {value} Credits。',
      trophyTier: 'Tier {tier} 獎盃',
      labelMap: {
        'Ultimate': '至臻裝備',
        'Peerless': '無雙裝備',
        'Legendary': '傳奇裝備',
        'Magnificent': '史詩裝備',
        'Exquisite': '精良裝備',
        'Superior': '上等裝備',
        'Average': '中等裝備',
        'Fair': '普通裝備',
        'Crude': '粗糙裝備',
        'Pouches': '護符袋',
        'Charms': '護符',
        '5000x Crystals': '5000x 水晶',
        '3000x Crystals': '3000x 水晶',
        '1000x Crystals': '1000x 水晶',
        'Primary Attributes Bonuses': '主屬性加成',
        '3x High-Grade Materials': '3x 高級材料',
        '2x High-Grade Materials': '2x 高級材料',
        '1x High-Grade Materials': '1x 高級材料',
        'Bindings': '黏合劑',
        'Energy Drink': '能量飲料',
        '2 Hath': '2 Hath',
        '1 Hath': '1 Hath',
        '3x Last Elixir': '3x 終極秘藥',
        'Last Elixir': '終極秘藥',
        'Flower Vase': '花瓶',
        'Bubble-Gum': '泡泡糖',
        'Chaos Token': '混沌代幣',
      },
    },
    mk: {
      syncBid: '同步收購價',
      syncAsk: '同步販售價',
      editPrice: '編輯物價',
      hvutPrice: 'HVUT 物價',
    },
    ml: {
      sort: {
        index: '編號', name: '名稱', class: '種族', pl: '戰力',
        wins: '勝場', kills: '擊殺', gains: '+', gifts: '禮物',
        morale: '士氣', hunger: '飢餓',
      },
      side: {
        summary: '禮物統計', log: '怪物紀錄', reset: '重設資料',
        price: '市場物價', updateWins: '更新勝場/擊殺',
        upgrade: '批次升級', plc: '戰力計算機',
      },
      lastUpdatedPrefix: '最後更新日期: ',
      summaryLine: '{mobs} 隻怪物共帶來 {gifts} 件禮物，估計價值 {income} Credits',
      logDays: '經過 {days} 天 / 自 {date} 起',
      logTotal: '- 累計: {count} 件禮物，價值 {income} Credits',
      logDaily: '- 日均: {count} 件禮物，價值 {income} Credits',
      resetConfirm: '此瀏覽器中的怪物實驗室資料將被清除。\n確定要執行嗎？',
      paShort: ['力', '敏', '巧', '耐', '智', '知'],
      erShort: ['火', '冰', '雷', '風', '聖', '暗'],
      up: {
        resetDesc: '重設',
        paAllDesc: '左鍵 +1 / 右鍵 -1 全主屬性',
        paEqualDesc: '將所有主屬性補齊至目前最高值',
        erAllDesc: '左鍵 +1 / 右鍵 -1 全元素抗性',
        erEqualDesc: '將所有抗性補齊至目前最高值',
        ctAllDesc: '左鍵 +1 / 右鍵 -1 全混沌強化等級',
        save: '儲存', load: '還原', update: '更新', run: '執行', close: '關閉',
        updating: '更新中...',
        updatingProgress: '更新中... ({done}/{total})',
        tokensTitle: '混沌代幣',
        tokensUnlock: '(解鎖欄位)',
        tokensUpgrade: '(怪物升級)',
        tokensUsed: '累計消耗',
        tokensRequire: '本次需求',
        tokensStock: '目前庫存',
        notEnough: '水晶或混沌代幣庫存不足。',
        confirmUpgrade: '確定要升級所選的怪物嗎？',
      },
      plc: {
        monsters: '怪物數',
        pa: '主屬性 (PA)',
        er: '元素抗性 (ER)',
        crystal: '水晶需求',
        diff: '差值',
        addMonster: '新增怪物',
      },
    },
    mm: {
      removeAttached: '請先移除目前已附加的附件。',
      sendMail: '寄出郵件',
      recipient: '收 件 者: ',
      editList: '編輯名單',
      subject: '郵件主旨:',
      discount: '折扣金額:',
      discountHint: '收件者將少支付左側輸入的 Credits 金額',
      usePersistentCredits: '使用主世界 Credits 付款',
      addByText: '從文字解析',
      formatExample: '格式範例',
      calcAmount: '試算金額',
      addAttach: '加入附件',
      resetMail: '重設篩選',
      legacyUI: '切換傳統介面',
      processing: '正在處理其他請求...',
      confirmProtected: '確定要附加受保護的裝備嗎？',
      insufficientItems: '道具庫存數量不足',
      noRecipient: '請填寫收件者',
      allItems: '全部道具',
      clearText: '清除搜尋',
      count: '數量',
      addAll: '全部數量',
      zeroCount: '數量歸零',
      unitPrice: '單價',
      totalAmount: '總金額',
      send: '寄出',
      addItem: '附加道具',
      equipSearchPlaceholder: '輸入裝備名稱或 EID',
      price: '價格',
      addEquip: '附加裝備',
      addCreditsHath: 'Credits / Hath',
      multiMail: '批次寄送多封郵件',
      noRecipientLine: '缺少收件者: ',
      invalidAttachLine: '無效的附件格式: ',
      insufficientCredits: 'Credits 餘額不足',
      insufficientHath: 'Hath 餘額不足',
      fileSaved: '<p>檔案已匯出儲存。</p><p style="font-weight: bold;">{file}</p>',
      readFail: '讀取檔案失敗',
      parseFail: '解析檔案失敗\n請選擇有效的 MoogleMail 資料庫 JSON 檔案',
      clearCacheConfirm: '所選賽季的郵件快取資料將被清除。\n確定要執行嗎？',
      resetDb: '清空資料庫',
      exportJson: '匯出 JSON',
      importJson: '匯入 JSON',
      manageData: '管理資料庫',
      searchMail: '搜尋郵件',
      go: '前往',
      prevPage: '上一頁',
      nextPage: '下一頁',
      pageLoading: '第 {page} 頁：載入中...',
      filterType: { inbox: '未讀郵件', read: '寄件者', sent: '收件者' },
      pageNum: '第 {page} 頁',
      attachment: '附件',
      cod: '貨到付款',
      sentTime: '寄件時間',
      readTime: '已讀時間',
      noNewMail: '沒有新郵件',
      takeConfirm: '領取附件將從你的帳戶扣除 {cod} Credits。\n確定要領取嗎？',
      returnConfirm: '這將會把郵件退回給寄件者。\n確定要退回嗎？',
      recallConfirm: '這將會撤回這封郵件。\n確定要撤回嗎？',
      reply: '回覆郵件',
      takeAll: '全部領取',
      returnMail: '退回郵件',
      recallMail: '撤回郵件',
      returnedBy: '此郵件已被 {user} 退回',
      codPaid: '已付款: {cod}',
      codDue: '應付款: {cod}',
      noCod: '無貨到付款',
      searching: '搜尋中...',
      searchTitle: '搜尋',
      searchResults: '{count} 封郵件',
      searchAll: '全部',
      searchUser: '使用者',
      searchSubject: '主旨',
      searchText: '內文',
      searchAttach: '附件',
      searchCod: '貨到付款 (最小-最大)',
      searchBtn: '搜尋',
      closeList: '關閉清單',
    },
    lt: {
      showInBottom: '在底部狀態列顯示本期彩券',
      confirmGolden: '確定要使用黃金彩券嗎？',
    },
    battlePage: {
      details: '詳細資訊',
      collapse: '收合',
    },
    armory: {
      allTab: '全部',
      protectedEquip: '受保護裝備',
      loadingFilter: '載入中... [{filter}]',
      noEquipSelected: '尚未勾選任何裝備。',
      filterOn: '篩選: 開',
      filterOff: '篩選: 關',
      side: {
        select_all: '全選',
        select_tradeables: '可交易裝備',
        select_pinned: '已釘選裝備',
        code_popup: '裝備代碼',
        code_edit: '編輯格式',
        code_save: '儲存',
        code_revert: '還原',
        submit_purchase: '購買',
        select_purchase_salvage: '選取:',
        submit_purchase_salvage: '購買並分解',
        select_sell: '選取:',
        submit_sell: '販售',
        select_salvage: '選取:',
        submit_salvage: '分解',
        filter_bazaar: '篩選規則',
        filter_protect: '保護規則',
        price_edit: '材料物價',
      },
      categoryShorthand: {
        'One-handed Weapon': '單手武器', 'Two-handed Weapon': '雙手武器', 'Staff': '法杖', 'Shield': '盾牌', 'Cloth Armor': '布甲', 'Light Armor': '輕甲', 'Heavy Armor': '重甲',
        'Rapier': '西洋劍', 'Club': '戰棍', 'Axe': '斧頭', 'Shortsword': '短劍', 'Wakizashi': '脅差', 'Dagger': '匕首',
        'Estoc': '刺劍', 'Great Mace': '重鎚矛', 'Mace': '釘頭鎚', 'Scythe': '鐮刀', 'Longsword': '長劍', 'Katana': '武士刀', 'Swordchucks': '雙節劍',
        'Oak Staff': '橡木杖', 'Willow Staff': '柳木杖', 'Katalox Staff': '鐵木杖', 'Redwood Staff': '紅木杖', 'Ebony Staff': '烏木杖',
        'Force Shield': '力場盾', 'Tower Shield': '塔盾', 'Kite Shield': '鳶盾', 'Buckler': '圓盾',
        'Surtr': '火法傷', 'Niflheim': '冰法傷', 'Mjolnir': '雷法傷', 'Freyr': '風法傷', 'Heimdall': '聖法傷', 'Fenrir': '暗法傷',
        'the Elementalist': '元素熟練', 'the Heaven-sent': '聖熟練', 'the Demon-fiend': '暗熟練',
        'Shade': '暗影甲', 'Drakehide': '龍鱗甲', 'Kevlar': '凱夫拉', 'Leather': '皮革甲',
        'Power': '動力甲', 'Reactive': '反應裝甲', 'Chain': '鎖子甲', 'Plate': '板甲',
      },
    },
    mo: {
      totalCost: '總計花費: {cost}',
    },
  },

  'en': {
    common: {
      loading: 'Loading...',
      close: 'Close',
      save: 'Save',
      revert: 'Revert',
      reset: 'Reset',
      clear: 'Clear',
      completed: 'Completed',
      failed: 'Failed',
      unknownError: 'UNKNOWN ERROR',
      validationError: 'Validation Error',
    },
    config: {
      header: 'HVUT Settings',
      btn: {
        save: 'Save Settings',
        close: 'Close',
        revert: 'Revert',
        resetDefault: 'Reset Default',
        testBeep: 'Test Beep',
      },
      section: {
        general: 'General & Random Encounter',
        topMenu: 'Top Menu',
        bottomMenu: 'Bottom Bar',
        equip: 'Equipment',
        equipShop: 'Equipment Shop',
        monsterLab: 'Monster Lab',
        shrine: 'The Shrine',
        moogleMail: 'MoogleMail',
        battle: 'Battle Panel',
      },
      opt: {
        language: ['zh-TW:繁體中文 (台灣)', 'en:English'],
        showCredits: ['0:Disable', '2:Always'],
        showEquipCapacity: ['0:Disable', '1:Battle pages only', '2:Always'],
        equipmentShopConfirm: ['0:Default', '1:Auto checkbox', '2:Do not confirm'],
        monsterLabDefaultSort: ['index', 'name', 'class', 'pl', 'wins', 'kills', 'gains', 'gifts', 'morale', 'hunger'],
        equipPanelPosition: ['left:Left', 'right:Right'],
      },
      label: {
        language: 'Interface language (reloads on save).',
        reNotification: 'Enable Random Encounter notification.',
        reBattle: 'Enable Random Encounter notification in battle.',
        reGallery: 'Enable Random Encounter notification in E-Hentai gallery.',
        reGalleryAlt: 'Redirect Random Encounter from gallery to [alt.hentaiverse.org].',
        topMenuIntegration: 'Integrate top menu into a single button on the top-left.',
        confirmStaminaRestorative: 'Ask for confirmation before using a stamina restorative.',
        disableStaminaRestorative: 'Disable stamina restorative button when stamina is above this value.',
        warnLowStamina: 'Warn when stamina is at or below this value.',
        showCredits: 'Show Credits balance.',
        showEquipCapacity: 'Show equipment inventory capacity.',
        warnEquipCapacity: 'Warn when remaining equipment capacity is below this value.',
        trainingNotification: 'Show current training and auto-start next training until target level.',
        lotteryNotification: 'Show current Weapon and Armor Lottery.',
        equipmentIntegration: 'Integrate all equipment categories into a single All tab.',
        equipSort: 'Sort and categorize equipment lists.',
        equipColor: 'Color-code equipment by quality.',
        equipShowLevel: 'Show equipment level.',
        equipShowPAB: 'Show Primary Attribute Bonuses (PAB).',
        equipShowCharms: 'Show socketed charms in equipment overview popups.',
        equipHideDropInfo: 'Hide drop info in equipment overview popups.',
        equipHoverFunctions: 'Enable keyboard and mouse shortcuts when hovering over equipment.',
        equipTouchFunctions: 'Enable touch gestures on mobile devices.',
        equipmentShopConfirm: 'Confirmation behavior when selling or salvaging equipment.',
        equipmentShopAutoProtect: 'Automatically protect equipment matching protect rules.',
        equipmentShopPriceDeductFee: 'Deduct 1% Market fee from material salvage values.',
        monsterLab: 'Enable enhanced Monster Lab features.',
        monsterLabDefaultSort: 'Default sort order for Monster Lab.',
        monsterLabCloseDefaultPopup: 'Hide default popup message box.',
        moogleMail: 'Enable enhanced MoogleMail features.',
        equipPanelPosition: 'Position of the Battle equipment/item panel.',
        equipPanelRepairThreshold: 'Warn when equipment condition or energy drops below this percentage.',
      },
      text: {
        reBeep: 'Play a beep sound when Random Encounter is ready.\nOrder: [volume], [frequency], [duration].\nSet volume to 0 to disable.',
        topMenuLinks: 'Quick links on the top bar.\nChoose from default menu keys or define custom links:\nFormat: "Title | Label | URL (| server)?"\nServer can be \'persistent\' or \'isekai\'.',
        lotteryFilters: 'Highlight lottery equipment matching these filters.\n* $stat filters are not available here.',
        equipHoverFunctions: `
          [C] Show equipment popup
          [V] Open equipment in new tab
          [Z] Open in Modify screen
          [L] Show forum link code
          [K] Show formatted BBCode link
          [Double-click] Open equipment link
        `,
        equipTouchFunctions: `
          [Double-tap] Open equipment link
          [Long-press] Open equipment link
        `,
        equipCode: 'Configure forum BBCode templates.',
        equipNameCode: 'Configure rules for formatting equipment names in BBCode.',
        equipmentShopProtectFilters: 'Group valuable equipment at the top and protect from Select All.',
        equipmentShopBazaarFilters: 'Show only matching equipment in Equipment Shop Purchase screen.',
        shrineHideItems: 'Hide specific items in The Shrine to prevent accidental offering.',
        shrineFilters: 'Only display matching equipment rewards.\n* $stat filters are not available here.',
        equipPanelItemInventory: 'Track consumable stock and warn when below threshold.\nClick an item to quick-buy from the Item Shop.\nStart a key with # (#1 : 0, ...) to insert a spacer.',
      },
      desc: {
        topMenuLinks: `Available Menu Keys
          Character, Equipment, Abilities, Training, Item Inventory, Settings
          Item Shop, The Shrine, The Market, Monster Lab, MoogleMail, Weapon Lottery, Armor Lottery
          Organize, Modify, Repair, Soulbind, Purchase, Sell, Salvage
          The Arena, The Tower, Ring of Blood, GrindFest, Item World
        `,
        equipCode: `Syntax Rules
          {$name}       equipment name
          {$namecode}   equipment name in colors/bold
          {$url}        equipment url
          {$eid}        equipment id
          {$_eid}       $eid with a transparent underline for layout
          {$level}      equipment level
          {$pab}        equipment pab
          {$tier}       potency tier (IW level)
          {$price}      the value of the 'price' input field
          {$note}       the value of the 'note' input field
                      - if it contains '$featured', the equip code will be added to 'Featured' section
          {$condition ? text_if_true}
          {$condition ? text_if_true : text_if_false}
        `,
        equipNameCode: `Syntax Rules
          BASE MATCH : option=value, option=value, ...
          BASE MATCH : option=value, ... ; SUB MATCH : option=value, ...
          options : name, quality, prefix, type, slot, suffix
          values  : bold, rainbow, or any color such as 'red', '#f00'
        `,
        equipFilters: `Syntax Rules
          ()   : group
          &&   : AND
          ||   : OR
          !    : NOT
          $QUALITY+   : quality >= specified quality
          $pab=xyz    : has primary attribute bonuses (s/d/a/e/i/w)
          $prefix     : has a prefix
          $level      : numeric equipment level (e.g. $level<250)
        `,
      },
    },
    ajax: {
      stateLockDesc: 'You have reached the maximum connection limit.<br>Try again later.',
    },
    re: {
      ready: 'RE Ready',
      expired: 'Expired',
      checking: 'Checking...',
      failedKey: 'Failed to generate a new Random Encounter key',
    },
    font: {
      customFontRequired: 'You must configure [Custom Font] before using HVUT.',
    },
    equip: {
      invalidCode: 'Error: invalid code\n\n{error}',
      forumLink: 'Forum Link:',
    },
    item: {
      emptyList: 'The purchase request list is empty.',
      notEnoughCredits: 'You do not have enough Credits.',
      insufficientShopStock: 'Insufficient number of items in the Item Shop.',
      errorOccurred: 'An error has occurred.',
    },
    price: {
      save: 'Save',
      bid: 'Bid',
      ask: 'Ask',
      editAll: 'Edit All',
      invalidNumber: 'Error: prices must be numeric\n\n{error}',
      groups: {
        'Consumables': 'Consumables',
        'Materials': 'Materials',
        'Trophies': 'Trophies',
        'Crystals': 'Crystals',
        'Figures': 'Figures',
      },
    },
    battle: {
      equipInfo: 'Equipment',
      consumables: 'Consumables',
      repairAll: 'Repair All',
      repairSingle: 'Repair Item',
      slotEmpty: '{slot} - Empty',
      noRepairNeeded: 'No repair needed',
      unusableUntilRepaired: 'Unusable until repaired',
      replaceCharms: 'Replace Charm / Pouch',
      repairMissingShop: 'Some repair materials cannot be bought from the Item Shop.',
      repairConfirmBuy: 'Insufficient repair materials.\nWould you like to buy the missing materials from the Item Shop?',
      confirmBuyItem: 'Are you sure you want to buy {count} x {name} from the Item Shop?',
    },
    top: {
      stamina: 'Stamina: {value}',
      switchPersona: 'Persona',
      persistent: 'Persistent',
      isekai: 'Isekai',
      currentMode: 'Current: {mode}',
      clickToSwitch: 'Switch to {mode}',
      hvutSettings: 'HVUT Settings',
      useRestorative: 'Use Restorative',
      confirmRestorative: 'Are you sure you want to use a stamina restorative?',
      noRestorative: 'No restorative available',
      expTotal: 'Total EXP: {exp} / {up}',
      expNext: 'Next Level: {next}',
      expCurrent: 'Current: {exp} / {up} ({pct}%)',
      warnPrefix: '[WARN] ',
      staminaText: {},
      warnMap: {},
      menu: {
        'Character': { label: 'CH', title: 'Character' },
        'Equipment': { label: 'EQ', title: 'Equipment' },
        'Abilities': { label: 'AB', title: 'Abilities' },
        'Training': { label: 'TR', title: 'Training' },
        'Item Inventory': { label: 'IT', title: 'Item Inventory' },
        'Settings': { label: 'SE', title: 'Settings' },
        'Item Shop': { label: 'IS', title: 'Item Shop' },
        'The Shrine': { label: 'SS', title: 'The Shrine' },
        'The Market': { label: 'MK', title: 'The Market' },
        'Monster Lab': { label: 'ML', title: 'Monster Lab' },
        'MoogleMail': { label: 'MM', title: 'MoogleMail' },
        'Weapon Lottery': { label: 'LT', title: 'Weapon Lottery' },
        'Armor Lottery': { label: 'LA', title: 'Armor Lottery' },
        'Organize': { label: 'OR', title: 'Organize' },
        'Modify': { label: 'MO', title: 'Modify' },
        'Repair': { label: 'RE', title: 'Repair' },
        'Soulbind': { label: 'SB', title: 'Soulbind' },
        'Purchase': { label: 'PU', title: 'Purchase' },
        'Sell': { label: 'SL', title: 'Sell' },
        'Salvage': { label: 'SA', title: 'Salvage' },
        'The Arena': { label: 'AR', title: 'The Arena' },
        'The Tower': { label: 'TW', title: 'The Tower' },
        'Ring of Blood': { label: 'RB', title: 'Ring of Blood' },
        'GrindFest': { label: 'GR', title: 'GrindFest' },
        'Item World': { label: 'IW', title: 'Item World' },
      },
    },
    dfct: {
      'Normal': 'Normal',
      'Hard': 'Hard',
      'Nightmare': 'Nightmare',
      'Hell': 'Hell',
      'Nintendo': 'Nintendo',
      'IWBTH': 'IWBTH',
      'PFUDOR': 'PFUDOR',
    },
    bottom: {
      equipCapacity: 'Equip:',
      inventoryFull: 'Your inventory is almost full.<br>\nPlease manage your equipment to increase available capacity.',
      initializing: 'Initializing...',
      waiting: 'Waiting...',
      cantStartTraining: "Can't start Training",
      trainingFinished: 'Training Finished!',
      failedToLoad: 'Failed to load',
    },
    ch: {
      expSim: 'EXP Simulator',
      charLevel: 'Level',
      assimilatorLevel: 'Assimilator Lv.',
      hathDragTitle: 'Drag to move (position auto-saved)',
      buyHath: 'Buy Hath',
      buyPerks: 'Buy Perks',
    },
    eq: {
      equipCode: 'Equip Code',
      equipOverview: 'Overview',
      mageStats: 'Mage Stats',
      mageScore: '{type} Magic Score',
      profFactor: 'Proficiency Factor',
      mitReduction: 'Mitigation Reduction',
      spellCR: 'Counter-resist for {type} Spells',
      deprCR: 'Counter-resist for Deprecating Spells',
      cureBonus: 'Cure Bonus',
      charms: 'Charms',
    },
    ab: {
      abilityCalc: 'Ability Calc',
      colLevel: 'Level',
      colPoints: 'Points',
      colGap: 'Gap',
      colUnlocks: 'Abilities',
      categoryLabel: {},
      presetLabel: {},
    },
    tr: {
      planTraining: 'Plan Training...',
      set: 'Set',
      resetTraining: 'Reset',
      cancelConfirm: 'Are you sure you want to cancel the current training?',
      spentCredits: 'Credits Spent',
      total: 'Total {total}',
    },
    se: {
      saveCurrent: 'Save Current Settings',
      enterName: 'Enter the name of the settings',
    },
    ss: {
      filterOn: 'Filter: ON',
      filterOff: 'Filter: OFF',
      offerResults: 'Results',
      statsData: 'Statistics',
      resetData: 'Reset Data',
      editRules: 'Edit Rules',
      inventoryCapacity: 'Inventory Capacity',
      inventoryCapacityStatus: 'Inventory Capacity: {total} / {capacity}',
      soldGain: ', Sold: {count}',
      salvagedGain: ', Salvaged: {count}',
      inventoryFull: 'Your equipment inventory is full!',
      offer: 'Offer',
      all: 'All',
      selectEquipClass: 'Select the major class of the equipment.',
      resetConfirm: 'Shrine statistics in browser storage will be cleared.\nContinue?',
      trophiesValue: 'You have {value} credits worth of trophies in the inventory.',
      trophyTier: 'Trophy Tier {tier}',
      labelMap: {},
    },
    mk: {
      syncBid: 'Sync Bid',
      syncAsk: 'Sync Ask',
      editPrice: 'Edit Prices',
      hvutPrice: 'HVUT Price',
    },
    ml: {
      sort: {
        index: '#', name: 'Name', class: 'Class', pl: 'PL',
        wins: 'Wins', kills: 'Kills', gains: '+', gifts: 'Gifts',
        morale: 'Morale', hunger: 'Hunger',
      },
      side: {
        summary: 'Gift Summary', log: 'Monster Log', reset: 'Reset Data',
        price: 'Market Prices', updateWins: 'Update Wins/Kills',
        upgrade: 'Monster Upgrader', plc: 'PL Calculator',
      },
      lastUpdatedPrefix: 'Last Updated: ',
      summaryLine: '{mobs} monster(s) brought {gifts} gift(s), worth {income} Credits',
      logDays: 'In {days} days / Since {date}',
      logTotal: '- Total: {count} gifts, worth {income} Credits',
      logDaily: '- Daily Avg: {count} gifts, worth {income} Credits',
      resetConfirm: 'Monster Lab data in this browser will be deleted.\nAre you sure?',
      paShort: ['str', 'dex', 'agi', 'end', 'int', 'wis'],
      erShort: ['fir', 'cld', 'elc', 'wnd', 'hly', 'drk'],
      up: {
        resetDesc: 'Reset',
        paAllDesc: 'Left-click +1 / Right-click -1 to all PA',
        paEqualDesc: 'Equalize all PA to the highest value',
        erAllDesc: 'Left-click +1 / Right-click -1 to all ER',
        erEqualDesc: 'Equalize all ER to the highest value',
        ctAllDesc: 'Left-click +1 / Right-click -1 to all Chaos Upgrades',
        save: 'Save', load: 'Load', update: 'Update', run: 'Run', close: 'Close',
        updating: 'Updating...',
        updatingProgress: 'Updating... ({done}/{total})',
        tokensTitle: 'Chaos Token',
        tokensUnlock: '(Slots)',
        tokensUpgrade: '(Upgrades)',
        tokensUsed: 'Total Used',
        tokensRequire: 'Required',
        tokensStock: 'Stock',
        notEnough: 'Not enough Crystals or Chaos Tokens.',
        confirmUpgrade: 'Are you sure you want to upgrade the selected monsters?',
      },
      plc: {
        monsters: 'Monsters',
        pa: 'Primary Attributes',
        er: 'Elemental Mitigations',
        crystal: 'Crystal',
        diff: 'Difference',
        addMonster: 'Add Monster',
      },
    },
    mm: {
      removeAttached: 'Remove attached items.',
      sendMail: 'Send',
      recipient: 'To: ',
      editList: 'Edit List',
      subject: 'Subject:',
      discount: 'Discount:',
      discountHint: 'Deduct this amount from CoD',
      usePersistentCredits: 'CoD in Persistent',
      addByText: 'Parse Text',
      formatExample: 'Format',
      calcAmount: 'Calculate',
      addAttach: 'Attach',
      resetMail: 'Reset',
      legacyUI: 'Legacy UI',
      processing: 'Processing other requests...',
      confirmProtected: 'Are you sure you want to attach protected equipment?',
      insufficientItems: 'Insufficient number of items',
      noRecipient: 'No recipient',
      allItems: 'All Items',
      clearText: 'Clear',
      count: 'Count',
      addAll: 'Add All',
      zeroCount: 'Zero',
      unitPrice: 'Price',
      totalAmount: 'Total',
      send: 'Send',
      addItem: 'Items',
      equipSearchPlaceholder: 'Equipment name or EID',
      price: 'Price',
      addEquip: 'Equipment',
      addCreditsHath: 'Credits / Hath',
      multiMail: 'Send Multiple Mails',
      noRecipientLine: 'No recipient: ',
      invalidAttachLine: 'Invalid attachment: ',
      insufficientCredits: 'Insufficient Credits',
      insufficientHath: 'Insufficient Hath',
      fileSaved: '<p>File saved.</p><p style="font-weight: bold;">{file}</p>',
      readFail: 'Failed to read the file',
      parseFail: 'Failed to parse the file\nSelect a valid MoogleMail Database json file',
      clearCacheConfirm: 'Cached mail records for the selected season will be deleted.\nAre you sure?',
      resetDb: 'Reset Database',
      exportJson: 'Export to JSON',
      importJson: 'Import from JSON',
      manageData: 'Manage DB',
      searchMail: 'Search',
      go: 'Go',
      prevPage: 'Prev',
      nextPage: 'Next',
      pageLoading: 'Page {page}: Loading...',
      filterType: { inbox: 'Inbox', read: 'From', sent: 'To' },
      pageNum: 'Page {page}',
      attachment: 'Attachment',
      cod: 'CoD',
      sentTime: 'Sent',
      readTime: 'Read',
      noNewMail: 'No New Mail',
      takeConfirm: 'Taking attachments will deduct {cod} Credits.\nAre you sure?',
      returnConfirm: 'This will return the mail to the sender.\nAre you sure?',
      recallConfirm: 'This will recall the mail.\nAre you sure?',
      reply: 'Reply',
      takeAll: 'Take All',
      returnMail: 'Return',
      recallMail: 'Recall',
      returnedBy: 'Returned by {user}',
      codPaid: 'Paid: {cod}',
      codDue: 'CoD: {cod}',
      noCod: 'No CoD',
      searching: 'Searching...',
      searchTitle: 'Search',
      searchResults: '{count} mail(s)',
      searchAll: 'all',
      searchUser: 'User',
      searchSubject: 'Subject',
      searchText: 'Text',
      searchAttach: 'Attachment',
      searchCod: 'CoD (min-max)',
      searchBtn: 'Search',
      closeList: 'Close List',
    },
    lt: {
      showInBottom: 'Show current lottery in bottom bar',
      confirmGolden: 'Are you sure you want to use a Golden Lottery Ticket?',
    },
    battlePage: {
      details: 'Details',
      collapse: 'Collapse',
    },
    armory: {
      allTab: 'All',
      protectedEquip: 'Protected Equipment',
      loadingFilter: 'Loading... [{filter}]',
      noEquipSelected: 'No equipment selected.',
      filterOn: 'Filter: ON',
      filterOff: 'Filter: OFF',
      side: {
        select_all: 'Select All',
        select_tradeables: 'Tradeables',
        select_pinned: 'Pinned',
        code_popup: 'Equip Code',
        code_edit: 'Edit Format',
        code_save: 'Save',
        code_revert: 'Revert',
        submit_purchase: 'Purchase',
        select_purchase_salvage: 'Select:',
        submit_purchase_salvage: 'Buy & Salvage',
        select_sell: 'Select:',
        submit_sell: 'Sell',
        select_salvage: 'Select:',
        submit_salvage: 'Salvage',
        filter_bazaar: 'Bazaar Rules',
        filter_protect: 'Protect Rules',
        price_edit: 'Item Prices',
      },
      categoryShorthand: {
        'One-handed Weapon': '1H', 'Two-handed Weapon': '2H', 'Staff': 'Staff', 'Shield': 'Shield', 'Cloth Armor': 'Cloth', 'Light Armor': 'Light', 'Heavy Armor': 'Heavy',
      },
    },
    mo: {
      totalCost: 'Total Cost: {cost}',
    },
  },
};

const $i18n = {
  lang: settings.language || 'zh-TW',
  setLang: function (lang) {
    if (lang === 'zh-CN') { lang = 'zh-TW'; }
    $i18n.lang = I18N[lang] ? lang : 'zh-TW';
  },
  get: function (path, lang = $i18n.lang) {
    const keys = path.split('.');
    let cur = I18N[lang];
    for (const k of keys) {
      if (cur == null || typeof cur !== 'object') { return undefined; }
      cur = cur[k];
    }
    return cur;
  },
  t: function (path, params) {
    let val = $i18n.get(path, $i18n.lang);
    if (val === undefined && $i18n.lang !== 'en') {
      val = $i18n.get(path, 'en');
    }
    if (val === undefined) {
      return path;
    }
    if (params && typeof val === 'string') {
      return val.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? params[k] : `{${k}}`));
    }
    return val;
  },
  map: function (mapPath, key, fallback) {
    const dict = $i18n.get(mapPath, $i18n.lang);
    if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
      return dict[key];
    }
    return fallback !== undefined ? fallback : key;
  },
};
const $t = $i18n.t;
const $tMap = $i18n.map;

// CONFIGURATION
const $config = {
  version: 4.24,
  ls_savelist: ['ch_style', 'persona', 'prices', 'equipset'],
  data: [
    { tag: 'h1', textKey: 'config.section.general' },
    { key: 'language', type: 'string', input: 'select', optionsKey: 'config.opt.language', labelKey: 'config.label.language' },
    { key: 'reNotification', type: 'boolean', labelKey: 'config.label.reNotification' },
    { key: 'reBattle', type: 'boolean', labelKey: 'config.label.reBattle' },
    { key: 'reGallery', type: 'boolean', labelKey: 'config.label.reGallery' },
    { key: 'reGalleryAlt', type: 'boolean', labelKey: 'config.label.reGalleryAlt' },
    { key: 'reBeep', type: 'array', input: 'text', value_type: 'number', value_sep: ',', textKey: 'config.text.reBeep', style: 'width: 150px;', oncreate: (o) => { $input(['button', $t('config.btn.testBeep')], [o.node.input, 'afterend'], null, () => { const validation = $config.validate(o); if (!validation.error) { play_beep(...validation.value); } }); } },

    { tag: 'h1', textKey: 'config.section.topMenu' },
    { key: 'topMenuIntegration', type: 'boolean', labelKey: 'config.label.topMenuIntegration' },
    { key: 'topMenuLinks', type: 'array', input: 'textarea', textKey: 'config.text.topMenuLinks' },
    { key: 'confirmStaminaRestorative', type: 'boolean', labelKey: 'config.label.confirmStaminaRestorative', server: 'persistent' },
    { key: 'disableStaminaRestorative', type: 'number', labelKey: 'config.label.disableStaminaRestorative', server: 'persistent' },
    { key: 'warnLowStamina', type: 'number', labelKey: 'config.label.warnLowStamina' },

    { tag: 'h1', textKey: 'config.section.bottomMenu' },
    { key: 'showCredits', type: 'number', input: 'select', optionsKey: 'config.opt.showCredits', labelKey: 'config.label.showCredits' },
    { key: 'showEquipCapacity', type: 'number', input: 'select', optionsKey: 'config.opt.showEquipCapacity', labelKey: 'config.label.showEquipCapacity' },
    { key: 'warnEquipCapacity', type: 'number', labelKey: 'config.label.warnEquipCapacity' },
    { key: 'trainingNotification', type: 'boolean', labelKey: 'config.label.trainingNotification' },
    { key: 'lotteryNotification', type: 'boolean', labelKey: 'config.label.lotteryNotification' },
    { key: 'lotteryFilters', type: 'array', input: 'textarea', textKey: 'config.text.lotteryFilters', desc: 'equipFilters', validator: 'equipFilters' },

    { tag: 'h1', textKey: 'config.section.equip' },
    { key: 'equipmentIntegration', type: 'boolean', labelKey: 'config.label.equipmentIntegration' },
    { key: 'equipSort', type: 'boolean', labelKey: 'config.label.equipSort' },
    { key: 'equipColor', type: 'boolean', labelKey: 'config.label.equipColor' },
    { key: 'equipShowLevel', type: 'boolean', labelKey: 'config.label.equipShowLevel' },
    { key: 'equipShowPAB', type: 'boolean', labelKey: 'config.label.equipShowPAB' },
    { key: 'equipShowCharms', type: 'boolean', labelKey: 'config.label.equipShowCharms' },
    { key: 'equipHideDropInfo', type: 'boolean', labelKey: 'config.label.equipHideDropInfo' },
    { key: 'equipHoverFunctions', type: 'boolean', labelKey: 'config.label.equipHoverFunctions' },
    { key: 'equipTouchFunctions', type: 'boolean', labelKey: 'config.label.equipTouchFunctions' },
    { key: 'equipCode', type: 'object', input: 'textarea', textKey: 'config.text.equipCode', style: 'height: 80px; white-space: normal;' },
    { key: 'equipNameCode', type: 'array', input: 'textarea', textKey: 'config.text.equipNameCode' },

    { tag: 'h1', textKey: 'config.section.equipShop' },
    { key: 'equipmentShopConfirm', type: 'number', input: 'select', optionsKey: 'config.opt.equipmentShopConfirm', labelKey: 'config.label.equipmentShopConfirm' },
    { key: 'equipmentShopAutoProtect', type: 'boolean', labelKey: 'config.label.equipmentShopAutoProtect' },
    { key: 'equipmentShopPriceDeductFee', type: 'boolean', labelKey: 'config.label.equipmentShopPriceDeductFee' },
    { key: 'equipmentShopProtectFilters', type: 'array', input: 'textarea', textKey: 'config.text.equipmentShopProtectFilters', desc: 'equipFilters', validator: 'equipFilters' },
    { key: 'equipmentShopBazaarFilters', type: 'array', input: 'textarea', textKey: 'config.text.equipmentShopBazaarFilters', desc: 'equipFilters', validator: 'equipFilters' },

    { tag: 'h1', textKey: 'config.section.monsterLab' },
    { key: 'monsterLab', type: 'boolean', labelKey: 'config.label.monsterLab', server: 'persistent' },
    { key: 'monsterLabDefaultSort', type: 'string', input: 'select', optionsKey: 'config.opt.monsterLabDefaultSort', labelKey: 'config.label.monsterLabDefaultSort', server: 'persistent' },
    { key: 'monsterLabCloseDefaultPopup', type: 'boolean', labelKey: 'config.label.monsterLabCloseDefaultPopup', server: 'persistent' },

    { tag: 'h1', textKey: 'config.section.shrine' },
    { key: 'shrineHideItems', type: 'array', input: 'textarea', textKey: 'config.text.shrineHideItems' },
    { key: 'shrineFilters', type: 'array', input: 'textarea', textKey: 'config.text.shrineFilters', desc: 'equipFilters', validator: 'equipFilters' },

    { tag: 'h1', textKey: 'config.section.moogleMail' },
    { key: 'moogleMail', type: 'boolean', labelKey: 'config.label.moogleMail' },

    { tag: 'h1', textKey: 'config.section.battle' },
    { key: 'equipPanelPosition', type: 'string', input: 'select', optionsKey: 'config.opt.equipPanelPosition', labelKey: 'config.label.equipPanelPosition' },
    { key: 'equipPanelRepairThreshold', type: 'number', labelKey: 'config.label.equipPanelRepairThreshold' },
    { key: 'equipPanelItemInventory', type: 'object', input: 'textarea', value_type: 'number', textKey: 'config.text.equipPanelItemInventory' },
  ],
  validator: {
    topMenuLinks: function (value) {
      const errors = value.filter((v) => {
        if (_top.menu.hasOwnProperty(v)) { return false; }
        v = v.split('|');
        if (v.length < 3) { return true; }
        if (v.some((e) => e.trim() === '')) { return true; }
      });
      const error = errors.join('\n');
      const result = { value, error };
      return result;
    },
    equipNameCode: function (value) {
      const result = $equip.namecode_parse(value);
      return result;
    },
    equipFilters: function (value) {
      const result = $equip.filter.validate(value);
      return result;
    },
  },
  init: function () {
    $config.ns = _server.persistent ? 'hvut' : 'hvuti';
    $config.prefix = $config.ns + '_';
    $config.default = settings;
    $config.settings = $config.get('settings', {});
    if ($config.settings.version !== $config.version) {
      $config.migration();
    }
    if (!$config.settings.language || $config.settings.language === 'zh-CN') {
      $config.settings.language = $config.default.language;
    }
    $i18n.setLang($config.settings.language);
  },
  migration: function () {
    if (!$config.settings.version) {
      $config.reset();
      const in_equipdata = $config.ls_get('in_equipdata');
      const in_json = $config.ls_get('in_json');
      if (in_equipdata || in_json) {
        const equipdata = { version: 1 };
        Object.assign(equipdata, in_equipdata, in_json);
        $config.set('equipdata', equipdata);
      }
      const in_equipcode = $config.ls_get('in_equipcode');
      if (in_equipcode) {
        $config.settings.equipCode = in_equipcode.replace(/(\{\$\w+):/g, '$1?').replace(/\$bbcode/g, '$namecode');
      }
      const in_namecode = $config.ls_get('in_namecode');
      if (in_namecode) {
        $config.settings.equipNameCode = in_namecode;
      }

      const prices = $config.ls_get('prices');
      if (prices) {
        Object.entries(prices).forEach(([key, value]) => {
          if (typeof value === 'object') {
            Object.assign(prices, value);
            delete prices[key];
          }
        });
        setTimeout(() => { // $price is not defined yet
          $price.json = null;
          $price.init();
          $price.reset();
          $price.set(prices);
        }, 1000);
      }

      const es_protect = $config.ls_get('es_protect');
      if (es_protect) {
        $config.settings.equipmentShopProtectFilters = es_protect;
      }
      const es_bazaar = $config.ls_get('es_bazaar');
      if (es_bazaar) {
        $config.settings.equipmentShopBazaarFilters = es_bazaar;
      }

      const ml_log = $config.ls_get('ml_log');
      if (ml_log && !ml_log[0]) {
        ml_log[0] = { version: 1 };
        ml_log.forEach((log, i) => {
          if (!log || i === 0) {
            return;
          }
          log.pa = log.pa.map((e) => [e.value, e.to]);
          log.er = log.er.map((e) => [e.value, e.to]);
          log.ct = log.ct.map((e) => [e.value, e.to, e.max]);
          log.gifts = log.gift;
          log.gifts.push(...log.gifts.splice(28, 6, ...log.gifts.splice(40, 5)));
          delete log.gift;
          delete log.selected;
        });
        $config.set('ml_log', ml_log);
        $config.ls_del('ml_log');
      }

      const ls_list = ['equipset', 'ch_style', 'se_settings', 'ss_log', 'ml_log'];
      ls_list.forEach((key) => {
        const value = $config.ls_get(key);
        if (value) {
          $config.set(key, value);
        }
      });

      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key.startsWith($config.prefix)) {
          localStorage.removeItem(key);
        }
      }
    }

    if ($config.settings.version < 4.2) {
      delete $config.settings.equipmentShopAutoProtect;
    }
    if ($config.settings.version < 4.22) {
      const prices = $config.get('prices');
      if (prices) {
        prices['Peerless Weapon Core'] = 500000;
        prices['Peerless Staff Core'] = 500000;
        prices['Peerless Armor Core'] = 500000;
        $config.set('prices', prices);
      }
    }

    const ml_log = $config.get('ml_log');
    if (ml_log?.[0]?.version === 1) {
      ml_log[0].version = 4.22;
      ml_log.forEach((log, i) => {
        if (!log || i === 0) {
          return;
        }
        log.gifts.splice(42, 6);
        log.gifts.push(0);
      });
      $config.set('ml_log', ml_log);
    }

    const ss_log = $config.get('ss_log', {});
    Object.values(ss_log).forEach((list) => {
      delete list['1x'];
    });
    $config.set('ss_log', ss_log);

    const equipcode = $config.settings.equipCode;
    if (typeof equipcode === 'string') {
      $config.settings.equipCode = structuredClone($config.default.equipCode);
      $config.settings.equipCode.EQUIP = equipcode;
    }

    Object.keys($config.settings).forEach((key) => {
      if (!(key in $config.default)) {
        delete $config.settings[key];
      }
    });
    Object.entries($config.default).forEach(([key, value]) => {
      if (!(key in $config.settings)) {
        $config.settings[key] = structuredClone(value);
      }
    });

    $config.save();
  },
  reset: function () {
    $config.settings = structuredClone($config.default);
  },
  get: function (key, dvalue, prefix = $config.prefix) {
    const value = GM_getValue(prefix + key, dvalue);
    return value;
  },
  set: function (key, value, prefix = $config.prefix) {
    GM_setValue(prefix + key, value);
    if ($config.ls_savelist.includes(key)) {
      $config.ls_set(key, value, prefix);
    }
  },
  del: function (key, prefix = $config.prefix) {
    GM_deleteValue(prefix + key);
  },
  ls_get: function (key, dvalue, prefix = $config.prefix) {
    const value = localStorage.getItem(prefix + key);
    return (value === null) ? dvalue : JSON.parse(value);
  },
  ls_set: function (key, value, prefix = $config.prefix) {
    localStorage.setItem(prefix + key, JSON.stringify(value));
  },
  ls_del: function (key, prefix = $config.prefix) {
    localStorage.removeItem(prefix + key);
  },
  create: function () {
    GM_addStyle(/*css*/`
      .hvut-cfg-div { position: absolute; top: 0; left: 0; width: 60%; height: 100%; padding: 0 20%; overflow: auto; font-size: 10pt; text-align: left; background-color: var(--color-bg-default); z-index: 10; }
      .hvut-cfg-div header { margin-bottom: 20px; padding: 10px; font-size: 15pt; font-weight: bold; border-bottom: 2px solid var(--color-border-default); }
      .hvut-cfg-div h1 { margin: 20px 0 10px; padding: 10px; font-size: 11pt; font-weight: bold; background-color: var(--color-bg-alpha); }
      .hvut-cfg-div h2 { margin: 0; font-size: 10pt; font-weight: bold; }
      .hvut-cfg-div h3 { margin: 0; font-size: 10pt; font-weight: bold; text-decoration: underline; }
      .hvut-cfg-div div { margin-left: 10px; padding: 10px; line-height: 24px; }
      .hvut-cfg-div div:hover { background-color: var(--color-bg-alpha); }
      .hvut-cfg-div p { margin: 0; }
      .hvut-cfg-disabled { color: var(--color-font-invalid); }
      .hvut-cfg-error { box-shadow: 0 0 0 2px var(--color-font-warn) inset; }
      .hvut-cfg-error p:last-child { padding: 10px; background-color: var(--color-bg-alpha); color: var(--color-font-warn); }
      .hvut-cfg-div footer { position: sticky; bottom: 0; margin-top: 20px; padding: 10px; border-top: 2px solid var(--color-border-default); text-align: center; background-color: inherit; }
      .hvut-cfg-div input[type='text'] { width: 95%; }
      .hvut-cfg-div input[type='number'] { width: 50px; text-align: right; }
      .hvut-cfg-div textarea { width: 95%; min-height: 200px; white-space: nowrap; }
    `);

    $config.node = {};
    $config.node.div = $element('div', null, ['.hvut-cfg-div'], { change: $config.validate_panel });
    //$config.node.ul = $element('ul', $config.node.div);
    $element('header', $config.node.div, [`/${$icons.svg('settings', 'hvut-ico-lg')} ${$t('config.header')}`]);

    $config.data.forEach((o) => {
      if (o.tag) {
        $element(o.tag, $config.node.div, o.textKey ? $t(o.textKey) : o.text);
        //$element('li', $config.node.ul, o.text, () => { scrollIntoView(h); });
        return;
      }
      o.node = {};
      o.node.div = $element('div', $config.node.div);
      $element('h2', o.node.div, o.key);

      const label = o.labelKey ? $t(o.labelKey) : o.label;
      const options = o.optionsKey ? $t(o.optionsKey) : o.options;

      if (o.input === 'textarea') {
        //o.node.input = $element('textarea', o.node.div, { spellcheck: false });
      } else if (o.input === 'select') {
        o.node.input = $input(['select', options], o.node.div);
        if (label) {
          $element('span', o.node.div, label);
        }
      } else if (o.type === 'boolean') {
        o.node.input = $input(['checkbox', null, label], o.node.div);
      } else if (o.type === 'number') {
        o.node.input = $input(['number'], o.node.div);
        if (label) {
          $element('span', o.node.div, label);
        }
      } else {
        o.node.input = $input(['text'], o.node.div);
      }

      let text = o.textKey ? $t(o.textKey) : ($i18n.get(`config.text.${o.key}`) || o.text);
      if (text) {
        text = text.trim().replace(/^ +/gm, '').replace(/\n/g, '<br>');
        o.node.text = $element('p', o.node.div, ['/' + text]);
      }
      if (o.input === 'textarea') {
        $input(['button', $t('config.btn.resetDefault')], o.node.div, null, () => { $config.set_input(o); });
      }
      let desc = $i18n.get(`config.desc.${o.desc || o.key}`);
      if (desc) {
        desc = desc.trim().replace(/^ +/gm, '').split('\n');
        const button = desc[0];
        desc = desc.slice(1).join('<br>');
        $input(['button', button], o.node.div, null, () => { o.node.desc.classList.toggle('hvut-none'); });
        //$element('br', o.node.div);
        o.node.desc = $element('p', o.node.div, ['/' + desc, '.hvut-none']);
      }

      if (o.input === 'textarea') { // append here
        o.node.input = $element('textarea', o.node.div, { spellcheck: false });
      }
      o.node.input.dataset.key = o.key;
      if (o.style) {
        o.node.input.style.cssText = o.style;
      }
      if (o.server && o.server !== _server.name) {
        o.node.div.classList.add('hvut-cfg-disabled');
        o.node.input.disabled = true;
      }
      if (o.oncreate) {
        o.oncreate(o);
      }
    });

    const bottom = $element('footer', $config.node.div);
    $input(['button', $t('config.btn.save')], bottom, null, () => { $config.save(true); });
    $input(['button', $t('config.btn.close')], bottom, null, () => { $config.close(); });
    $input(['button', $t('config.btn.revert')], bottom, null, () => { $config.load($config.settings); });
    $input(['button', $t('config.btn.resetDefault')], bottom, null, () => { $config.load($config.default); });
  },
  open: function (key) {
    if (!$config.node) {
      $config.create();
    }
    $id('csp').appendChild($config.node.div);
    $config.load();
    if (key) {
      const o = $config.data.find((o) => o.key === key);
      scrollIntoView(o.node.div);
    }
  },
  close: function () {
    $config.node.div.remove();
  },
  set_panel: function (obj = $config.settings) {
    $config.data.forEach((o) => {
      if (!o.key) {
        return;
      }
      const value = obj[o.key];
      $config.set_input(o, value);
    });
  },
  set_input: function (o, value) {
    const input = o.node.input;
    if (input.disabled) {
      return;
    }
    if (value === undefined) {
      //return;
      value = $config.default[o.key];
    }
    if (o.type === 'boolean') {
      input.checked = value;
    } else if (o.type === 'number') {
      input.value = value;
    } else if (o.type === 'string') {
      input.value = value;
    } else if (o.type === 'array') {
      input.value = $config.array2text(value, o.value_sep);
    } else if (o.type === 'object') {
      input.value = $config.obj2text(value, o.value_sep);
    }
    $config.validate(o);
  },
  get_panel: function () {
    const obj = {};
    const errors = [];
    $config.data.forEach((o) => {
      if (!o.key) {
        return;
      }
      if (o.server && o.server !== _server.name) {
        return;
      }
      const validation = $config.validate(o);
      if (validation.error) {
        errors.push(o);
        return;
      }
      obj[o.key] = validation.value;
    });
    if (errors.length) {
      scrollIntoView(errors[0].node.div);
      return false;
    }
    return obj;
  },
  validate_panel: function (e) {
    const key = e.target.dataset.key;
    const o = $config.data.find((o) => o.key === key);
    const validation = $config.validate(o);
    return validation;
  },
  validate: function (o) {
    let value;
    let error;
    if (o.type === 'boolean') {
      value = o.node.input.checked;
    } else if (o.type === 'number') {
      value = Number(o.node.input.value);
    } else if (o.type === 'string') {
      value = o.node.input.value;
    } else if (o.type === 'array') {
      ({ value, error } = $config.text2array(o.node.input.value, o.value_sep, o.value_type));
    } else if (o.type === 'object') {
      ({ value, error } = $config.text2obj(o.node.input.value, o.value_sep, o.value_type));
    }
    const validator = $config.validator[o.validator || o.key];
    if (validator) {
      const _error = error;
      ({ value, error } = validator(value));
      if (!error) {
        error = _error;
      }
    }
    if (error) {
      if (!o.node.error) {
        o.node.error = $element('p', o.node.div);
      }
      const html = error.replace(/\n/g, '<br>');
      o.node.error.innerHTML = `<h3>${$t('common.validationError')}</h3>` + html;
      o.node.div.appendChild(o.node.error);
      o.node.div.classList.add('hvut-cfg-error');
    } else {
      o.node.error?.remove();
      o.node.div.classList.remove('hvut-cfg-error');
    }
    const result = { value, error };
    return result;
  },
  load: function (obj = $config.settings) {
    $config.set_panel(obj);
    $config.get_panel();
  },
  save: function (panel) {
    if (panel) {
      const obj = $config.get_panel();
      if (!obj) { // error
        return;
      }
      $config.settings = obj;
    }
    $config.settings.version = $config.version;
    $config.set('settings', $config.settings);
    if (panel) {
      location.href = location.href;
    }
  },
  text2obj: function (text, sep = ['\n', ':'], type) {
    const obj = {};
    const errors = [];
    text.split(sep[0]).filter((t) => t.trim()).forEach((t) => {
      const split = split2(t, sep[1]);
      const key = split[0];
      let value = split[1];
      if (!key || !value) {
        errors.push(t);
        return true;
      }
      if (type === 'number') {
        value = Number(value);
        if (isNaN(value)) {
          errors.push(t);
          return true;
        }
      }
      obj[key] = value;
    });
    const error = errors.join('\n');
    const result = { value: obj, error };
    return result;
  },
  obj2text: function (obj, sep = ['\n', ':']) {
    const text = Object.entries(obj).map(([key, value]) => `${key} ${sep[1]} ${value}`).join(sep[0]);
    return text;
  },
  text2array: function (text, sep = '\n', type) {
    const errors = [];
    const array = text.split(sep).filter((t) => t.trim()).map((t) => {
      let value = t.trim();
      if (type === 'number') {
        value = Number(value);
        if (isNaN(value)) {
          errors.push(t);
          return true;
        }
      }
      return value;
    });
    const error = errors.join('\n');
    const result = { value: array, error };
    return result;
  },
  array2text: function (array, sep = '\n') {
    if (!sep.includes('\n')) {
      sep += ' ';
    }
    const text = array.join(sep);
    return text;
  },
};

$config.init();
//$config.settings = settings;

// AJAX
const $ajax = {
  interval: 300, // DO NOT DECREASE THIS NUMBER, OR IT MAY TRIGGER THE SERVER'S LIMITER AND YOU WILL GET BANNED
  max: 4,
  tid: null,
  conn: 0,
  index: 0,
  queue: [],

  fetch: function (url, data, method, context = {}, headers = {}) {
    return new Promise((resolve, reject) => {
      $ajax.add(method, url, data, resolve, reject, context, headers);
    });
  },
  repeat: function (count, func, ...args) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(func(...args));
    }
    return list;
  },
  add: function (method, url, data, onload, onerror, context = {}, headers = {}) {
    console.log('ajax call', url);
    if (!data) {
      method = 'GET';
    } else if (!method) {
      method = 'POST';
    }
    if (method === 'POST') {
      if (!headers['Content-Type']) {
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
      }
      if (data instanceof URLSearchParams === true) {
      }
      else if (data && typeof data === 'object') {
        data = Object.entries(data).map(([key, value]) => encodeURIComponent(key) + '=' + encodeURIComponent(value)).join('&');
      }
    } else if (method === 'FORM') {
      method = 'POST';
      //headers['Content-Type'] = 'multipart/form-data';
      if (data instanceof FormData === false) {
        data = new FormData(data);
      }
    } else if (method === 'JSON') {
      method = 'POST';
      if (!headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
      }
      if (data && typeof data === 'object') {
        data = JSON.stringify(data);
      }
    }
    context.onload = onload;
    context.onerror = onerror;
    $ajax.queue.push({ method, url, data, headers, context, onload: $ajax.onload, onerror: $ajax.onerror });
    $ajax.next();
  },
  next: function () {
    if ($ajax.halted) {
      return;
    }
    if (!$ajax.queue[$ajax.index]) {
      if ($ajax.conn === 0 && $ajax.queue.length > 0) {
        $ajax.queue.length = 0;
        $ajax.index = 0;
      }
      return;
    }
    if ($ajax.tid) {
      if (!$ajax.conn) {
        clearTimeout($ajax.tid);
        $ajax.timer();
        $ajax.send();
      }
    } else if ($ajax.conn < $ajax.max) {
      $ajax.timer();
      $ajax.send();
    }
  },
  timer: function () {
    $ajax.tid = setTimeout(() => {
      $ajax.tid = null;
      $ajax.next();
    }, $ajax.interval);
  },
  send: function () {
    const req = $ajax.queue[$ajax.index];
    $ajax.queue[$ajax.index] = null;
    $ajax.index++;
    $ajax.conn++;
    GM_xmlhttpRequest(req);
  },
  onload: function (r) {
    $ajax.conn--;
    const text = r.responseText;
    if (r.status !== 200) {
      $ajax.error = `${r.status} ${r.statusText}: ${r.finalUrl}`;
      r.context.onerror?.($ajax.error);
      $ajax.next();
    } else if (text === 'state lock limiter in effect') {
      if (!$ajax.halted) {
        popup(`<p style="color: #e00; font-weight: bold;">${text}</p><p>${$t('ajax.stateLockDesc')}</p>`);
      }
      $ajax.error = text;
      $ajax.halted = true;
      r.context.onerror?.(text);
    } else {
      r.context.onload?.(text);
      $ajax.next();
    }
  },
  onerror: function (r) {
    $ajax.conn--;
    $ajax.error = `${r.status} ${r.statusText}: ${r.finalUrl}`;
    r.context.onerror?.($ajax.error);
    $ajax.next();
  },
};

window.addEventListener('unhandledrejection', (e) => { console.log($ajax.error || e); });

// RANDOM ENCOUNTER
const $re = {
  init: function () {
    if ($re.inited) {
      return;
    }
    $re.inited = true;
    $re.type = (!location.hostname.includes('hentaiverse.org') || _server.isekai) ? 'eh' : $id('navbar') ? 'hv' : $id('battle_top') ? 'ba' : false;
    $re.get();
  },
  clock: function (button) {
    $re.init();
    $re.button = button;
    $re.button.addEventListener('click', (e) => { $re.run(e.ctrlKey || e.shiftKey); });
    const date = new Date($re.json.date);
    const now = new Date();
    if (date.getUTCDate() !== now.getUTCDate() || date.getUTCMonth() !== now.getUTCMonth() || date.getUTCFullYear() !== now.getUTCFullYear()) {
      $re.reset();
      $re.load();
    }
    $re.start();
  },
  hv: function () {
    $re.init();
    $re.check();
    const button = $element('div', _top.node.div, ['!width: 80px; cursor: pointer;']);
    $re.clock(button);
  },
  ba: function () {
    if (!$config.settings.reBattle) {
      return;
    }
    $re.init();
    if ($id('textlog').tBodies[0].lastElementChild.textContent === 'Initializing random encounter ...') {
      $re.check();
    }
    const button = $element('div', $id('csp'), ['RE', '!position: absolute; top: 10px; left: 600px; cursor: pointer; font-size: 10pt; font-weight: bold;']);
    $re.clock(button);

    // support monsterbation that clears all timer id when a round starts
    if ($config.settings.reBattleAjaxRound === 'DOMContentLoaded') {
      document.addEventListener('DOMContentLoaded', (e) => {
        if (!e.isTrusted) { // fired by script
          if (!button.parentNode.parentNode && $id('csp')) {
            $id('csp').appendChild(button);
          }
          $re.start();
        }
      });
    } else if ($config.settings.reBattleAjaxRound === 'MutationObserver') {
      const target = document.body;
      const options = { childList: true };
      const callback = function () {
        if (!button.parentNode.parentNode && $id('csp')) {
          $id('csp').appendChild(button);
        }
        $re.start();
      };
      const observer = new MutationObserver(callback);
      observer.observe(target, options);
    }
  },
  eh: function () {
    $re.init();
    const link = $qs('#eventpane a');
    const onclick = link?.getAttribute('onclick');
    const key = onclick?.match(/\?s=Battle&ss=ba&encounter=([A-Za-z0-9=]+)/)?.[1];
    if (key) {
      $re.set(key);
      if ($config.settings.reGalleryAlt) {
        link.setAttribute('onclick', onclick.replace('https://hentaiverse.org/', 'http://alt.hentaiverse.org/'));
      }
    }
    if ($config.settings.reGallery && $id('nb')) {
      $id('nb').style.maxWidth = '1080px';
      const button = $element('a', $element('div', $id('nb')), ['!display: inline-block; width: 70px; text-align: left; cursor: pointer;']);
      $re.clock(button);
    }
  },
  get: function () {
    $re.json = $config.get('re', { date: 0, key: '', count: 0, clear: true }, 'hvut_');
  },
  set: function (key) {
    if (key) {
      $re.json.key = key;
      $re.json.date = Date.now();
      $re.json.count++;
      $re.json.clear = false;
    }
    $config.set('re', $re.json, 'hvut_');
  },
  reset: function () {
    $re.json.date = Date.now();
    $re.json.count = 0;
    $re.json.clear = true;
    $re.set();
    $re.start();
  },
  check: function () {
    const key = /\?s=Battle&ss=ba&encounter=([A-Za-z0-9=]+)/.exec(location.search)?.[1];
    if (key) {
      const now = Date.now();
      if ($re.json.key === key) {
        if (!$re.json.clear) {
          $re.json.clear = true;
          $re.set();
        }
      } else if ($re.json.date + 1800000 < now) {
        $re.json.date = now;
        $re.json.key = key;
        $re.json.count++;
        $re.json.clear = true;
        $re.set();
      }
    }
  },
  refresh: function () {
    const remain = $re.json.date + 1800000 - Date.now();
    if (remain > 0) {
      $re.button.textContent = time_format(remain, 2) + ` [${$re.json.count}]`;
      $re.beep = true;
    } else {
      $re.button.textContent = (!$re.json.clear ? $t('re.expired') : $t('re.ready')) + ` [${$re.json.count}]`;
      if ($re.beep) {
        $re.beep = false;
        play_beep(...$config.settings.reBeep);
      }
      $re.stop();
    }
  },
  run: async function (engage) {
    if ($re.type === 'ba') {
      $re.load();
    } else if ($re.type === 'hv') {
      if (!$re.json.clear || engage) {
        $re.engage();
      } else {
        $re.load(true);
      }
    } else if ($re.type === 'eh') {
      $re.stop();
      $re.button.textContent = $t('re.checking');
      const html = await $ajax.fetch('https://hentaiverse.org/');
      if (html.includes('<div id="navbar">')) {
        if (!$re.json.clear || engage) {
          $re.engage();
        } else {
          $re.load(true);
        }
      } else {
        $re.load();
      }
    }
  },
  load: async function (engage) {
    $re.stop();
    $re.get();
    $re.button.textContent = $t('common.loading');
    const html = await $ajax.fetch('https://e-hentai.org/news.php');
    const doc = $doc(html);
    const eventpane = $id('eventpane', doc)?.innerHTML;
    const key = eventpane?.match(/\?s=Battle&amp;ss=ba&amp;encounter=([A-Za-z0-9=]+)/)?.[1];
    if (key) {
      $re.set(key);
      if (engage) {
        $re.engage();
        return;
      }
    } else if (eventpane?.includes('It is the dawn of a new day')) {
      popup(eventpane);
      $re.reset();
    } else {
      popup($t('re.failedKey'));
    }
    $re.start();
  },
  engage: function () {
    if (!$re.json.key) {
      return;
    }
    const href = `?s=Battle&ss=ba&encounter=${$re.json.key}`;
    if ($re.type === 'ba') {
      return;
    } else if ($re.type === 'hv') {
      location.href = href;
    } else if ($re.type === 'eh') {
      window.open(($config.settings.reGalleryAlt ? 'http://alt.hentaiverse.org/' : 'https://hentaiverse.org/') + href, '_blank');
      $re.json.clear = true;
      $re.start();
    }
  },
  start: function () {
    $re.stop();
    if (!$re.json.clear) {
      $re.button.style.color = '#e00';
    } else {
      $re.button.style.color = '';
    }
    $re.tid = setInterval($re.refresh, 1000);
    $re.refresh();
  },
  stop: function () {
    if ($re.tid) {
      clearInterval($re.tid);
      $re.tid = 0;
    }
  },
};

/* NO-NAVBAR */
if (!$id('navbar')) {
  // BATTLE
  if ($id('battle_top')) {
    if ($config.settings.reNotification) {
      $re.ba();
    }
    // location.href = '?s=Battle';

  // RIDDLE MASTER
  } else if ($id('riddleform')) {
    // location.href = '?s=Battle';

  // GALLERY
  } else if (location.hostname === 'e-hentai.org') {
    if ($config.settings.reNotification) {
      $re.eh();
    }
  }

  return;
}

// CHECK FONT SETTINGS
const level_info = $util.parseLevelReadout($id('level_readout')?.textContent);
if (!level_info) {
  if (_query.ss === 'se') {
    alert($t('font.customFontRequired'));
    scrollIntoView($id('settings_cfont').parentNode, $id('settings_outer'));
    const form = $qs('#settings_outer form');
    form.elements.fontlocal.checked = true;
    form.elements.fontlocal.required = true;
    form.elements.fontface.required = true;
    form.elements.fontsize.required = true;
    form.elements.fontface.placeholder = 'Tahoma, Arial';
    form.elements.fontsize.placeholder = '10';
    form.elements.fontoff.placeholder = '0';
  } else {
    location.href = '?s=Character&ss=se';
  }
  return;
}

// PLAYER DATA
const _player = {
  difficulty: level_info.difficulty,
  level: level_info.level,
  stamina: parseInt(/Stamina: (\d+)/.exec($id('stamina_readout').textContent)[1], 10),
  accuracy: $qs('#stamina_readout > div:nth-child(2)').title,
  condition: $qs('#stamina_readout img[title^="Stamina"]').title,
  warn: [],
};

/* START */
const _top = {};
const _bottom = {};

// PAGE MODULE REGISTRY & ROUTER
const $pages = {};
const $router = {
  list: [],
  register: function (name, match, init) {
    const mod = { name, match, init };
    $pages[name] = mod;
    $router.list.push(mod);
    return mod;
  },
  run: function () {
    for (const mod of $router.list) {
      if (mod.match()) {
        mod.init();
        break;
      }
    }
  },
};

// EQUIP PARSER
const $equip = {
  dynjs_equip: _window.dynjs_equip || {},
  dynjs_eqstore: _window.dynjs_eqstore || {},
  fetchDynjs: async function (doc) {
    const src = $qs('script[src*="/dynjs/"]', doc)?.src;
    if (!src) { return; }
    const html = await $ajax.fetch(`${src}?t=${Date.now()}`);
    Object.assign($equip.dynjs_equip, $util.extractInlineJson(html, 'dynjs_equip', {}));
  },

  icon: {
    damaged: '\u{26A0}\u{FE0F}',
    unusable: '\u{274C}',
    equipped: '\u{1F5E1}\u{FE0F}',
    stored: '\u{1F4E6}',
    pinned: '\u{1F4CC}',
    protected: '\u{1F6E1}\u{FE0F}',
    locked: '\u{1F512}',
    highlevel: '\u{1F53A}',
  },

  index: {
    category: { 'One-handed Weapon': 1, 'Two-handed Weapon': 2, 'Staff': 3, 'Shield': 4, 'Cloth Armor': 5, 'Light Armor': 6, 'Heavy Armor': 7 },
    type: {
      'Rapier': 1, 'Club': 2, 'Axe': 3, 'Shortsword': 4, 'Wakizashi': 5, 'Dagger': 6,
      'Estoc': 1, 'Great Mace': 2, 'Mace': 2.1, 'Scythe': 3, 'Longsword': 4, 'Katana': 5, 'Swordchucks': 6, 'Sword Chucks': 6.1,
      'Oak Staff': 1, 'Willow Staff': 2, 'Katalox Staff': 3, 'Redwood Staff': 4, 'Ebony Staff': 5,
      'Force Shield': 1, 'Tower Shield': 2, 'Kite Shield': 3, 'Buckler': 4,
      'Phase': 1, 'Gossamer': 2, 'Ironsilk': 3, 'Silk': 3.1, 'Cotton': 4,
      'Shade': 1, 'Drakehide': 2, 'Dragon Hide': 2.1, 'Kevlar': 3, 'Leather': 4,
      'Power': 1, 'Reactive': 2, 'Shield': 2.1, 'Chain': 3, 'Chainmail': 3.1, 'Plate': 4,
    },
    quality: { 'Ultimate': 1, 'Peerless': 2, 'Legendary': 3, 'Magnificent': 4, 'Exquisite': 5, 'Superior': 6, 'Average': 7, 'Fair': 8, 'Crude': 9 },
    prefix: {
      'Ethereal': 1, 'Fiery': 2, 'Arctic': 3, 'Shocking': 4, 'Tempestuous': 5, 'Hallowed': 6, 'Demonic': 7,
      'Radiant': 1, 'Charged': 2, 'Mystic': 3, 'Frugal': 4,
      'Savage': 1, 'Agile': 2, 'Reinforced': 3, 'Shielding': 4, 'Mithril': 5,
      'Ruby': 11, 'Cobalt': 12, 'Amber': 13, 'Jade': 14, 'Zircon': 15, 'Onyx': 16,
    },
    slot: {
      'Cap': 1, 'Robe': 2, 'Gloves': 3, 'Pants': 4, 'Shoes': 5,
      'Helmet': 1, 'Breastplate': 2, 'Cuirass': 2, 'Armor': 2, 'Gauntlets': 3, 'Greaves': 4, 'Leggings': 4, 'Sabatons': 5, 'Boots': 5,
    },
    suffix: {
      'Slaughter': 1, 'Balance': 2, 'Swiftness': 3, 'the Barrier': 4, 'the Nimble': 5, 'the Battlecaster': 6, 'the Vampire': 7, 'the Illithid': 8, 'the Banshee': 9,
      'the Shadowdancer': 31, 'the Fleet': 32, 'the Arcanist': 33, 'Negation': 34,
      'Destruction': 1, 'Focus': 2,
      'Surtr': 11, 'Niflheim': 12, 'Mjolnir': 13, 'Freyr': 14, 'Heimdall': 15, 'Fenrir': 16,
      'the Elementalist': 21, 'the Heaven-sent': 22, 'the Demon-fiend': 23, 'the Earth-walker': 24, 'the Curse-weaver': 25,
      'Protection': 41, 'Warding': 42, 'Dampening': 43, 'Stoneskin': 44, 'Deflection': 45,
      'the Fire-eater': 51, 'the Frost-born': 52, 'the Thunder-child': 53, 'the Wind-waker': 54, 'the Thrice-blessed': 55, 'the Spirit-ward': 56,
      'the Ox': 61, 'the Raccoon': 62, 'the Cheetah': 63, 'the Turtle': 64, 'the Fox': 65, 'the Owl': 66,
    },
  },

  reg: {
    name: (() => {
      const quality = 'Crude|Fair|Average|Superior|Exquisite|Magnificent|Legendary|Peerless|Ultimate';
      const prefix = 'Ethereal|Fiery|Arctic|Shocking|Tempestuous|Hallowed|Demonic|Ruby|Cobalt|Amber|Jade|Zircon|Onyx|Charged|Frugal|Radiant|Mystic|Agile|Reinforced|Savage|Shielding|Mithril';
      const slot = 'Cap|Robe|Gloves|Pants|Shoes|Helmet|Breastplate|Gauntlets|Leggings|Boots|Cuirass|Armor|Greaves|Sabatons';
      const onehanded = 'Axe|Club|Dagger|Rapier|Shortsword|Wakizashi';
      const twohanded = 'Estoc|Great Mace|Mace|Katana|Longsword|Scythe|Swordchucks|Sword Chucks';
      const staff = 'Ebony Staff|Katalox Staff|Oak Staff|Redwood Staff|Willow Staff';
      const shield = 'Buckler|Force Shield|Kite Shield|Tower Shield';
      const acloth = 'Cotton|Gossamer|Ironsilk|Silk|Phase';
      const alight = 'Drakehide|Dragon Hide|Kevlar|Leather|Shade';
      const aheavy = 'Chain|Chainmail|Plate|Power|Reactive|Shield';
      const pattern = `^(${quality})(?: (?:(${prefix})|((?!Great).+?)))? (?:(${onehanded})|(${twohanded})|(${staff})|(${shield})|(?:(?:(${acloth})|(${alight})|(${aheavy})) (${slot})))(?: of (.+))?$`;
      return new RegExp(pattern, 'i');
    })(),
    info: />([\w -]+(?<! ))(?: |&nbsp;)*(?:Level (?:(\d+)|(Unassigned))|Tier (\d+) \/ (\d+) \/ (\d+)).*(Tradeable|Untradeable|Soulbound).*(?:Condition: (\d+(?:\.\d+)?)%.*Energy: (?:(\d+(?:\.\d+)?)%|(N\/A))|(Salvaged) - Repair Required)/,
    rarity: /Force Shield|Phase|Shade|Power|Reactive/,
    attack: /(?:Void|Crushing|Piercing|Slashing) Damage/,
    spell: /Fire|Cold|Elec|Wind|Holy|Dark/,
    prof: /Elemental|Divine|Forbidden|Deprecating|Supportive/,
    pab: /Strength|Dexterity|Agility|Endurance|Intelligence|Wisdom/g,
  },

  parse: {
    name: function (name) {
      const exec = $equip.reg.name.exec(name);
      if (!exec) {
        return { name, quality: name.split(' ')[0] };
      }
      const info = {
        name,
        category: exec[4] ? 'One-handed Weapon' : exec[5] ? 'Two-handed Weapon' : exec[6] ? 'Staff' : exec[7] ? 'Shield' : exec[8] ? 'Cloth Armor' : exec[9] ? 'Light Armor' : exec[10] ? 'Heavy Armor' : '',
        quality: exec[1],
        prefix: exec[2] || exec[3] || '',
        type: exec[4] || exec[5] || exec[6] || exec[7] || exec[8] || exec[9] || exec[10],
        slot: exec[11] || '',
        suffix: exec[12] || '',
      };
      info.rarity = $equip.reg.rarity.test(info.type);
      if (info.type === 'Mace') {
        info.type = 'Great Mace';
      }
      return info;
    },
    info: function (html) {
      const exec = $equip.reg.info.exec(html);
      if (!exec) {
        return {};
      }
      const info = {
        category: exec[1],
        level: parseInt(exec[2] || 0),
        unassigned: exec[3] === 'Unassigned',
        upgrade: exec[4] ? parseInt(exec[4]) : null,
        iw: exec[5] ? parseInt(exec[5]) : null,
        upgrade_cap: exec[6] ? parseInt(exec[6]) : null,
        tradeable: exec[7] === 'Tradeable',
        soulbound: exec[7] === 'Soulbound',
        condition: parseFloat(exec[8]),
        energy: exec[9] ? parseFloat(exec[9]) : null,
        salvaged: exec[10] === 'Salvaged',
        pab: html.match($equip.reg.pab)?.map((p) => p[0]).join('') || '',
      };
      return info;
    },
    base: function (html) {
      const match = Array.from(html.matchAll(/<div title="Base: (\d+)">\+?<\w+>(?:\d+ )?([^<]+)/g));
      const base = Object.fromEntries(match.map((match) => {
        let name = match[2];
        if ($equip.reg.attack.test(name)) {
          name = 'Attack Damage';
        } else if ($equip.reg.spell.test(name)) {
          name += ' Affinity';
        } else if ($equip.reg.prof.test(name)) {
          name += ' Prof';
        }
        const value = parseInt(match[1]);
        return [name, value];
      }));
      return base;
    },
    avg: function (base) {
      const value = Object.values(base);
      const avg = Math.round(value.reduce((s, e) => (s + e), 0) / value.length);
      return avg;
    },
    dynjs: function (eid) {
      const dynjs = $equip.dynjs_equip[eid] || $equip.dynjs_eqstore[eid];
      if (!dynjs || !dynjs.t || !dynjs.k || !dynjs.d) {
        return;
      }
      let name = '';
      let customname = '';
      if (dynjs.n) {
        name = dynjs.n;
        customname = dynjs.t;
      } else {
        name = dynjs.t;
      }
      const key = dynjs.k;
      const html = dynjs.d;
      const info = $equip.parse.info(html);
      const base = $equip.parse.base(html);
      const avg = $equip.parse.avg(base);
      const name_info = $equip.parse.name(name);
      Object.assign(info, name_info, { customname, eid, key, avg });
      const eq = {
        info,
        base,
        data: { html },
        node: {},
      };
      return eq;
    },
    elem: function (elem) {
      const eid = /(?:hover_equip|equips\.set)\((\d+)/.exec(elem.getAttribute('onmouseover'))?.[1];
      const eq = $equip.parse.dynjs(eid);
      if (!eq) {
        return;
      }
      const text = elem.textContent;
      const status = {
        damaged: text.includes($equip.icon.damaged),
        unusable: text.includes($equip.icon.unusable),
        equipped: text.includes($equip.icon.equipped),
        stored: text.includes($equip.icon.stored),
        pinned: text.includes($equip.icon.pinned),
        protected: text.includes($equip.icon.protected),
        locked: text.includes($equip.icon.locked),
        highlevel: text.includes($equip.icon.highlevel),
      };
      Object.assign(eq.info, status);
      elem.dataset.eid = eq.info.eid;
      elem.dataset.key = eq.info.key;
      eq.node.elem = elem;
      return eq;
    },
    link: async function (href) {
      const exec = /https?:\/\/(?:alt\.)?hentaiverse\.org\/(?:isekai\/)?equip\/(\d+)\/(\w+)/.exec(href);
      if (!exec) {
        return;
      }
      const html = await $ajax.fetch(href);
      const eq = $equip.parse.popup(html);
      if (!eq) {
        return;
      }
      [, eq.info.eid, eq.info.key] = exec;
      return eq;
    },
    popup: function (html) {
      const doc = $doc(html);
      const container = $qs('.showequip', doc);
      if (!container) {
        return;
      }
      let name_node = $qs(':scope > div:first-child', container);
      if (name_node.lastElementChild) {
        name_node = name_node.lastElementChild;
      }
      const name = name_node.textContent.replace(/^\(|\)$/g, '');
      const info = $equip.parse.info(html);
      const base = $equip.parse.base(html);
      const avg = $equip.parse.avg(base);
      const name_info = $equip.parse.name(name);
      Object.assign(info, name_info, { avg });
      const eq = {
        info,
        base,
        data: {},
        node: {},
      };
      return eq;
    },
  },

  list: {
    table: function (table, sort = true) {
      if (!table) {
        return;
      }
      const equiplist = Array.from($qsa('tr[onmouseover*="hover_equip"]', table)).map((tr) => {
        const eq = $equip.parse.elem(tr);
        eq.node.wrapper = tr;
        eq.node.check = $qs('input[name="eqids[]"]', tr);
        if (eq.info.customname) {
          tr.classList.add('hvut-eqp-customname');
          tr.dataset.eqname = eq.info.name;
        }
        tr.classList.add(`hvut-equip-${eq.info.quality}`);
        return eq;
      });

      const eqselall = $qs('.eqselall', table);
      if (eqselall) {
        eqselall.cells[0].colSpan = 10;
        const thead = $element('thead', [table, 0]);
        thead.appendChild(eqselall);
      }
      if ($config.settings.equipSort && sort) {
        $equip.list.sort(equiplist, table);
      }
      $equip.list.showinfo(equiplist, $config.settings.equipShowLevel && 'level', $config.settings.equipShowPAB && 'pab');

      return equiplist;
    },
    div: function (node, sort = true, parent = node) {
      if (!node) {
        return;
      }
      const equiplist = Array.from($qsa('div[onmouseover*="equips.set"]', node)).map((div) => {
        const eq = $equip.parse.elem(div);
        eq.node.wrapper = div.parentNode;
        if (eq.info.customname) {
          div.classList.add('hvut-eqp-customname');
          div.dataset.eqname = eq.info.name;
        }
        div.classList.add(`hvut-equip-${eq.info.quality}`);
        return eq;
      });
      if ($config.settings.equipSort && sort) {
        $equip.list.sort(equiplist, parent);
      }
      return equiplist;
    },
    sort: function (equiplist, parent) {
      function create_label(type, text, scroll = text) {
        const textContent = text;
        const className = `hvut-eqp-${type}`;
        if (is_table) {
          const tr = $element('tr', frag, { className, dataset: { scroll } });
          $element('td', tr, { textContent, colSpan: 10 });
        } else {
          $element('p', frag, { textContent, className, dataset: { scroll } });
        }
      }
      const is_table = parent.nodeName === 'TABLE';

      $equip.sort(equiplist);
      const frag = $element();
      equiplist.forEach((eq, i, a) => {
        const p = a[i - 1] || { info: {} };
        if (eq.info.category !== p.info.category) {
          create_label('category', eq.info.category);
        }
        switch (eq.info.category) {
          case 'One-handed Weapon':
          case 'Two-handed Weapon':
          case 'Shield':
            if (eq.info.type !== p.info.type) {
              create_label('type', eq.info.type || 'Unknown');
            } else if (eq.info.suffix !== p.info.suffix) {
              eq.node.wrapper.classList.add('hvut-eqp-border');
            }
            break;
          case 'Staff':
            if (eq.info.type !== p.info.type) {
              create_label('type', eq.info.type || 'Unknown');
            } else if (eq.info.prefix !== p.info.prefix) {
              eq.node.wrapper.classList.add('hvut-eqp-border');
            }
            break;
          case 'Cloth Armor':
            if (eq.info.suffix !== p.info.suffix) {
              create_label('type', (eq.info.type ? (eq.info.suffix || 'suffixless') : 'Unknown'));
            } else if (eq.info.slot !== p.info.slot) {
              eq.node.wrapper.classList.add('hvut-eqp-border');
            }
            break;
          case 'Light Armor':
          case 'Heavy Armor':
            if (eq.info.type !== p.info.type || eq.info.slot !== p.info.slot) {
              create_label('type', (eq.info.type ? `${eq.info.type} ${eq.info.slot}` : 'Unknown'), eq.info.type);
            } else if (eq.info.suffix !== p.info.suffix && (eq.info.type === 'Shade' || eq.info.type === 'Power')) {
              eq.node.wrapper.classList.add('hvut-eqp-border');
            }
            break;
        }
        frag.appendChild(eq.node.wrapper);
      });

      if (is_table) {
        const thead = $qs('.eqselall', parent)?.parentNode;
        parent.innerHTML = '';
        if (thead) {
          parent.appendChild(thead);
        }
        const tbody = $element('tbody', parent);
        tbody.appendChild(frag);
      } else {
        parent.innerHTML = '';
        parent.appendChild(frag);
      }

      return equiplist;
    },
    showinfo: function (equiplist, ...prop) {
      prop = prop.filter((p) => !!p);
      if (!prop.length) {
        return;
      }
      equiplist.forEach((eq) => {
        const frag = $element();
        prop.forEach((p) => {
          eq.node[p] = $element('td', frag, { textContent: (eq.info[p] || ''), className: `hvut-eqp-${p}` });
        });
        const tr = eq.node.wrapper;
        tr.firstElementChild.after(frag);
      });
    },
  },

  filter: {
    quality: {
      'crude': 1, 'fair': 2, 'average': 3, 'superior': 4, 'exquisite': 5, 'magnificent': 6, 'legendary': 7, 'peerless': 8, 'ultimate': 9,
    },
    equip: function (filters, equip) {
      if (!filters) {
        return false;
      }
      let name;
      if (typeof equip === 'string') {
        name = equip;
        equip = null;
      } else {
        name = equip.info.name;
      }
      return filters.some((f) => $equip.filter.test(f, equip, name));
    },
    evalExpr: function (expr) {
      const tokens = expr.match(/&&|\|\||<=|>=|==|!=|[()!<>]|true|false|\d+(?:\.\d+)?/g);
      if (!tokens || tokens.join('') !== expr.replace(/\s+/g, '')) {
        throw new Error('Invalid Filter');
      }
      let pos = 0;
      function peek() { return tokens[pos]; }
      function consume(t) {
        if (t !== undefined && tokens[pos] !== t) { throw new Error('Invalid Filter'); }
        return tokens[pos++];
      }
      function parseOr() {
        let left = parseAnd();
        while (peek() === '||') {
          consume();
          const right = parseAnd();
          left = Boolean(left) || Boolean(right);
        }
        return left;
      }
      function parseAnd() {
        let left = parseNot();
        while (peek() === '&&') {
          consume();
          const right = parseNot();
          left = Boolean(left) && Boolean(right);
        }
        return left;
      }
      function parseNot() {
        if (peek() === '!') { consume(); return !parseNot(); }
        return parseCompare();
      }
      function parseCompare() {
        let left = parsePrimary();
        const op = peek();
        if (op === '<' || op === '<=' || op === '>' || op === '>=' || op === '==' || op === '!=') {
          consume();
          const right = parsePrimary();
          switch (op) {
            case '<': return left < right;
            case '<=': return left <= right;
            case '>': return left > right;
            case '>=': return left >= right;
            case '==': return left == right;
            case '!=': return left != right;
          }
        }
        return left;
      }
      function parsePrimary() {
        const tok = peek();
        if (tok === '(') {
          consume('(');
          const val = parseOr();
          consume(')');
          return val;
        }
        if (tok === 'true') { consume(); return true; }
        if (tok === 'false') { consume(); return false; }
        if (tok !== undefined && /^\d+(?:\.\d+)?$/.test(tok)) { consume(); return Number(tok); }
        throw new Error('Invalid Filter');
      }
      const result = Boolean(parseOr());
      if (pos !== tokens.length) { throw new Error('Invalid Filter'); }
      return result;
    },
    test: function (filter, equip, name = equip.info.name) {
      if (!filter) {
        return false;
      }
      const n = name.toLowerCase();
      const r = filter.toLowerCase().replace(/[a-z0-9-$=<>+ ]+/g, (f) => {
        f = f.trim();
        if (!f) {
          return '';
        } else if (!/[^a-z- ]/.test(f)) {
          return n.includes(f);
        } else if (f.includes('$')) {
          return $equip.filter.details(f, equip);
        } else {
          throw new Error('Invalid Filter');
        }
      });
      return $equip.filter.evalExpr(r);
    },
    details: function (filter, equip) {
      let m;
      if ((m = /^\$([a-z]+)\+$/.exec(filter))) { // $Magnificent+
        const fquality = m[1];
        const quality = equip?.info?.quality.toLowerCase() ?? 'crude';
        if (!Object.prototype.hasOwnProperty.call($equip.filter.quality, fquality)) {
          throw new Error('Invalid Filter');
        }
        return $equip.filter.quality[quality] >= $equip.filter.quality[fquality];
      }
      if ((m = /^\$pab=([a-z]+)$/.exec(filter))) {
        const fpab = m[1];
        const pab = equip?.info?.pab?.toLowerCase() ?? '';
        return fpab.split('').every((p) => pab.includes(p));
      }
      if (filter.includes('$level')) {
        const level = equip?.info?.level ?? 0;
        return filter.replace(/\$level/, level);
      }
      if (filter === '$prefix') {
        return !!equip?.info?.prefix;
      }
      throw new Error('Invalid Filter');
    },
    validate: function (filters) {
      if (!Array.isArray(filters)) {
        filters = [filters];
      }
      const errors = filters.filter((filter) => {
        try {
          $equip.filter.test(filter, null, '');
          return false;
        } catch (e) {
          return true;
        }
      });
      const error = errors.join('\n');
      const result = { value: filters, error };
      return result;
    },
  },

  sort: function (equiplist) {
    equiplist.sort((a, b) => {
      if (a.info.category !== b.info.category) {
        return ($equip.index.category[a.info.category] || 99) - ($equip.index.category[b.info.category] || 99);
      } else if (!a.info.category) {
        return (a.info.name > b.info.name) ? 1 : (a.info.name < b.info.name) ? -1 : 0;
      } else if (a.info.category !== 'Cloth Armor' && a.info.type !== b.info.type) {
        return ($equip.index.type[a.info.type] || 99) - ($equip.index.type[b.info.type] || 99);
      }
      let r = 0;
      const k = a.info.category === 'One-handed Weapon' || a.info.category === 'Two-handed Weapon' ? ['suffix', 'quality', 'prefix']
        : (a.info.category === 'Staff') ? ['prefix', 'suffix', 'quality']
        : (a.info.category === 'Shield') ? ['quality', 'suffix', 'prefix']
        : (a.info.category === 'Cloth Armor') ? ['suffix', 'slot', 'quality', 'type', 'prefix']
        : (a.info.type === 'Shade' || a.info.type === 'Power') ? ['slot', 'suffix', 'quality', 'prefix']
        : ['slot', 'quality', 'suffix', 'prefix'];
      k.some((e) => {
        if (e in $equip.index) {
          r = ($equip.index[e][a.info[e]] || 99) - ($equip.index[e][b.info[e]] || 99);
        } else {
          r = (a.info[e] > b.info[e]) ? 1 : (a.info[e] < b.info[e]) ? -1 : 0;
        }
        return r;
      });
      return r || (b.info.eid - a.info.eid);
    });
  },
  namecode: function (eq) {
    if (!$equip.namecode.rules) {
      const validation = $equip.namecode_parse();
      if (validation.error) {
        alert($t('equip.invalidCode', { error: validation.error }));
        return;
      }
      $equip.namecode.rules = validation.rules;
    }
    function rainbow(t) {
      const c = ['#f00', '#f90', '#fc0', '#0c0', '#09f', '#00c', '#c0f'];
      return t.split('').map((t, i) => `[color=${c[i % 7]}]${t}[/color]`).join('');
    }
    function color(t) {
      const s = mod[t];
      if (!s.code || !s.color) {
        return;
      }
      if (s.color === 'rainbow') {
        s.code = rainbow(s.code);
      } else {
        s.code = `[color=${s.color}]${s.code}[/color]`;
      }
    }
    function bold(t) {
      const s = mod[t];
      if (!s.code || !s.bold) {
        return;
      }
      s.code = `[b]${s.code}[/b]`;
    }

    const mod = {
      name: { code: eq.info.name },
      quality: { code: eq.info.quality },
      prefix: { code: eq.info.prefix },
      type: { code: eq.info.type },
      slot: { code: eq.info.slot },
      suffix: { code: 'of ' + eq.info.suffix },
    };
    $equip.namecode.rules.forEach((rule) => {
      rule.some((r, i) => {
        if (!$equip.filter.test(r.match, eq)) {
          if (i === 0) {
            return true; // skip the entire rule if the first fails
          } else {
            return;
          }
        }
        r.options.forEach(({ key, value }) => {
          if (!mod[key]) {
            return;
          }
          if (value === 'bold') {
            mod[key].bold = true;
          } else {
            mod[key].color = value;
          }
        });
      });
    });
    if (eq.info.type) { // obsolete equipment doesn't have any info
      mod.name.code = ['quality', 'prefix', 'type', 'slot', 'suffix'].filter((t) => eq.info[t]).map((t) => { if (mod[t].color && mod[t].color !== mod.name.color) { color(t); } if (!mod.name.bold) { bold(t); } return mod[t].code; }).join(' ');
    }
    color('name');
    bold('name');
    eq.data.namecode = mod.name.code;
    return mod.name.code;
  },
  namecode_parse: function (array = $config.settings.equipNameCode) {
    const rules = [];
    const errors = [];
    array.forEach((s) => {
      if (!s.trim()) {
        return;
      }
      const rule = [];
      s.split(';').forEach((s) => {
        if (!s.trim()) {
          return;
        }
        const [match, text] = split2(s, ':');
        if (!match) {
          errors.push(s);
          return;
        }
        const { error } = $equip.filter.validate(match);
        if (error) {
          errors.push(s);
          return;
        }
        const options = [];
        text.split(',').forEach((o) => {
          o = o.trim();
          const exec = /^(name|quality|prefix|type|slot|suffix)\s*=\s*([\w#]+)$/.exec(o);
          if (!exec) {
            errors.push(s);
            return;
          }
          options.push({ key: exec[1], value: exec[2] });
        });
        const r = { match, options };
        rule.push(r);
      });
      rules.push(rule);
    });
    const namecode = rules.map((r) => r.map((r) => r.match + ' : ' + r.options.map(({ key, value }) => `${key}=${value}`).join(', ')).join(' ; '));
    const error = errors.join('\n');
    const result = { value: namecode, error, rules };
    return result;
  },
};

// ITEM INVENTORY
const $item = {
  list: null,
  reg: {
    itemc: /show_itemc_box\(-?\d+,-?\d+,'\w+',this,'\w+',(\d+)\)/,
    itemr: /show_itemr_box\(-?\d+,-?\d+,'\w+',this,'\w+','.+?','.*?','(.+?)'\)/,
    shrine: /set_shrine_item\((\w+),(\d+),(\d+),'(.+?)'\)/,
    mooglemail: /set_mooglemail_item\((\d+),this\)/,
  },

  get_type: function (text) {
    const m = $item.reg.itemr.exec(text);
    if (m) {
      return m[1].replace(/\W/g, '');
    } else if ($item.reg.itemc.test(text)) {
      return 'Consumable';
    } else {
      return '';
    }
  },
  get_data: function (text) {
    let exec;
    if ((exec = $item.reg.shrine.exec(text))) {
      const iid = exec[1];
      const stock = parseInt(exec[2]);
      const bulk = parseInt(exec[3]);
      const name = exec[4];
      return { iid, stock, bulk, name };
    } else if ((exec = $item.reg.mooglemail.exec(text))) {
      const iid = exec[1];
      return { iid };
    } else {
      return {};
    }
  },
  load: async function () {
    const html = await $ajax.fetch('?s=Character&ss=it');
    const doc = $doc(html);
    $item.list = {};
    $qsa('.itemlist tr', doc).forEach((tr) => {
      const name = tr.cells[0].textContent;
      const id = parseInt(tr.cells[0].firstElementChild.id.slice(5));
      const stock = parseInt(tr.cells[1].textContent);
      $item.list[name] = { id, stock };
    });
  },
  once: async function () {
    if ($item.list) {
      return;
    } else {
      await $item.load();
    }
  },
  load_shop: async function () {
    const html = await $ajax.fetch('?s=Bazaar&ss=is');
    const doc = $doc(html);
    $item.storetoken = $id('shopform', doc).elements.storetoken.value;
    $item.networth = parseInt($id('networth', doc).textContent.replace(/\D/g, ''));
    $item.shop = {};

    const reg_item = /itemshop\.set_item\('item_pane',(\d+),(\d+),(\d+)/;
    $qsa('#item_pane .itemlist tr', doc).forEach((tr) => {
      const exec = reg_item.exec(tr.cells[0].firstElementChild.getAttribute('onclick'));
      const name = tr.cells[0].textContent.trim();
      const id = parseInt(exec[1]);
      const stock = parseInt(exec[2]);
      const sell_price = parseInt(exec[3]);
      $item.shop[name] = { id, stock, sell_price };
    });

    const reg_shop = /itemshop\.set_item\('shop_pane',(\d+),(\d+),(\d+)/;
    $qsa('#shop_pane .itemlist tr', doc).forEach((tr) => {
      const exec = reg_shop.exec(tr.cells[0].firstElementChild.getAttribute('onclick'));
      const name = tr.cells[0].textContent.trim();
      const id = parseInt(exec[1]);
      const shop_stock = parseInt(exec[2]);
      const shop_price = parseInt(exec[3]);
      if (!$item.shop[name]) {
        $item.shop[name] = {};
      }
      Object.assign($item.shop[name], { id, shop_stock, shop_price });
    });
  },
  count: function (name) {
    if (name) {
      return $item.list[name]?.stock || 0;
    } else {
      const obj = {};
      for (const name in $item.list) {
        obj[name] = $item.list[name].stock || 0;
      }
      return obj;
    }
  },
  cost: function (items) {
    let cost = 0;
    items.forEach((item) => {
      cost += item.count * ($item.shop[item.name]?.shop_price || 0);
    });
    return cost;
  },
  buy: async function (items) { //items = [{ name, count }];
    if (!items.length) {
      alert($t('item.emptyList'));
      return;
    }
    await $item.load_shop();
    const cost = $item.cost(items);
    if (cost > $item.networth) {
      alert($t('item.notEnoughCredits'));
      return;
    }
    const nostock = items.find((item) => item.count > ($item.shop[item.name]?.shop_stock || 0));
    if (nostock) {
      alert($t('item.insufficientShopStock'));
      return;
    }
    items.forEach((item) => {
      item.id = $item.shop[item.name].id;
    });

    async function buy(id, count) {
      const html = await $ajax.fetch('?s=Bazaar&ss=is', `storetoken=${$item.storetoken}&select_mode=shop_pane&select_item=${id}&select_count=${count}`);
      const doc = $doc(html);
      const error = get_message(doc);
      if (error) {
        return false;
      }
      return true;
    }

    const requests = items.map((item) => buy(item.id, item.count));
    const results = await Promise.all(requests);
    if (!results.every((r) => r)) {
      alert($t('item.errorOccurred'));
      return;
    }
    return true;
  },
};

// ITEM PRICE
const $price = {
  json: null,
  market: null,
  filters: { co: null, ma: null, tr: null, ar: null, fi: null, mo: null },
  groups: {
    'Consumables': [
      'Health Draught', 'Health Potion', 'Health Elixir', 'Mana Draught', 'Mana Potion', 'Mana Elixir', 'Spirit Draught', 'Spirit Potion', 'Spirit Elixir', 'Last Elixir', 'Energy Drink', 'Caffeinated Candy',
      'Infusion of Flames', 'Infusion of Frost', 'Infusion of Lightning', 'Infusion of Storms', 'Infusion of Divinity', 'Infusion of Darkness', 'Scroll of Swiftness', 'Scroll of Protection', 'Scroll of the Avatar', 'Scroll of Absorption', 'Scroll of Shadows', 'Scroll of Life', 'Scroll of the Gods',
      'Flower Vase', 'Bubble-Gum',
    ],
    'Materials': [
      'Low-Grade Cloth', 'Mid-Grade Cloth', 'High-Grade Cloth', 'Low-Grade Leather', 'Mid-Grade Leather', 'High-Grade Leather', 'Low-Grade Metals', 'Mid-Grade Metals', 'High-Grade Metals', 'Low-Grade Wood', 'Mid-Grade Wood', 'High-Grade Wood',
      'Scrap Cloth', 'Scrap Leather', 'Scrap Metal', 'Scrap Wood', 'Energy Cell',
      'Crystallized Phazon', 'Shade Fragment', 'Repurposed Actuator', 'Defense Matrix Modulator',
      'Binding of Slaughter', 'Binding of Balance', 'Binding of Isaac', 'Binding of Destruction', 'Binding of Focus', 'Binding of Friendship', 'Binding of Protection', 'Binding of Warding', 'Binding of the Fleet', 'Binding of the Barrier', 'Binding of the Nimble', 'Binding of Negation', 'Binding of the Elementalist', 'Binding of the Heaven-sent', 'Binding of the Demon-fiend', 'Binding of the Curse-weaver', 'Binding of the Earth-walker', 'Binding of Surtr', 'Binding of Niflheim', 'Binding of Mjolnir', 'Binding of Freyr', 'Binding of Heimdall', 'Binding of Fenrir', 'Binding of Dampening', 'Binding of Stoneskin', 'Binding of Deflection', 'Binding of the Ox', 'Binding of the Raccoon', 'Binding of the Cheetah', 'Binding of the Turtle', 'Binding of the Fox', 'Binding of the Owl',
      'Peerless Weapon Core', 'Legendary Weapon Core', 'Peerless Staff Core', 'Legendary Staff Core', 'Peerless Armor Core', 'Legendary Armor Core',
      'Voidseeker Shard', 'Aether Shard', 'Featherweight Shard', 'Amnesia Shard',
    ],
    'Trophies': ['ManBearPig Tail', 'Holy Hand Grenade of Antioch', "Mithra's Flower", 'Dalek Voicebox', 'Lock of Blue Hair', 'Bunny-Girl Costume', 'Hinamatsuri Doll', 'Broken Glasses', 'Black T-Shirt', 'Sapling', 'Unicorn Horn', 'Noodly Appendage'],
    'Crystals': ['Crystal of Vigor', 'Crystal of Finesse', 'Crystal of Swiftness', 'Crystal of Fortitude', 'Crystal of Cunning', 'Crystal of Knowledge', 'Crystal of Flames', 'Crystal of Frost', 'Crystal of Lightning', 'Crystal of Tempest', 'Crystal of Devotion', 'Crystal of Corruption'],
    'Figures': ['Twilight Sparkle Figurine', 'Rainbow Dash Figurine', 'Applejack Figurine', 'Fluttershy Figurine', 'Pinkie Pie Figurine', 'Rarity Figurine', 'Trixie Figurine', 'Princess Celestia Figurine', 'Princess Luna Figurine', 'Apple Bloom Figurine', 'Scootaloo Figurine', 'Sweetie Belle Figurine', 'Big Macintosh Figurine', 'Spitfire Figurine', 'Derpy Hooves Figurine', 'Lyra Heartstrings Figurine', 'Octavia Figurine', 'Zecora Figurine', 'Cheerilee Figurine', 'Vinyl Scratch Figurine', 'Daring Do Figurine', 'Doctor Whooves Figurine', 'Berry Punch Figurine', 'Bon-Bon Figurine', 'Fluffle Puff Figurine', 'Angel Bunny Figurine', 'Gummy Figurine'],
  },
  default: {
    'Peerless Weapon Core': 500000,
    'Peerless Staff Core': 500000,
    'Peerless Armor Core': 500000,
  },

  init: function () {
    if ($price.json) {
      return;
    }
    if (_server.isekai) {
      $price.groups['Consumables'] = $price.groups['Consumables'].filter((n) => !'Last Elixir|Energy Drink|Caffeinated Candy'.includes(n));
      $price.groups['Materials'] = $price.groups['Materials'].filter((n) => !n.startsWith('Binding of'));
      delete $price.groups['Crystals'];
      delete $price.groups['Figures'];
      delete $price.filters['ar'];
      delete $price.filters['fi'];
      delete $price.filters['mo'];
    }
    $price.json = $config.get('prices');
    if (!$price.json) {
      $price.reset();
    }
  },
  reset: function () {
    const json = {};
    Object.values($price.groups).forEach((g) => {
      g.forEach((n) => {
        json[n] = 0;
      });
    });
    Object.assign(json, $price.default);
    $price.json = json;
    $config.set('prices', $price.json);
    //$price.set(json, true);
  },
  items: function (i) {
    let items;
    if (!i) {
      items = Object.keys($price.json);
    } else if (typeof i === 'string') {
      if (i in $price.groups) {
        items = $price.groups[i];
      } else if (i in $price.filters) {
        items = $price.filters[i];
      } else {
        items = [];
        console.log('Invalid items');
      }
    } else if (Array.isArray(i)) {
      items = i;
    } else {
      items = [];
      console.log('Invalid items');
    }
    return items;
  },
  get: function (i) {
    $price.init();
    const prices = {};
    const items = $price.items(i);
    items.forEach((n) => { prices[n] = $price.json[n] || 0; });
    return prices;
  },
  set: function (json, replace) {
    $price.init();
    if (replace) {
      $price.json = json;
    } else {
      Object.assign($price.json, json);
    }
    $config.set('prices', $price.json);
  },
  edit: function (i, filter, callback) {
    $price.init();
    const items = $price.items(i);
    const prices = $price.get(items);
    const all = !filter;

    popup_text($config.obj2text(prices, ['\n', '@']), 300, 500, [
      { text: $t('price.save'), click: save },
      { text: $t('price.bid'), click: (p) => { market(p, 'bid'); } },
      { text: $t('price.ask'), click: (p) => { market(p, 'ask'); } },
      { text: $t('price.editAll'), click: edit_all },
    ]);

    function save(p) {
      const { value: new_prices, error } = $config.text2obj(p.textarea.value, ['\n', '@'], 'number');
      if (error) { // error: invalid input
        alert($t('price.invalidNumber', { error }));
        return;
      }
      if (all && p.textarea.value.trim() === '') {
        $price.reset();
      } else {
        const replace = all;
        $price.set(new_prices, replace);
      }
      p.close();
      if (JSON.stringify(prices) !== JSON.stringify(new_prices)) {
        callback?.();
      }
    }
    async function market(p, key) {
      p.textarea.disabled = true;
      const new_prices = await $price.update_market(filter, key);
      p.textarea.value = $config.obj2text(new_prices, ['\n', '@']);
      p.textarea.disabled = false;
      save(p);
    }
    function edit_all(p) {
      if (all) {
        return;
      }
      p.close();
      $price.edit('', '', callback);
    }
  },
  value: function (items) {
    const prices = $price.get();
    let value = 0;
    Object.entries(items).forEach(([name, count]) => {
      const price = prices[name];
      if (price) {
        value += price * count;
      }
    });
    return value;
  },
  parse_market: function (filter, doc = document) {
    if (!$price.market) {
      $price.market = {};
    }
    $price.filters[filter] = [];
    const table = $qs('#market_itemlist table', doc);
    if (!table) {
      return;
    }
    const td_index = Object.fromEntries(Array.from(table.rows[0].cells).map((td, i) => [td.textContent, i]));
    Array.from(table.rows).slice(1).forEach((tr) => {
      const name = tr.cells[0].textContent;
      const itemid = /itemid=(\d+)/.exec(tr.getAttribute('onclick'))[1];
      const stock = parseInt(tr.cells[td_index['Your Stock']].textContent) || 0;
      const bid = parseFloat(tr.cells[td_index['Market Bid']].textContent.slice(0, -2)) || 0;
      const ask = parseFloat(tr.cells[td_index['Market Ask']].textContent.slice(0, -2)) || 0;
      const market_stock = parseInt(tr.cells[td_index['Market Stock']].textContent) || 0;
      if (!$price.market[name]) {
        $price.market[name] = {};
      }
      Object.assign($price.market[name], { itemid, stock, bid, ask, market_stock });
      $price.filters[filter].push(name);
    });
  },
  update_market: async function (filter, key, save) {
    const all = !filter;
    if (all && !$price.market_all) {
      const filters = Object.keys($price.filters);
      const requests = filters.map((filter) => update(filter));
      await Promise.all(requests);
      $price.market_all = true;
    } else if (!all && !$price.market) {
      await update(filter);
    }
    const items = $price.items(filter);
    const prices = $price.get(items);
    const market_prices = $price.get_market(items, key);
    const new_prices = { ...prices, ...market_prices };
    if (save) {
      $price.set(new_prices);
    }
    return new_prices;

    async function update(filter) {
      const html = await $ajax.fetch(`?s=Bazaar&ss=mk&screen=browseitems&filter=${filter}`);
      const doc = $doc(html);
      $price.parse_market(filter, doc);
    }
  },
  get_market: function (items, key, alt = true) {
    const prices = {};
    items.forEach((name) => {
      if (!(name in $price.market)) {
        return;
      }
      let price = $price.market[name][key];
      if (!price && alt) {
        const alt_key = (key === 'bid') ? 'ask' : (key === 'ask') ? 'bid' : '';
        price = $price.market[name][alt_key];
      }
      if (price) {
        prices[name] = price;
      }
    });
    return prices;
  },
  set_market: function (items, key) {
    const prices = $price.get_market(items, key);
    $price.set(prices);
  },
};

// MoogleMail
const $mail = {
  queue: [],
  current: 0,
  ready: true,

  request: function (mail) {
    if (mail) {
      const chunks = $mail.chunk(mail);
      $mail.queue.push(...chunks);
    }
    return $mail.send();
  },
  send: async function () {
    const mail = $mail.queue[$mail.current];
    if (!mail) {
      return;
    }
    if (!$mail.ready) {
      return;
    }
    $mail.ready = false;

    const { to_name, subject, body, attach, cod, cod_persistent } = mail;
    const index = $mail.current + 1;
    let html;
    let doc;

    $mail.log('\n========== Sending ==========');

    if (!$mail.token) {
      if (_query.ss === 'mm' && _query.filter === 'new') {
        doc = document;
      } else {
        $mail.log(`#${index}: Checking Mailbox`);
        html = await $ajax.fetch('?s=Bazaar&ss=mm&filter=new');
        doc = $doc(html);
      }
      $mail.token = $id('mailform', doc).elements.mmtoken.value;
      if ($id('mmail_attachremove', doc)) {
        $mail.log(`#${index}: Removing attachments`);
        await $mail.discard();
      }
    }
    const token = $mail.token;

    if (attach?.length) {
      $mail.log(`#${index}: Attaching`);
      async function attach_add(e) {
        const html = await $ajax.fetch('?s=Bazaar&ss=mm&filter=new', `mmtoken=${token}&action=attach_add&select_item=${e.id}&select_count=${e.count}&select_pane=${e.pane}`);
        if ($mail.check(html)) {
          return false;
        }
        done++;
        $mail.log(`#${index}: Attached (${done}/${total})`);
        return true;
      }

      const total = attach.length;
      let done = 0;
      const requests = attach.map((e) => attach_add(e));
      const results = await Promise.all(requests);
      if (!results.every((r) => r)) {
        $mail.discard();
        return;
      }
    }

    if (cod && !cod_persistent) {
      $mail.log(`#${index}: Setting CoD`);
      html = await $ajax.fetch('?s=Bazaar&ss=mm&filter=new', `mmtoken=${token}&action=attach_cod&action_value=${cod}`);
      if ($mail.check(html)) {
        $mail.discard();
        return;
      }
    }

    if (cod && cod_persistent) {
      $mail.log(`#${index}: Preparing in Persistent`);
      html = await $ajax.fetch('/?s=Bazaar&ss=mm&filter=new');
      doc = $doc(html);
      if ($mail.check(html)) {
        $mail.discard();
        return;
      }
      if (!$id('navbar', doc)) {
        $mail.log('!!! Error: Unable to access to Persistent MoogleMail');
        return;
      }
      if ($id('mmail_attachremove', doc)) {
        $mail.log('!!! Error: Something is attached to Persistent MoogleMail');
        return;
      }

      $mail.log(`#${index}: Attaching in Persistent`);
      html = await $ajax.fetch('/?s=Bazaar&ss=mm&filter=new', `mmtoken=${token}&action=attach_add&select_item=0&select_count=1&select_pane=credits`);
      if ($mail.check(html)) {
        $mail.discard();
        return;
      }

      $mail.log(`#${index}: Setting CoD in Persistent`);
      html = await $ajax.fetch('/?s=Bazaar&ss=mm&filter=new', `mmtoken=${token}&action=attach_cod&action_value=${cod}`);
      if ($mail.check(html)) {
        $mail.discard();
        return;
      }

      $mail.log(`#${index}: Sending in Persistent`);
      html = await $ajax.fetch('/?s=Bazaar&ss=mm&filter=new', { mmtoken: token, action: 'send', message_to_name: to_name, message_subject: subject, message_body: body });
      if ($mail.check(html)) {
        $mail.discard();
        return;
      }
    }

    $mail.log(`#${index}: Sending`);
    html = await $ajax.fetch('?s=Bazaar&ss=mm&filter=new', { mmtoken: token, action: 'send', message_to_name: to_name, message_subject: subject, message_body: body });
    if ($mail.check(html)) {
      $mail.discard();
      return;
    }

    $mail.log(`#${index}: Completed`);
    $mail.ready = true;
    $mail.current++;
    if ($mail.queue[$mail.current]) {
      return $mail.send();
    } else {
      location.href = '?s=Bazaar&ss=mm&filter=sent';
      return true;
    }
  },
  chunk: function (mail) {
    if (!mail.attach?.length) {
      if (!mail.subject) {
        mail.subject = '(no subject)';
      }
      if (!mail.body) {
        mail.body = '';
      }
      return [mail];
    }
    const chunks = [];
    const size = 10;

    for (let i = 0, l = mail.attach.length; i < l; i += size) {
      const attach = mail.attach.slice(i, i + size);
      const { to_name, cod_persistent } = mail;
      let { subject, body } = mail;
      let atext = '';
      let cod_total = 0;
      attach.forEach((e) => {
        if (e.cod) {
          cod_total += e.cod;
        }
        if (e.atext) {
          atext += e.atext + '\n';
        }
      });

      let cod_deduction = 0;
      if (mail.cod_deduction) {
        cod_deduction = Math.min(cod_total, mail.cod_deduction);
        mail.cod_deduction -= cod_deduction;
      }
      let cod = cod_total - cod_deduction;
      if (cod < 10) {
        cod = 0;
      }

      if (!subject) {
        if (attach.length) {
          if (attach[0].pane === 'equip') {
            subject = attach[0].name;
          } else {
            subject = `${attach[0].count.toLocaleString()} x ${attach[0].name}`;
          }
          if (attach.length > 1) {
            subject += ` and ${attach.length - 1} item(s)`;
          }
        } else {
          subject = '(no subject)';
        }
      }
      if (!body) {
        body = '';
      }
      if (atext) {
        body += `\n\n========== Attachment ==========\n\n${atext}`;
        if (cod_total) {
          if (attach.length > 1) {
            body += `\nTotal: ${cod_total.toLocaleString()} Credits`;
          }
          if (cod_deduction) {
            body += `\nDeduction: -${cod_deduction.toLocaleString()} Credits`;
            body += `\nCoD: ${(cod_total - cod_deduction).toLocaleString()} Credits`;
            if (!cod) {
              body += '\n=> CoD: 0 Credits';
            }
          }
          if (cod && cod_persistent) {
            body += '\n* A CoD request has been sent to Persistent';
          }
        }
        body += '\n\n================================\n\n';
      }

      const chunk = { to_name, subject, body, attach, cod, cod_persistent };
      chunks.push(chunk);
    }

    return chunks;
  },
  check: function (html) {
    const doc = $doc(html);
    const error = get_message(doc);
    if (error) {
      $mail.error = error;
      $mail.log('!!! Error: ' + error);
    }
    return error;
  },
  discard: function () {
    return $ajax.fetch('?s=Bazaar&ss=mm&filter=new', `mmtoken=${$mail.token}&action=discard`);
  },
  log: function (text, clear) {
    if (!$mail.log.popup) {
      $mail.log.popup = popup_text('', 300, 300);
    }
    const p = $mail.log.popup;
    if (!p.wrapper.parentNode) {
      document.body.appendChild(p.wrapper);
    }
    if (clear) {
      p.textarea.value = '';
    }
    p.textarea.value += text + '\n';
    p.textarea.scrollTop = p.textarea.scrollHeight;
  },
};

// Battle Panel
const $battle = {
  node: {},
  equips: [],
  eqitems: {},
  itemdata: {},

  init: function (outer) {
    GM_addStyle(/*css*/`
      #mainpane { padding-right: 8px; }
      .hvut-bt-outer { width: 1220px !important; }
      .hvut-bt-outer > p { width: 520px; margin-left: auto; margin-right: auto; }
      .hvut-bt-on.hvut-bt-outer { width: 620px !important; }
      .hvut-bt-on.hvut-bt-left { margin-left: 600px !important; }
      .hvut-bt-on.hvut-bt-right { margin-right: 600px !important; }
      .hvut-bt-on #hvut-bt-div { visibility: visible; }
      .hvut-bt-left #hvut-bt-div { left: 8px; }
      .hvut-bt-right #hvut-bt-div { right: 8px; }

      #hvut-bt-div { visibility: hidden; position: absolute !important; bottom: 10px; width: 596px !important; margin: 0 !important; font-size: 9pt; line-height: 20px; font-weight: normal; white-space: nowrap; }
      #hvut-bt-div > ul { position: absolute; margin: 0; padding: 26px 0 0; border: 1px solid var(--color-border-alpha); border-radius: 8px; background-color: #FAF9F4; box-shadow: 0 2px 8px rgba(92, 13, 17, 0.08); list-style: none; overflow: hidden; box-sizing: border-box; }
      #hvut-bt-div > ul::before { content: attr(data-header); position: absolute; top: 0; left: 0; width: 100%; height: 26px; line-height: 26px; border-bottom: 1px solid var(--color-border-alpha); background-color: var(--color-bg-h1); color: var(--color-font-default); font-size: 9.5pt; font-weight: bold; text-align: center; box-sizing: border-box; }

      .hvut-bt-equip { bottom: 0; left: 0; width: 384px; height: 314px; display: flex; flex-flow: column; padding-bottom: 4px !important; }
      .hvut-bt-equip li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; height: 40px; padding: 2px 8px; border-bottom: 1px solid rgba(92, 13, 17, 0.12); box-sizing: border-box; transition: background-color 0.1s; }
      .hvut-bt-equip li:last-child { border-bottom: 0; }
      .hvut-bt-equip li:hover { background-color: var(--color-bg-h1); box-shadow: inset 3px 0 0 var(--color-border-default); }
      .hvut-bt-equip li > a { width: 100%; overflow: hidden; text-overflow: ellipsis; text-align: left; font-size: 9.5pt; line-height: 18px; font-weight: bold; text-decoration: none; }
      .hvut-bt-equip li > a:hover { text-decoration: underline; }
      .hvut-bt-equip li > span:nth-child(2) { display: inline-flex; align-items: center; justify-content: center; order: 1; width: 100px; height: 18px; flex-shrink: 0; padding: 0 6px; border: 1px solid var(--color-border-alpha); border-radius: 10px; background-color: var(--color-bg-back); font-size: 8.5pt; line-height: 16px; font-weight: bold; font-variant-numeric: tabular-nums; cursor: pointer; box-sizing: border-box; transition: background-color 0.12s, border-color 0.12s; }
      .hvut-bt-equip li > span:nth-child(2):hover { background-color: var(--color-bg-light); border-color: var(--color-border-default); color: var(--color-font-light); }
      .hvut-bt-equip li > span:nth-child(3) { flex: 1; min-width: 0; text-align: left; font-size: 8.5pt; line-height: 18px; overflow: hidden; text-overflow: ellipsis; padding-right: 6px; }

      .hvut-bt-items { bottom: 326px; left: 0; width: 596px; min-height: 104px; display: grid; grid-template-columns: repeat(3, 1fr); }
      .hvut-bt-items li { display: flex; align-items: center; justify-content: space-between; gap: 4px; height: 26px; padding: 0 8px; border-width: 0 1px 1px 0; border-style: solid; border-color: rgba(92, 13, 17, 0.1); overflow: hidden; box-sizing: border-box; transition: background-color 0.1s; }
      .hvut-bt-items li:nth-child(3n) { border-right: 0; }
      .hvut-bt-items li:nth-last-child(-n+3) { border-bottom: 0; }
      .hvut-bt-items li[data-action] { cursor: pointer; }
      .hvut-bt-items li[data-action]:hover { background-color: var(--color-bg-h1); color: var(--color-font-light); }
      .hvut-bt-items li .hvut-bt-item-name { overflow: hidden; text-overflow: ellipsis; text-align: left; }
      .hvut-bt-items li .hvut-bt-item-qty { flex-shrink: 0; padding: 0 6px; border-radius: 8px; background-color: var(--color-bg-back); font-size: 8.5pt; line-height: 18px; font-weight: bold; }
      .hvut-bt-items li.hvut-warn { background-color: rgba(255, 204, 204, 0.45); }
      .hvut-bt-items li.hvut-warn .hvut-bt-item-qty { background-color: #FDE0E0; color: var(--color-font-warn); }

      .hvut-bt-repair { bottom: 0; left: 392px; width: 204px; height: 314px; display: flex; flex-flow: column; justify-content: flex-start; gap: 4px; padding: 32px 8px 8px !important; overflow-y: auto !important; cursor: pointer; transition: border-color 0.12s, background-color 0.12s; }
      .hvut-bt-repair:hover { border-color: var(--color-border-default) !important; background-color: var(--color-bg-default) !important; }
      .hvut-bt-repair li { display: flex; align-items: center; justify-content: space-between; gap: 4px; padding: 2px 6px; border: 1px solid rgba(92, 13, 17, 0.1); border-radius: 4px; background-color: var(--color-bg-default); font-size: 8.5pt; line-height: 18px; overflow: hidden; box-sizing: border-box; }
      .hvut-bt-repair li .hvut-bt-mat-name { overflow: hidden; text-overflow: ellipsis; text-align: left; }
      .hvut-bt-repair li .hvut-bt-mat-stock { flex-shrink: 0; padding: 0 4px; border-radius: 4px; background-color: var(--color-bg-light); font-weight: bold; }
      .hvut-bt-repair li.hvut-warn { background-color: #FDE8E8; border-color: rgba(238, 0, 0, 0.3); font-weight: bold; }
      .hvut-bt-repair li.hvut-warn .hvut-bt-mat-stock { background-color: var(--color-bg-light); color: var(--color-font-warn); }
      .hvut-bt-repair li.hvut-bt-empty { justify-content: center; margin: auto 0; padding: 10px 6px; border: 0; background: transparent; color: var(--color-font-invalid); font-size: 9pt; }
    `);

    $battle.node.outer = outer || $id('mainpane');
    $battle.node.div = $element('div', $battle.node.outer, ['#hvut-bt-div'], (e) => { $battle.click(e); });
    $battle.node.equip = $element('ul', $battle.node.div, ['.hvut-bt-equip', { dataset: { header: $t('battle.equipInfo') } }], { mouseover: (e) => { $battle.hover(e); }, mouseleave: () => { $battle.hover_repair(); } });
    $battle.node.items = $element('ul', $battle.node.div, ['.hvut-bt-items', { dataset: { header: $t('battle.consumables') } }]);
    $battle.node.repairall = $element('ul', $battle.node.div, ['.hvut-bt-repair', { dataset: { header: $t('battle.repairAll'), action: 'repairall' } }]);

    $battle.node.outer.classList.add('hvut-bt-outer', 'hvut-bt-on');
    if ($config.settings.equipPanelPosition === 'right') {
      $battle.node.outer.classList.add('hvut-bt-right');
    } else {
      $battle.node.outer.classList.add('hvut-bt-left');
    }

    $battle.create();
  },
  create: function () {
    $battle.load_items();
    $battle.equips.length = 0;
    $battle.equipById = new Map();
    $battle.node.equip.innerHTML = '';
    const equipset = $config.get('equipset');
    if (!equipset) {
      $persona.change_p();
      return;
    }
    equipset.forEach((info) => {
      if (!info.eid) {
        $element('li', $battle.node.equip, [`/<a>${$t('battle.slotEmpty', { slot: info.slot })}</a><span></span><span></span>`]);
        return;
      }

      const eq = { info, data: {}, node: {} };
      eq.node.li = $element('li', $battle.node.equip, { dataset: { action: 'hover', eid: eq.info.eid } });
      eq.node.name = $element('a', eq.node.li, { textContent: eq.info.customname || eq.info.name, href: `equip/${eq.info.eid}/${eq.info.key}`, target: '_blank' });
      eq.node.condition = $element('span', eq.node.li, { dataset: { action: 'repair', eid: eq.info.eid } });
      eq.node.link = $element('span', eq.node.li);
      eq.node.repair = $element('ul', null, ['.hvut-bt-repair', { dataset: { header: $t('battle.repairSingle') } }]);

      $battle.equips.push(eq);
      $battle.equipById.set(String(eq.info.eid), eq);
    });

    $battle.load_repair();
  },
  click: function (e) {
    const target = e.target.closest('[data-action]');
    if (!target) {
      return;
    }
    const { action, eid, item, count } = target.dataset;
    if (action === 'repair') {
      $battle.repair(eid);
    } else if (action === 'repairall') {
      $battle.repair('all');
    } else if (action === 'buy') {
      $battle.buy_items(item, count);
    }
  },
  hover: function (e) {
    const target = e.target.closest('[data-action="hover"]');
    if (!target) {
      $battle.hover_repair();
      return;
    }
    const { eid } = target.dataset;
    $battle.hover_repair(eid);
  },
  get: function (eid) {
    return $battle.equipById?.get(String(eid)) || $battle.equips.find((eq) => eq.info.eid == eid);
  },
  load_dynjs: async function (doc) {
    await $equip.fetchDynjs(doc);
    $battle.equips.some((eq) => {
      const dynjs = $equip.dynjs_equip[eq.info.eid];
      if (!dynjs) {
        $persona.change_p();
        return true;
      }
      const html = dynjs.d;
      const info = $equip.parse.info(html);
      Object.assign(eq.info, info);
      eq.data.html = html;
    });
    $battle.update_condition();
  },
  update_condition: function () {
    $battle.equips.forEach((eq) => {
      eq.node.condition.innerHTML = '';
      const thld = $config.settings.equipPanelRepairThreshold;
      $element('span', eq.node.condition, [`${eq.info.condition}%`, (eq.info.condition <= thld ? '.hvut-warn' : '')]);
      if (eq.info.energy !== null) {
        $element('', eq.node.condition, ' / ');
        $element('span', eq.node.condition, [`${eq.info.energy}%`, (eq.info.energy <= thld ? '.hvut-warn' : '')]);
      }
      $battle.update_link(eq);
    });
  },
  repair: async function (eid) {
    let equips;
    if (eid === 'all') {
      equips = $battle.equips;
    } else if (eid) {
      const eq = $battle.get(eid);
      equips = [eq];
    } else {
      return;
    }
    equips = equips.filter((eq) => $battle.eqitems[eq.info.eid]?.m);
    if (!equips.length) {
      return;
    }

    const cost = $battle.calc_repair(equips);
    const items_is = [];
    const items_mk = [];
    Object.entries(cost).forEach(([id, count]) => {
      if (id > 61900 && id < 64999) { // Pouches, Charms
        return;
      }
      const data = $battle.itemdata[id];
      const name = data.n;
      if (count > data.c) {
        if (id > 60050 && id < 60055 || id == 60071) { // Scraps & Energy Cell
          items_is.push({ name, count: count - data.c });
        } else { // Infusions, Shards
          items_mk.push({ name, count: count - data.c });
        }
      }
    });
    if (items_mk.length) {
      alert($t('battle.repairMissingShop'));
      return;
    }
    if (items_is.length) {
      if (!confirm($t('battle.repairConfirmBuy'))) {
        return;
      }
      $battle.node.repairall.innerHTML = '<li>...</li>';
      equips.forEach((eq) => {
        eq.node.repair.innerHTML = '<li>...</li>';
        eq.node.condition.innerHTML = '<span>...</span>';
        eq.node.link.innerHTML = '';
      });
      await $item.buy(items_is);
    }

    $battle.load_repair(equips);
  },
  calc_repair: function (equips = $battle.equips) {
    const cost = {};
    equips.forEach((eq) => {
      const requires = $battle.eqitems[eq.info.eid]?.m;
      if (!requires) {
        return;
      }
      Object.entries(requires).forEach(([id, count]) => {
        if (!(id in cost)) {
          cost[id] = 0;
        }
        cost[id] += count;
      });
    });
    if (!Object.keys(cost).length) {
      return null;
    } else {
      return cost;
    }
  },
  load_repair: async function (equips) {
    $battle.node.repairall.innerHTML = '<li>...</li>';
    (equips || $battle.equips).forEach((eq) => {
      eq.node.repair.innerHTML = '<li>...</li>';
      eq.node.condition.innerHTML = '<span>...</span>';
      eq.node.link.innerHTML = '';
    });

    let data;
    if (equips) {
      const eqids = equips.map((eq) => `eqids[]=${eq.info.eid}`).join('&');
      data = `postoken=${$battle.postoken}&${eqids}`; //&replace_charms=on
    }
    const html = await $ajax.fetch('?s=Bazaar&ss=am&screen=repair', data);
    const doc = $doc(html);
    const error = get_message(doc);
    if (error) {
      popup(error);
      $battle.load_items();
      //return;
    }

    $battle.postoken = $id('equipform', doc).elements.postoken.value;
    $battle.eqitems = $util.extractInlineJson(html, 'eqitems', {});
    $battle.itemdata = $util.extractInlineJson(html, 'itemdata', {});
    $battle.load_dynjs(doc);

    const appendRepairRow = (parent, count, data) => {
      const li = $element('li', parent);
      $element('span', li, [`${count} × ${data.n}`, '.hvut-bt-mat-name']);
      $element('span', li, [data.c, '.hvut-bt-mat-stock']);
      if (data.c < count) {
        li.classList.add('hvut-warn');
      }
    };

    $battle.equips.forEach((eq) => {
      eq.node.repair.innerHTML = '';
      eq.data.charms_damaged = false;
      const requires = $battle.eqitems[eq.info.eid]?.m;
      if (requires) {
        Object.entries(requires).forEach(([id, count]) => {
          if (id > 61900 && id < 64999) {
            eq.data.charms_damaged = true;
            return;
          }
          appendRepairRow(eq.node.repair, count, $battle.itemdata[id]);
        });
      }
      $battle.update_link(eq);
    });

    $battle.node.repairall.innerHTML = '';
    const cost = $battle.calc_repair();
    if (cost) {
      Object.entries(cost).forEach(([id, count]) => {
        if (id > 61900 && id < 64999) {
          return;
        }
        appendRepairRow($battle.node.repairall, count, $battle.itemdata[id]);
      });
    } else {
      $element('li', $battle.node.repairall, [$t('battle.noRepairNeeded'), '.hvut-bt-empty']);
    }

    $persona.check_warning(doc);
  },
  update_link: function (eq) {
    eq.node.name.classList.remove('hvut-warn');
    eq.node.link.innerHTML = '';
    if (eq.info.condition === 0 || eq.info.energy === 0) {
      eq.node.name.classList.add('hvut-warn');
      $element('span', eq.node.link, $t('battle.unusableUntilRepaired'));
    } else if (eq.data.charms_damaged) {
      eq.node.name.classList.add('hvut-warn');
      $element('a', eq.node.link, { textContent: $t('battle.replaceCharms'), href: `?s=Bazaar&ss=am&screen=modify&eqids=${eq.info.eid}` });
    } else if (eq.info.condition < 100 || (eq.info.energy ?? 100) < 100) {
      //$element('span', eq.node.link, 'Needs repair');
    }
  },
  hover_repair: function (eid) {
    const prev = $battle.current;
    const current = eid && $battle.get(eid);
    if (prev === current) {
      return;
    }
    if (prev) {
      $battle.current = null;
      prev.node.repair.remove();
    }
    if (current) {
      $battle.current = current;
      $battle.node.div.appendChild(current.node.repair);
      $battle.node.repairall.classList.add('hvut-none');
    } else {
      $battle.node.repairall.classList.remove('hvut-none');
    }
  },
  buy_items: async function (name, count) {
    if (!confirm($t('battle.confirmBuyItem', { count, name }))) {
      return;
    }
    const items = [{ name, count }];
    await $item.buy(items);
    $battle.load_items();
  },
  load_items: async function () {
    $battle.node.items.innerHTML = '';
    await $item.load();

    if (!$item.list) {
      return;
    }
    $battle.node.items.innerHTML = '';
    const items = Object.entries($config.settings.equipPanelItemInventory);
    let dummy;
    if (items.length < 9) {
      dummy = 9 - items.length;
    } else {
      dummy = 3 - (items.length % 3 || 3);
    }
    while (dummy-- > 0) {
      items.push(['#']);
    }
    items.forEach(([name, count]) => {
      if (name.startsWith('#')) {
        $element('li', $battle.node.items);
        return;
      }
      const stock = $item.count(name);
      const dataset = { action: 'buy', item: name, count };
      const li = $element('li', $battle.node.items, { dataset });
      $element('span', li, [name, '.hvut-bt-item-name']);
      $element('span', li, [stock, '.hvut-bt-item-qty']);
      if (stock < count) {
        li.classList.add('hvut-warn');
      }
    });

    $config.set('items', $item.count());
  },
};

// BASIC CSS
$id('csp').dataset.ss = _query.ss || 'ch';

GM_addStyle(/*css*/`
  :root {
    --color-font-default: #5C0D11;
    --color-font-light: #9B4E03;
    --color-font-invalid: #666;
    --color-font-invert: #fff;
    --color-font-highlight: #c00;
    --color-font-warn: #e00;
    --color-font-bonus: #03c;
    --color-border-default: #5C0D11;
    --color-border-light: #9B4E03;
    --color-border-alpha: #5C0D1136;
    --color-bg-default: #EDEBDF;
    --color-bg-back: #E3E0D1;
    --color-bg-light: #fff;
    --color-bg-alpha: #fff9;
    --color-bg-invalid: #ccc6;
    --color-bg-invert: #5C0D11;
    --color-bg-h1: #edb;
    --color-bg-h2: #E3E0D1;

    --color-equip-Ultimate: #dcf;
    --color-equip-Peerless: #fbb;
    --color-equip-Legendary: #fd8;
    --color-equip-Magnificent: #bdf;
    --color-equip-Exquisite: #ce9;
    --color-equip-Superior: #ccc;

    --color-item-Consumable: #00B000;
    --color-item-Artifact: #0000FF;
    --color-item-Trophy: #461B7E;
    --color-item-Token: #254117;
    --color-item-Crystal: #BA05B4;
    --color-item-MonsterFood: #489EFF;
    --color-item-Material: #FF0000;
    --color-item-Collectable: #0000FF;

    --color-warn-bg: #fd9;
    --color-warn-alpha: #fd9c;
    --color-warn-unread: #fcc;
    --color-exp-bar: #9cf;
    --color-ab-max: #333;
    --color-ab-cap: #03c;
    --color-ab-up: #c00;
    --color-ab-font: #fff;
    --color-ab-slot: #333;
    --color-mm-equip: #c00;
    --color-mm-item: #090;
    --color-mm-credits: #03c;
    --color-mm-hath: #c0c;
  }

  input[type='text'], input[type='number'] { margin: 0 5px; padding: 2px 4px; border-width: 1px; line-height: 16px; }
  input[type='text'][readonly], input[type='number'][readonly] { color: var(--color-font-invalid); }
  input[type='number'] { -moz-appearance: textfield; }
  input[type='number']::-webkit-outer-spin-button, input[type='number']::-webkit-inner-spin-button { -webkit-appearance: none; }
  input[type='button'] { font-weight: bold; margin: 0 5px; padding: 1px 3px; border-width: 2px; border-radius: 5px; line-height: 16px; }
  input[type='checkbox'] { width: 16px; height: 16px; margin: 0 2px; position: relative; top: 0; vertical-align: middle; }
  textarea { margin: 5px; padding: 4px; border-width: 1px; line-height: 20px; }
  select { margin: 0 5px; padding: 2px; border-width: 1px; height: calc(4em/3 + 6px); }
  select[size] { height: auto; }
  select[size] option:checked { background-color: revert; color: revert; }

  .hvut-label input { display: none; }
  .hvut-label input + span { position: relative; display: inline-block; width: 14px; height: 14px; border: 1px solid var(--color-border-light); background-color: unset; vertical-align: middle; }
  .hvut-label:hover input + span { border-color: var(--color-border-default); background-color: var(--color-bg-alpha); }
  .hvut-label input[type='checkbox'] + span { border-radius: 3px; }
  .hvut-label input[type='radio'] + span { border-radius: 50%; }
  .hvut-label input[type='checkbox']:checked + span::before { content: ''; position: absolute; top: 1px; left: 4px; width: 3px; height: 7px; border-width: 0 3px 3px 0; border-style: solid; border-color: var(--color-border-default); transform: rotate(45deg); }
  .hvut-label input[type='radio']:checked + span::before { content: ''; position: absolute; top: 3px; left: 3px; width: 8px; height: 8px; background-color: var(--color-bg-invert); border-radius: 50%; }
  .hvut-scrollbar-none { padding: 0; scrollbar-width: none; }
  .hvut-scrollbar-none::-webkit-scrollbar { display: none; }
  .hvut-scrollbar-none option { margin: 0; border: 0; padding: 3px; }

  #csp { height: 720px !important; margin-bottom: 48px; }
  #mainpane { width: auto; }
  .csps { visibility: hidden; }
  .csps > img { display: none; }
  .cspp { overflow-y: auto; }
  .fc2, .fc4 { display: inline; }

  .hvut-warn { color: var(--color-font-warn) !important; }
  .hvut-warn2 { background-color: var(--color-bg-invert) !important; color: var(--color-font-invert) !important; }
  .hvut-bonus { color: var(--color-font-bonus) !important; }
  .hvut-none { display: none !important; }
  .hvut-none-cont .hvut-none-item { display: none; }
  .hvut-cphu, .hvut-cphu-sub > * { cursor: pointer; }
  .hvut-cphu:hover, .hvut-cphu-sub > *:hover { text-decoration: underline; }
  .hvut-spaceholder { flex-grow: 1; }
  .hvut-side { position: absolute; width: 100px; display: flex; flex-direction: column; }
  .hvut-side input { margin: 3px 0; padding: 1px; white-space: normal; }
  .hvut-side input:hover { z-index: 1; }
  .hvut-side .hvut-side-margin { margin-bottom: 10px; }
  .hvut-side .hvut-side-top { border-bottom-right-radius: 0; border-bottom-left-radius: 0; margin-bottom: 0; }
  .hvut-side .hvut-side-mid { border-radius: 0; margin-top: -2px; margin-bottom: 0; }
  .hvut-side .hvut-side-bottom { border-top-left-radius: 0; border-top-right-radius: 0; margin-top: -2px; }

  /* old style equiplist */
  .equiplist { font-weight: normal; }
  .eqp { margin: 5px; width: auto; }
  .eqp:hover { background-color: var(--color-bg-alpha); }
  .eqp > div:last-child { position: relative; padding: 1px 5px; line-height: 20px; white-space: nowrap; }
  .eqp > div:last-child:not([onclick]) { color: var(--color-font-light); }
  .eqp > div:last-child[style*='color'] { box-shadow: 0 0 0 2px inset; }
  div.hvut-eqp-customname::after { visibility: hidden; content: attr(data-eqname); position: absolute; bottom: 0; left: 0; min-width: 100%; padding: inherit; background-color: inherit; }
  div.hvut-eqp-customname:hover::after { visibility: visible; }
  p.hvut-eqp-category { margin: 10px 0 5px; padding: 2px 5px; border: 1px solid var(--color-border-default); font-size: 10pt; font-weight: bold; background-color: var(--color-bg-h1); }
  p.hvut-eqp-type { margin: 10px 5px 5px; padding: 2px 5px; border: 1px solid var(--color-border-default); font-size: 10pt; font-weight: bold; }
  div + div.hvut-eqp-border { margin-top: 11px; }
  div + div.hvut-eqp-border::before { content: ''; position: absolute; margin-top: -6px; width: 100%; border-top: 1px solid var(--color-border-default); }
  .hvut-none-cont div.hvut-eqp-border { margin-top: 0; }
  .hvut-none-cont div.hvut-eqp-border::before { content: none; }
  /* */

  #equiplist { position: relative; }
  #equiplist td { padding: 3px; font-weight: normal; border-color: var(--color-border-alpha); }
  #equiplist td:nth-child(n+2) { text-align: center; white-space: nowrap; }
  #equiplist .hvut-eqp-category > td { padding: 10px; border-top-width: 3px; font-size: 10pt; font-weight: bold; background-color: var(--color-bg-h1); }
  #equiplist .hvut-eqp-type > td { padding: 10px; border-top-width: 2px; font-size: 10pt; font-weight: bold; background-color: var(--color-bg-h2); }
  #equiplist .hvut-eqp-border > td { border-top-width: 3px; border-top-style: double; }
  #equiplist .lc { height: auto; min-height: 24px; }
  .lc > input, .lr > input { display: none; }
  .hvut-eqp-filter-on .hvut-eqp-hidden { display: none; }
  .hvut-eqp-profit { background-color: var(--color-bg-alpha); color: var(--color-font-highlight); }
  .hvut-eqp-level ~ .hvut-eqp-upgrade { display: none; }
  .hvut-eqp-level.hvut-eqp-upgrade { background-color: var(--color-bg-alpha); }
  .hvut-eqp-note { width: 90px; }
  .hvut-eqp-note input { width: 80px; margin: 0; font-size: 9pt; }
  .hvut-eqp-scroll { margin-bottom: 5px; }
  .hvut-eqp-scroll input { margin: 5px; padding: 2px 5px; border-width: 1px; border-radius: 0; }

  .itemlist { user-select: auto !important; }
  .it, .it ~ td { padding-top: 7px; }
  .hvut-item-Consumable { color: var(--color-item-Consumable); }
  .hvut-item-Artifact { color: var(--color-item-Artifact); }
  .hvut-item-Trophy { color: var(--color-item-Trophy); }
  .hvut-item-Token { color: var(--color-item-Token); }
  .hvut-item-Crystal { color: var(--color-item-Crystal); }
  .hvut-item-MonsterFood { color: var(--color-item-MonsterFood); }
  .hvut-item-Material { color: var(--color-item-Material); }
  .hvut-item-Collectable { color: var(--color-item-Collectable); }
`);

if ($config.settings.equipColor) {
  GM_addStyle(/*css*/`
    .hvut-equip-Ultimate { background-color: var(--color-equip-Ultimate) !important; }
    .hvut-equip-Peerless { background-color: var(--color-equip-Peerless) !important; }
    .hvut-equip-Legendary { background-color: var(--color-equip-Legendary) !important; }
    .hvut-equip-Magnificent { background-color: var(--color-equip-Magnificent) !important; }
    .hvut-equip-Exquisite { background-color: var(--color-equip-Exquisite) !important; }
    .hvut-equip-Superior { background-color: var(--color-equip-Superior) !important; }
  `);
}

if ($id('stats_scrollable')) {
  GM_addStyle(/*css*/`
    #stats_scrollable .spc { width: auto; font-weight: bold; }
    #stats_scrollable table { font-size: 9pt; }
    #stats_scrollable td:first-child { min-width: 45px; padding-left: 3px; color: var(--color-font-highlight); }
    #stats_scrollable td:last-child { white-space: nowrap; }
    .hvut-ch-expand #eqch_left { width: 660px; }
    .hvut-ch-expand #eqch_stats { width: 560px; }
    .hvut-ch-expand #stats_scrollable { column-count: 2; column-rule: 1px dotted; column-gap: 10px; height: 631px; padding: 5px 50px 5px 10px; line-height: 18px; overflow: visible; }
    .hvut-ch-expand .hvut-ch-break { break-before: column; }
    .hvut-ch-expand .hvut-ch-break ~ table { width: 300px; text-align: left; }
    .hvut-ch-expand .hvut-ch-break ~ table tr { display: inline-block; width: 50%; }
  `);
  $xpath('.//div[contains(@class, "spc")][contains(., "Compromise")]')?.classList.add('hvut-ch-break');
  $id('eqch_outer').classList.add('hvut-ch-expand');
}

{
  // DISABLE FONT ENGINE
  _window.common.get_dynamic_digit_string = function (n) { return `<div class="fc4 far fcb"><div>${n.toLocaleString()}</div></div>`; };

  // DISABLE POPUP
  const onkeydown = document.onkeydown;
  if (onkeydown) {
    document.onkeydown = (e) => { if (e.target.nodeName === 'INPUT' || e.target.nodeName === 'TEXTAREA') { return; } onkeydown(e); };
  }
  //document.addEventListener('keydown', (e) => { if (e.target.nodeName === 'INPUT' || e.target.nodeName === 'TEXTAREA') { e.stopPropagation(); } }, true);
}

if ($config.settings.equipHoverFunctions) {
  // EQUIPMENT KEY FUNCTIONS
  document.addEventListener('keydown', (e) => {
    if (e.target.nodeName === 'INPUT' && e.target.type === 'text' || e.target.nodeName === 'TEXTAREA') {
      return;
    }
    const div = $qs('[data-eid]:hover');
    if (div) {
      if (e.key === 'C') {
        div.dispatchEvent(new MouseEvent('mouseover'));
        // ss=am, hveqc.js
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', which: 99, keyCode: 99 }));
        // ss=eq, hvc.js
        document.dispatchEvent(new KeyboardEvent('keypress', { key: 'c', which: 99, keyCode: 99 }));
      }
      const eq = $equip.parse.elem(div);
      if (!eq) {
        return;
      }
      const key = e.key.toUpperCase();
      if (key === 'V') {
        window.open($util.buildEquipUrl(eq.info.eid, eq.info.key), '_blank');
      } else if (key === 'Z') {
        if (_query.screen !== 'purchase') {
          window.open(`?s=Bazaar&ss=am&screen=modify&eqids=${eq.info.eid}`);
        }
      } else if (key === 'L') {
        prompt($t('equip.forumLink'), $util.buildEquipBBCode(eq.info.eid, eq.info.key, eq.info.name));
      } else if (key === 'K') {
        $equip.namecode(eq);
        prompt($t('equip.forumLink'), $util.buildEquipBBCode(eq.info.eid, eq.info.key, eq.data.namecode));
      }
    }
  });

  // EQUIPMENT MOUSE FUNCTIONS
  document.addEventListener('dblclick', () => {
    const div = $qs('[data-eid]:hover');
    if (div) {
      window.open($util.buildEquipUrl(div.dataset.eid, div.dataset.key), '_blank');
    }
  });
}

if ($config.settings.equipTouchFunctions) {
  // EQUIPMENT TOUCH FUNCTIONS
  function handleAction(target) {
    const div = target?.closest('[data-eid]');
    if (!div) {
      return;
    }
    window.open($util.buildEquipUrl(div.dataset.eid, div.dataset.key), '_blank');
  }

  let lastTap = 0;
  document.addEventListener('touchend', (event) => {
    const now = Date.now();
    if (now - lastTap < 300) {
      const target = document.elementFromPoint(event.changedTouches[0].clientX, event.changedTouches[0].clientY);
      handleAction(target);
    }
    lastTap = now;
  });

  let touchTimer = null;
  document.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    touchTimer = setTimeout(() => {
      const target = document.elementFromPoint(touch.clientX, touch.clientY);
      handleAction(target);
    }, 500);
  });

  document.addEventListener('touchend', () => {
    clearTimeout(touchTimer);
  });

  document.addEventListener('touchmove', () => {
    clearTimeout(touchTimer);
  });
}


// TOP MENU
function translateStaminaText(text) {
  return $tMap('top.staminaText', text, text);
}

_top.node = {};
_top.menu = {
  'Character': { s: 'Character', ss: 'ch', default: 'CH' },
  'Equipment': { s: 'Character', ss: 'eq', default: 'EQ' },
  'Abilities': { s: 'Character', ss: 'ab', default: 'AB' },
  'Training': { s: 'Character', ss: 'tr', default: 'TR', server: 'persistent' },
  'Item Inventory': { s: 'Character', ss: 'it', default: 'IT' },
  'Settings': { s: 'Character', ss: 'se', default: 'SE' },

  'Item Shop': { s: 'Bazaar', ss: 'is', default: 'IS' },
  'The Shrine': { s: 'Bazaar', ss: 'ss', default: 'SS' },
  'The Market': { s: 'Bazaar', ss: 'mk', default: 'MK' },
  'Monster Lab': { s: 'Bazaar', ss: 'ml', default: 'ML', server: 'persistent' },
  'MoogleMail': { s: 'Bazaar', ss: 'mm', default: 'MM' },
  'Weapon Lottery': { s: 'Bazaar', ss: 'lt', default: 'LT', server: 'persistent' },
  'Armor Lottery': { s: 'Bazaar', ss: 'la', default: 'LA', server: 'persistent' },

  //'The Armory': { s: 'Bazaar', ss: 'am', label: 'AM', default: 'AM', title: 'The Armory' },
  'Organize': { g: 'Armory', s: 'Bazaar', ss: 'am', screen: 'organize', default: 'OR' },
  'Modify': { g: 'Armory', s: 'Bazaar', ss: 'am', screen: 'modify', default: 'MO' },
  'Repair': { g: 'Armory', s: 'Bazaar', ss: 'am', screen: 'repair', default: 'RE' },
  'Soulbind': { g: 'Armory', s: 'Bazaar', ss: 'am', screen: 'soulbind', default: 'SB' },
  'Purchase': { g: 'Armory', s: 'Bazaar', ss: 'am', screen: 'purchase', default: 'PU' },
  'Sell': { g: 'Armory', s: 'Bazaar', ss: 'am', screen: 'sell', default: 'SL' },
  'Salvage': { g: 'Armory', s: 'Bazaar', ss: 'am', screen: 'salvage', default: 'SA' },

  'The Arena': { s: 'Battle', ss: 'ar', default: 'AR' },
  'The Tower': { s: 'Battle', ss: 'tw', default: 'TW', server: 'isekai' },
  'Ring of Blood': { s: 'Battle', ss: 'rb', default: 'RB' },
  'GrindFest': { s: 'Battle', ss: 'gr', default: 'GR' },
  'Item World': { s: 'Battle', ss: 'iw', default: 'IW' },
};
Object.entries(_top.menu).forEach(([key, m]) => {
  const localized = $tMap('top.menu', key, null);
  m.label = localized?.label || m.default;
  m.title = localized?.title || key;
  if (!m.href) {
    m.href = `?s=${m.s}&ss=${m.ss}` + (m.screen ? `&screen=${m.screen}` : '');
  }
});

_top.init = function () {
  _top.node.div = $element('div', null, ['#hvut-top'], { mouseenter: () => { _top.create(); } });

  const menu_div = $element('div', _top.node.div, ['.hvut-top-menu']);
  _top.node.menu = {};
  if ($config.settings.topMenuIntegration) {
    _top.node.menu['MENU'] = $element('div', menu_div, [`/<span class="hvut-top-menu-btn">${$icons.svg('menu')}</span>`]);
  } else {
    Object.values(_top.menu).forEach((m) => {
      const g = m.g || m.s;
      if (!_top.node.menu[g]) {
        _top.node.menu[g] = $element('div', menu_div, [`/<span>${g.toUpperCase()}</span>`]);
      }
    });
  }

  const links_div = $element('div', _top.node.div, ['.hvut-top-links']);
  const links = $config.settings.topMenuLinks.slice();
  const new_mail = $id('nav_mail')?.textContent.trim();
  if (new_mail && !links.includes('MoogleMail')) {
    links.push('MoogleMail');
  }
  const curS = _query.s || 'Character';
  const curSS = _query.ss || 'ch';
  const curScreen = _query.screen || '';
  links.forEach((b) => {
    let m = _top.menu[b];
    if (!m) {
      const [title, label, href, server] = b.split('|').map((e) => e.trim());
      m = { title, label, href, server };
    }
    if (!m.label || m.server && m.server !== _server.name) {
      return;
    }
    let label = m.label;
    let cn = '';
    if (b === 'MoogleMail' && new_mail) {
      label = `[${new_mail}]`;
      cn = 'hvut-top-ygm';
    }
    if (label.startsWith('{#')) {
      label = m.default;
    }
    const isActive = m.s && m.s === curS && m.ss === curSS && (!m.screen || m.screen === curScreen);
    const iconHtml = (!cn && $icons.paths[b]) ? $icons.svg(b) : '';
    const a = $element('a', links_div, { href: m.href, innerHTML: `${iconHtml}${label}` });
    if (cn) {
      a.classList.add(cn);
    }
    if (isActive) {
      a.classList.add('hvut-top-active');
    }
    $element('span', a, m.title);
  });

  _top.node.stamina = $element('div', _top.node.div, ['!width: 90px;', `/<span>${$t('top.stamina', { value: _player.stamina })}</span>`]);
  _top.node.level = $element('div', _top.node.div, ['!width: 60px;', `/<span>Lv.${_player.level}</span>`]);
  _top.node.difficulty = $element('div', _top.node.div, ['!width: 80px;', `/<span>${$tMap('dfct', _player.difficulty)}</span>`]);
  _top.node.persona = $element('div', _top.node.div, ['!width: 110px;', `/<span>${$t('top.switchPersona')}</span>`]);
  if ($config.settings.reNotification) {
    $re.hv();
  }
  $element('div', _top.node.div, ['.hvut-top-placeholder']);
  _top.node.server = $element('div', _top.node.div, ['!width: 80px;', `/<span>${_server.name.toUpperCase()}</span>`]);

  _top.node.config = $element('div', _top.node.div, ['!width: 30px;']);
  $element('span', _top.node.config, ['#hvut-top-config-icon', `/${$icons.svg('settings', 'hvut-ico-lg')}`], () => { $config.open(); });

  $id('navbar').after(_top.node.div);
};

_top.create = function () {
  if (_top.inited) {
    return;
  }
  _top.inited = true;

  const ul = {};
  Object.entries(_top.menu).forEach(([key, m]) => {
    if (m.server && m.server !== _server.name) {
      return;
    }
    const g = m.g || m.s;
    if (!ul[g]) {
      if ($config.settings.topMenuIntegration) {
        if (!_top.node.menu['SUB']) {
          _top.node.menu['SUB'] = $element('div', _top.node.menu['MENU'], ['.hvut-top-sub']);
        }
        ul[g] = $element('ul', _top.node.menu['SUB']);
        $element('li', ul[g], [g, '.hvut-top-menu-s']);
      } else {
        const menu_sub = $element('div', _top.node.menu[g], ['.hvut-top-sub']);
        ul[g] = $element('ul', menu_sub);
      }
    }
    const li = $element('li', ul[g]);
    $element('a', li, { href: m.href, innerHTML: `${$icons.svg(key)}${m.title}` });
  });

  const stamina_sub = $element('div', _top.node.stamina, ['.hvut-top-sub hvut-top-stamina']);
  if (_server.persistent) {
    _top.node.stamina_form = $element('form', stamina_sub, { method: 'POST' }, { submit: (e) => { _top.stamina_submit(e); } });
    $input('hidden', _top.node.stamina_form, { name: 'recover', value: 'stamina' });
    $input('submit', _top.node.stamina_form, { value: $t('top.useRestorative'), disabled: _player.stamina >= $config.settings.disableStaminaRestorative, style: 'width: 200px;' });
    _top.node.stamina.addEventListener('mouseenter', _top.stamina_create);
  }
  $element('p', stamina_sub, translateStaminaText(_player.condition));
  if (_player.accuracy) {
    $element('p', stamina_sub, [translateStaminaText(_player.accuracy), '.hvut-warn']);
  }

  if (_player.level !== 500) {
    const exec = /([0-9,]+) \/ ([0-9,]+)\s*Next: ([0-9,]+)/.exec($id('level_details').textContent);
    const exp = parseInt(exec[1].replace(/,/g, ''));
    const up = parseInt(exec[2].replace(/,/g, ''));
    const next = parseInt(exec[3].replace(/,/g, ''));
    const level_start = $util.calcLevelExp(_player.level);
    const level_exp = exp - level_start;
    const level_up = up - level_start;
    const pct = ((level_exp / level_up) * 100).toFixed(2);
    const level_sub = $element('div', _top.node.level, ['.hvut-top-sub']);
    $element('p', level_sub, $t('top.expTotal', { exp: exp.toLocaleString(), up: up.toLocaleString() }));
    $element('p', level_sub, $t('top.expNext', { next: next.toLocaleString() }));
    $element('p', level_sub, $t('top.expCurrent', { exp: level_exp.toLocaleString(), up: level_up.toLocaleString(), pct }));
    $element('div', level_sub, ['.hvut-top-exp', `/<div style="width: ${pct}%;"></div>`]);
  }

  const server_sub = $element('div', _top.node.server, ['.hvut-top-sub hvut-top-server']);
  if (_server.persistent) {
    const server_on = `${$icons.svg('persistent', 'hvut-ico-shrine')} ${$t('top.persistent')}`;
    const server_to = `${$icons.svg('isekai', 'hvut-ico-portal')} ${$t('top.isekai')}`;
    $element('a', server_sub, { href: '/isekai/', innerHTML: `<p>${$t('top.currentMode', { mode: server_on })}</p><p>${$t('top.clickToSwitch', { mode: server_to })}</p>` });
  } else {
    const server_on = `${$icons.svg('isekai', 'hvut-ico-portal')} ${$t('top.isekai')}`;
    const server_to = `${$icons.svg('persistent', 'hvut-ico-shrine')} ${$t('top.persistent')}`;
    $element('a', server_sub, { href: '/', innerHTML: `<p>${$t('top.currentMode', { mode: server_on })}</p><p>${_server.season}</p><p>${$t('top.clickToSwitch', { mode: server_to })}</p>` });
  }

  const config_sub = $element('div', _top.node.config, ['.hvut-top-sub hvut-top-config']);
  $element('div', config_sub, [`/${$icons.svg('settings')} ${$t('top.hvutSettings')}`], () => { $config.open(); });
  if ($id('mbsettings')) { // monsterbation
    config_sub.appendChild($id('mbsettings'));
    $id('mbsettings').firstElementChild.className = '';
    GM_addStyle(/*css*/`
      #mbsettings { position: relative; }
      #mbprofile { top: 100%; left: 0; min-width: 100%; box-sizing: border-box; font-weight: normal; }
    `);
  }
};

_top.stamina_create = async function () {
  if (_top.stamina_create.inited) {
    return;
  }
  _top.stamina_create.inited = true;
  const p = $element('p', _top.node.stamina_form, $t('common.loading'));
  await $item.once();
  const items = ['Caffeinated Candy', 'Energy Drink'].filter((e) => $item.count(e));
  if (items.length) {
    items.forEach((e) => { $element('p', _top.node.stamina_form, `${translateStaminaText(e)} (${$item.count(e)})`); });
    p.remove();
  } else {
    p.textContent = $t('top.noRestorative');
  }
};

_top.stamina_submit = function (e) {
  if ($config.settings.confirmStaminaRestorative && !confirm($t('top.confirmRestorative'))) {
    e.preventDefault();
  }
};

GM_addStyle(/*css*/`
  #navbar { display: none; }

  #hvut-top { display: flex; align-items: center; position: relative; height: 30px; padding: 4px 0; border-bottom: 1px solid var(--color-border-default); font-size: 9.5pt; line-height: 30px; font-weight: bold; z-index: 10; white-space: nowrap; cursor: default; }
  #hvut-top > div { display: flex; align-items: center; justify-content: center; position: relative; height: 30px; margin: 0 4px; }
  #hvut-top a { display: block; text-decoration: none; }

  .hvut-top-warn { background-color: var(--color-warn-bg); }
  .hvut-top-message { position: absolute !important; top: 100%; left: -1px; width: 100%; margin: 0 !important; padding: 2px 0; border: 1px solid var(--color-border-default); background-color: var(--color-warn-alpha); color: var(--color-font-warn); z-index: -1; pointer-events: none; }

  .hvut-top-sub { visibility: hidden; position: absolute; top: 100%; left: -6px; padding: 6px; border-width: 0 1px 1px; border-style: solid; border-color: var(--color-border-default); background-color: var(--color-bg-default); line-height: 22px; }
  div:hover > .hvut-top-sub { visibility: visible; }
  .hvut-top-sub select { display: block; margin: 0; }
  .hvut-top-stamina > p { width: 220px; border-top: 1px solid var(--color-border-default); white-space: normal; }
  .hvut-top-stamina > p:first-child { border-top: 0; }
  .hvut-top-exp { position: relative; width: 300px; height: 8px; margin: 0 auto; border: 1px solid var(--color-border-default); background-color: var(--color-bg-alpha); }
  .hvut-top-exp::after { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(to right, var(--color-border-default) 1px, transparent 1px) repeat -1px 0 / 30px; }
  .hvut-top-exp > div { position: absolute; top: 0; left: 0; height: 100%; background-color: var(--color-exp-bar); }
  .hvut-top-placeholder { flex-grow: 1; }
  .hvut-top-server { left: auto; right: -6px; }
  .hvut-top-config { left: auto; right: -6px; }
  .hvut-ico { display: inline-block; width: 18px; height: 18px; vertical-align: middle; flex-shrink: 0; }
  .hvut-ico-lg { width: 20px; height: 20px; vertical-align: middle; }
  .hvut-ico-char { color: #7A1C1C; }
  .hvut-ico-bazaar { color: #9B5A0A; }
  .hvut-ico-shrine { color: #246F96; }
  .hvut-ico-ml { color: #2E7D32; }
  .hvut-ico-armory { color: #3D4F6F; }
  .hvut-ico-soul { color: #6A3EA1; }
  .hvut-ico-battle { color: #B51A1A; }
  .hvut-ico-portal { color: #5B3B9E; }

  .hvut-top-config > div { display: flex; align-items: center; gap: 6px; margin: 4px; text-align: left; cursor: pointer; }
  #hvut-top-config-icon { display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 4px; color: var(--color-font-default); cursor: pointer; box-sizing: border-box; }
  #hvut-top-config-icon:hover { background-color: var(--color-bg-light); color: var(--color-font-light); }

  .hvut-top-menu { display: flex; align-items: center; }
  .hvut-top-menu > div { display: flex; align-items: center; position: relative; height: 30px; margin: 0 4px; }
  .hvut-top-menu span { font-size: 11pt; color: var(--color-font-light); }
  .hvut-top-menu-btn { display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border: 1px solid transparent; border-radius: 4px; box-sizing: border-box; }
  .hvut-top-menu > div:hover .hvut-top-menu-btn { background-color: var(--color-bg-light); border-color: var(--color-border-alpha); color: var(--color-font-default); }
  .hvut-top-menu .hvut-top-sub { width: max-content; }
  .hvut-top-menu ul { float: left; margin: 0 0 0 6px; padding: 0; list-style: none; text-align: left; line-height: 22px; }
  .hvut-top-menu ul:first-child { margin-left: 0; }
  .hvut-top-menu a { display: flex !important; align-items: center; gap: 6px; margin: 2px 0; padding: 2px 6px; border-radius: 4px; }
  .hvut-top-menu a:hover { background-color: var(--color-bg-light); }
  .hvut-top-menu-s { padding: 0 6px; background-color: var(--color-bg-invert); color: var(--color-font-invert); }

  .hvut-top-links { display: flex; align-items: center; gap: 2px; }
  .hvut-top-links > a { display: inline-flex !important; align-items: center; gap: 4px; position: relative; height: 26px; margin: 0; padding: 0 6px; font-size: 10pt; line-height: 24px; border-radius: 4px; border: 1px solid transparent; box-sizing: border-box; transition: background-color 0.12s, border-color 0.12s; }
  .hvut-top-links > a:hover { background-color: var(--color-bg-light); border-color: var(--color-border-alpha); }
  .hvut-top-links > a.hvut-top-active { background-color: var(--color-bg-h1); border-color: var(--color-border-light); color: var(--color-font-default); }
  .hvut-top-links > a > span { display: none; position: absolute; top: 100%; left: 0; margin-top: 4px; margin-left: 0; padding: 2px 6px; background-color: var(--color-bg-light); color: var(--color-font-light); border: 1px solid var(--color-border-light); border-radius: 4px; font-size: 9.5pt; line-height: 20px; font-weight: normal; pointer-events: none; z-index: 20; }
  .hvut-top-links > a:hover > span { display: block; }
  .hvut-top-ygm { color: transparent !important; background: url('/y/mmail/ygm.png') no-repeat center center; animation: ygm 0.5s ease-in-out 10 alternate; filter: brightness(200%); }
  .hvut-top-ygm:hover { color: var(--color-font-highlight) !important; background-image: none; animation: none; filter: none; }
  @keyframes ygm { from { opacity: 1; } to { opacity: 0.3; } }
`);

_top.init();

// DIFFICULTY CHANGER
const $dfct = {
  node: {
    div: _top.node.difficulty,
    button: _top.node.difficulty.firstElementChild,
  },
  list: ['Normal', 'Hard', 'Nightmare', 'Hell', 'Nintendo', 'IWBTH', 'PFUDOR'],

  init: function () {
    const ch_style = $config.get('ch_style', {});
    if (ch_style.difficulty !== _player.difficulty) {
      ch_style.difficulty = _player.difficulty;
      $config.set('ch_style', ch_style);
    }
    $dfct.node.div.addEventListener('mouseenter', $dfct.create);
  },
  create: function () {
    if ($dfct.sub) {
      return;
    }
    $dfct.sub = $element('div', $dfct.node.div, ['.hvut-top-sub']);
    const options = $dfct.list.map((d, i) => `${i + 1}:${$tMap('dfct', d)}`).reverse();
    $dfct.selector = $input(['select', options], $dfct.sub, { size: $dfct.list.length, className: 'hvut-scrollbar-none', style: 'width: 80px;' }, { change: () => {
      $dfct.selector.disabled = true;
      $dfct.change($dfct.selector.value);
    } });
    $dfct.selector.value = $dfct.list.indexOf(_player.difficulty) + 1;
  },
  change: async function (value) {
    $dfct.node.button.textContent = '(D1...)';
    let html = await $ajax.fetch('?s=Character&ss=se');
    let doc = $doc(html);
    $dfct.node.button.textContent = '(D2...)';
    const data = new FormData($qs('#settings_outer form', doc));
    data.set('difflevel', value);
    data.set('submit', 'Apply Changes');
    const url_data = new URLSearchParams(data);
    html = await $ajax.fetch('?s=Character&ss=se', url_data, 'POST');
    doc = $doc(html);
    $dfct.set_button(doc);
  },
  set_button: function (doc) {
    const value = $util.parseLevelReadout($id('level_readout', doc)?.textContent)?.difficulty;
    if (!value) {
      $dfct.node.button.textContent = '(D: ERROR)';
      return;
    }
    _player.difficulty = value;
    $dfct.node.button.textContent = $tMap('dfct', value);
    if ($dfct.selector) {
      $dfct.selector.value = $dfct.list.indexOf(value) + 1;
      $dfct.selector.disabled = false;
    }
    const ch_style = $config.get('ch_style', {});
    ch_style.difficulty = value;
    $config.set('ch_style', ch_style);
  },
};

$dfct.init();

// PERSONA & EQUIPMENT SET CHANGER
const $persona = {
  node: {
    div: _top.node.persona,
    button: _top.node.persona.firstElementChild,
  },
  json: $config.get('persona', {}),

  init: function () {
    if ($id('persona_form')) {
      if (!$persona.check_p()) {
        $persona.change_e();
      } else {
        $persona.set_button();
      }
    } else if (!$persona.json.pset || !$persona.json.eset) {
      $persona.change_p();
    } else {
      $persona.set_button();
    }
    $persona.check_warning();
    $persona.node.div.addEventListener('mouseenter', $persona.create);
  },
  create: function () {
    const json = $persona.json;
    if (!json.pset || !json.eset) {
      return;
    }
    if ($persona.sub) {
      return;
    }
    $persona.sub = $element('div', $persona.node.div, ['.hvut-top-sub']);

    $persona.selector_p = $input('select', $persona.sub, { size: json.plen, className: 'hvut-scrollbar-none', style: 'width: 110px;' }, { change: () => {
      $persona.selector_p.disabled = true;
      $persona.change_p($persona.selector_p.value);
    } });
    for (let i = 1; i <= json.plen; i++) {
      $element('option', $persona.selector_p, { value: i, text: json[i].name });
    }
    $persona.selector_p.value = json.pset;

    $persona.selector_e = $input('select', $persona.sub, { size: json.elen, className: 'hvut-scrollbar-none', style: 'width: 110px;' }, { change: () => {
      $persona.selector_e.disabled = true;
      $persona.change_e($persona.selector_e.value);
    } });
    for (let i = 1; i <= json.elen; i++) {
      $element('option', $persona.selector_e, { value: i, text: json[json.pset][i].name || `Set ${i}` });
    }
    $persona.selector_e.value = json.eset;
  },
  check_p: function (doc) {
    const json = $persona.json;
    const pset = parseInt($id('persona_form', doc).elements.persona_set.value);
    const plen = $id('persona_form', doc).elements.persona_set.options.length;
    const checked = pset === json.pset;

    Array.from($id('persona_form', doc).elements.persona_set.options).forEach((o) => {
      const pset = parseInt(o.value);
      const pname = o.text;
      if (!json[pset]) {
        json[pset] = {};
      }
      json[pset].name = pname;
    });

    json.pset = pset;
    json.plen = plen;
    json.pname = json[pset].name;
    $persona.set_value();
    return checked;
  },
  check_e: function (doc) {
    const json = $persona.json;
    const pset = json.pset;
    const eset = parseInt($qs('img[src$="_on.png"]', doc).src.match(/set(\d+)_on/)[1]);
    const elen = $id('eqsl', doc).childElementCount;

    for (let i = 1; i <= elen; i++) {
      if (!json[pset][i]) {
        json[pset][i] = { name: '' };
      }
    }

    json.eset = eset;
    json.elen = elen;
    json.ename = json[pset][eset].name;
    $persona.set_value();
  },
  change_p: async function (pset) {
    $persona.node.button.textContent = '(P...)';
    $dfct.node.button.textContent = '(D...)';
    const html = await $ajax.fetch('?s=Character&ss=ch', pset ? `persona_set=${pset}` : null);
    const doc = $doc(html);
    $persona.check_p(doc);
    if ($persona.selector_p) {
      $persona.selector_p.value = $persona.json.pset;
      $persona.selector_p.disabled = false;
    }
    $persona.change_e();
    $dfct.set_button(doc);
  },
  change_e: async function (eset) {
    $persona.node.button.textContent = '(E...)';
    const html = await $ajax.fetch('?s=Character&ss=eq', eset ? `equip_set=${eset}` : null);
    const doc = $doc(html);
    $persona.check_e(doc);
    const json = $persona.json;
    if ($persona.selector_e) {
      for (let i = 1; i <= json.elen; i++) {
        const ename = json[json.pset][i].name;
        $persona.selector_e.options[i - 1].text = ename || `Set ${i}`;
      }
      $persona.selector_e.value = json.eset;
      $persona.selector_e.disabled = false;
    }
    $persona.set_button();
    $persona.load_dynjs(doc);
    $persona.check_warning(doc);
  },
  set_button: function () {
    $persona.node.button.textContent = $persona.json.ename || `${$persona.json.pname.slice(0, 10)} [${$persona.json.eset}]`;
  },
  load_dynjs: async function (doc) {
    await $equip.fetchDynjs(doc);
    $persona.save_equipset(doc);
    $persona.parse_stats_pane(doc);
    if (_query.s === 'Battle') {
      $battle?.create();
    } else if (['eq', 'ab', 'it', 'se'].includes(_query.ss)) {
      location.href = location.href;
    }
  },
  set_value: function (name, value) {
    const json = $persona.json;
    if (name) {
      json[json.pset][json.eset][name] = value;
    }
    if (name === 'name') {
      json.ename = value;
      $persona.set_button();
    }
    $config.set('persona', json);
  },
  get_value: function (name) {
    const json = $persona.json;
    return json[json.pset][json.eset][name];
  },
  save_equipset: function (doc) {
    const equipset = $qsa('.eqb', doc).map((d) => {
      const eq = $equip.parse.elem(d.children[1]);
      const slot = d.children[0].textContent;
      if (!eq) {
        return { slot };
      }
      const { category, name, customname, eid, key } = eq.info;
      return { slot, category, name, customname, eid, key };
    });
    $config.set('equipset', equipset);
  },
  check_warning: function (doc) {
    _top.node.message?.remove();
    _top.node.div.classList.remove('hvut-top-warn');
    _top.node.persona.firstElementChild.classList.remove('hvut-warn');
    _top.node.stamina.firstElementChild.classList.remove('hvut-warn', 'hvut-bonus');
    _player.warn = $qsa('#stamina_restore > div > div', doc).map((d) => d.textContent.trim()).filter((d) => d).map((w) => $tMap('top.warnMap', w));

    if (_player.warn.length) {
      if (_query.s === 'Battle') {
        _top.node.message = _top.node.message || $element('div', null, ['.hvut-top-message']);
        _top.node.message.textContent = $t('top.warnPrefix') + _player.warn.join(', ');
        _top.node.div.appendChild(_top.node.message);
      }
      _top.node.div.classList.add('hvut-top-warn');
      _top.node.persona.firstElementChild.classList.add('hvut-warn');
    }
    if (_player.condition.includes('Stamina: Exhausted') || _player.accuracy || _player.stamina <= $config.settings.warnLowStamina) {
      _top.node.div.classList.add('hvut-top-warn');
      _top.node.stamina.firstElementChild.classList.add('hvut-warn');
    } else if (_player.condition.includes('Stamina: Great')) {
      _top.node.stamina.firstElementChild.classList.add('hvut-bonus');
    }
  },
  parse_stats_pane: function (doc) {
    const stats = {};
    $qsa('#stats_scrollable > table', doc).forEach((table) => {
      const type = table.previousElementSibling.textContent;
      Array.from(table.rows).forEach((tr) => {
        const text = tr.cells[0].textContent;
        let value = parseFloat(text);
        if (text.endsWith('%')) {
          value = Math.round(value * 100) / 10000;
        }
        let name = tr.cells[1].textContent;
        const atkMatch = /(Mainhand|Offhand|Magic) Attack/.exec(type);
        if (atkMatch) {
          const attack_type = atkMatch[1];
          if (/(Crushing|Piercing|Slashing|Void) Damage/.test(name)) {
            name = `${attack_type} Damage`;
          } else if (/Damage Bonus|Accuracy|Crit Multiplier/.test(name)) {
            name = `${attack_type} ${name}`;
          }
        } else if (type === 'Damage Mitigation') {
          name += ' Mitigation';
        } else if (type === 'Spell Damage Bonus') {
          name += ' Affinity';
        } else if (type === 'Effective Proficiency') {
          name += ' Prof';
        }

        stats[name] = value;
      });
    });

    let fighting_style;
    if ('Coalesced Mana on spell hit' in stats) {
      fighting_style = 'Staff';
    } else if ('Offhand Damage' in stats) {
      if ('Domino Strike on hit' in stats) {
        fighting_style = 'Niten Ichiryu';
      } else {
        fighting_style = 'Dualwield';
      }
    } else {
      if ('Domino Strike on hit' in stats) {
        fighting_style = 'Two-Handed';
      } else if ('Counter-Attack on block/parry' in stats) {
        fighting_style = 'One-Handed';
      } else {
        fighting_style = 'Unarmed';
      }
    }
    stats['Fighting Style'] = fighting_style;
    const ch_style = { level: _player.level, difficulty: _player.difficulty, 'Fighting Style': fighting_style };
    const spell_type = ['Fire', 'Cold', 'Elec', 'Wind', 'Holy', 'Dark'].sort((a, b) => stats[`${b} Affinity`] - stats[`${a} Affinity`])[0];
    const spell_damage = stats[`${spell_type} Affinity`];
    if (fighting_style === 'Staff' || spell_damage >= 1.5) {
      const prof_type = (spell_type === 'Holy') ? 'Divine Prof' : (spell_type === 'Dark') ? 'Forbidden Prof' : 'Elemental Prof';
      const prof = stats[prof_type];
      const prof_factor = Math.max(0, Math.min(1, prof / _player.level - 1));
      stats['Spell Type'] = spell_type;
      stats['Spell Damage Bonus'] = spell_damage;
      stats['Proficiency Factor'] = prof_factor;
      ch_style['Spell Type'] = spell_type;
      ch_style['Proficiency Factor'] = Math.round(prof_factor * 1000) / 1000;
    } else {
      ch_style['Attack Damage'] = stats['Mainhand Damage'];
    }
    $config.set('ch_style', ch_style);
    return stats;
  },
};

$persona.init();


// BOTTOM
_bottom.node = {};

_bottom.init = function () {
  _bottom.node.div = $element('div', $id('csp'), ['#hvut-bottom']);

  if ($config.settings.showCredits === 2) {
    _bottom.show_credits();
  }
  if ($config.settings.showEquipCapacity === 2 || $config.settings.showEquipCapacity === 1 && _query.s === 'Battle') {
    _bottom.show_equip();
  }
  if ($config.settings.trainingNotification && _query.ss !== 'tr') {
    _bottom.tr.init();
  }
  if ($config.settings.lotteryNotification) {
    _bottom.lt.init();
  }
};

_bottom.show_credits = async function () {
  _bottom.node.credits = $element('div', _bottom.node.div, ['.hvut-bottom-item hvut-bottom-credits', `/${$icons.svg('credits')}<span class="hvut-bottom-loading">${$t('common.loading')}</span>`]);
  let credits;
  if ($id('networth')) {
    credits = parse_price($id('networth').textContent);
    $id('networth').remove();
  } else {
    const html = await $ajax.fetch('?s=Bazaar&ss=is');
    const doc = $doc(html);
    credits = parse_price($id('networth', doc).textContent);
  }
  _bottom.node.credits.innerHTML = `${$icons.svg('credits')}<span class="hvut-bottom-label hvut-shrink">C</span><span class="hvut-bottom-label">Credits</span><span class="hvut-bottom-val">${credits.toLocaleString()}</span>`;
};

_bottom.show_equip = async function () {
  _bottom.node.equip = $element('div', _bottom.node.div, ['.hvut-bottom-item hvut-bottom-equip', `/${$icons.svg('Organize')}<span class="hvut-bottom-loading">${$t('common.loading')}</span>`]);
  const html = await $ajax.fetch('?s=Bazaar&ss=am&screen=organize');
  const cap = $util.parseInventoryCapacity(html);
  if (!cap) { return; }
  const { usage, capacity, free } = cap;
  const label = $t('bottom.equipCapacity').replace(/[:：]\s*$/, '');
  _bottom.node.equip.innerHTML = `${$icons.svg('Organize')}<span class="hvut-bottom-label hvut-shrink">E</span><span class="hvut-bottom-label">${label}</span><span class="hvut-bottom-val">${usage} / ${capacity}</span>`;
  if (free < $config.settings.warnEquipCapacity) {
    popup(`<p style="color: #e00; font-weight: bold;">${$t('bottom.inventoryFull')}</p>`);
    _bottom.node.equip.classList.add('hvut-warn2');
  } else if (free < capacity / 2) {
    _bottom.node.equip.classList.add('hvut-warn');
  }
};

_bottom.tr = {
  node: {},
  json: $config.get('tr_notif', {}, 'hvut_'),

  init: function () {
    const json = _bottom.tr.json;
    if (!json.current_name && !json.next_name && !json.error) {
      return;
    }
    _bottom.tr.node.div = $element('div', _bottom.node.div, ['.hvut-bottom-item hvut-bottom-tr', `/${$icons.svg('Training')}`]);
    _bottom.tr.node.link = $element('a', _bottom.tr.node.div, { href: '/?s=Character&ss=tr', textContent: $t('bottom.initializing') });
    _bottom.tr.node.clock = $element('span', _bottom.tr.node.div, ['.hvut-bottom-time hvut-tr-time']);
    if (json.error) {
      _bottom.tr.node.link.textContent = json.error;
    } else if (json.current_name) {
      _bottom.tr.node.link.innerHTML = `<span class="hvut-shrink">T</span><span>${json.current_name} [${json.current_level}]</span>`;
    }
    _bottom.tr.clock();
  },
  clock: function () {
    const json = _bottom.tr.json;
    const remain = json.current_end - Date.now();
    if (remain > 0) {
      _bottom.tr.node.clock.textContent = time_format(remain);
      setTimeout(_bottom.tr.clock, 1000);
    } else {
      _bottom.tr.node.link.textContent = $t('common.loading');
      _bottom.tr.node.clock.textContent = '';
      _bottom.tr.load();
    }
  },
  load: async function (post) {
    const html = await $ajax.fetch('/?s=Character&ss=tr', post);
    const doc = $doc(html);
    if (!$id('train_outer', doc)) {
      _bottom.tr.node.link.textContent = $t('bottom.waiting');
      setTimeout(_bottom.tr.clock, 60000);
      return;
    }
    const json = _bottom.tr.json;
    const level = {};
    Array.from($id('train_table', doc).rows).slice(1).forEach((tr) => {
      level[tr.cells[0].textContent] = parseInt(tr.cells[4].textContent);
    });
    json.error = '';
    if ($id('train_progress', doc)) {
      json.current_name = $id('train_progcnt', doc).previousElementSibling.textContent;
      json.current_level = level[json.current_name] + 1 || 1;
      json.current_end = /var end_time = (\d+);/.exec(html)[1] * 1000;
      _bottom.tr.node.link.innerHTML = `<span class="hvut-shrink">T</span><span>${json.current_name} [${json.current_level}]</span>`;
      _bottom.tr.clock();
    } else if (json.next_name) {
      const error = get_message(doc);
      if (error) {
        json.error = error;
        _bottom.tr.node.link.textContent = json.error;
        setTimeout(_bottom.tr.clock, 60000);
      } else if (level[json.next_name] < json.next_level) {
        if ($qs(`img[onclick*="training.start_training(${json.next_id})"]`, doc)) {
          _bottom.tr.load(`start_train=${json.next_id}`);
        } else {
          json.error = $t('bottom.cantStartTraining');
          _bottom.tr.node.link.textContent = json.error;
          setTimeout(_bottom.tr.clock, 60000);
        }
      } else {
        _bottom.tr.node.link.textContent = $t('bottom.trainingFinished');
      }
    } else {
      _bottom.tr.node.link.textContent = $t('bottom.trainingFinished');
    }
    $config.set('tr_notif', json, 'hvut_');
  },
};

_bottom.lt = {
  node: { lt: {}, la: {} },

  init: function () {
    $element('div', _bottom.node.div, ['.hvut-spaceholder']);
    _bottom.lt.show('lt');
    _bottom.lt.show('la');
  },
  apply_style: function (ss_node, lottery, now) {
    ss_node.div.classList.remove('hvut-warn2', 'hvut-lt-check');
    if (lottery.date - now < 3600000) {
      ss_node.div.classList.add('hvut-warn2');
    } else if (lottery.check) {
      ss_node.div.classList.add('hvut-lt-check');
    }
  },
  show: function (ss) {
    const json = $config.get('lt_notif', { lt: {}, la: {} }, 'hvut_');
    const lottery = json[ss];
    const now = Date.now();
    if (lottery.date > now && lottery.hide) {
      return;
    }
    const ss_node = _bottom.lt.node[ss];
    const icoKey = ss === 'lt' ? 'Weapon Lottery' : 'Armor Lottery';
    ss_node.div = $element('div', _bottom.node.div, ['.hvut-bottom-item hvut-lt-div', `/${$icons.svg(icoKey)}`]);
    ss_node.equip = $element('a', ss_node.div, { textContent: $t('common.loading'), href: `/?s=Bazaar&ss=${ss}`, target: (_server.persistent ? '_self' : '_blank') });
    ss_node.time = $element('span', ss_node.div, ['.hvut-bottom-time hvut-lt-time', '--:--']);

    if (lottery.date > now) {
      if (lottery.equip) {
        const checked = $equip.filter.equip($config.settings.lotteryFilters, lottery.equip);
        if (lottery.check !== checked) {
          lottery.check = checked;
          $config.set('lt_notif', json, 'hvut_');
        }
      }
      _bottom.lt.apply_style(ss_node, lottery, now);
      ss_node.equip.textContent = lottery.equip;
      ss_node.equip.title = lottery.equip;
      ss_node.time.textContent = time_format(lottery.date - now, 1);
    } else {
      ss_node.div.classList.add('hvut-warn2');
      _bottom.lt.load(ss);
    }
  },
  load: async function (ss) {
    const html = await $ajax.fetch(`/?s=Bazaar&ss=${ss}`);
    const doc = $doc(html);
    const eqname = $id('lottery_eqname', doc);
    if (!eqname) {
      _bottom.lt.node[ss].equip.textContent = $t('bottom.failedToLoad');
      return;
    }
    const text = $id('rightpane', doc).lastElementChild.textContent;
    const json = $config.get('lt_notif', { lt: {}, la: {} }, 'hvut_');
    const lottery = json[ss];
    const now = Date.now();
    let date = Date.now();
    let margin = 0;
    let closed = false;
    const drawMatch = /Today's drawing is in (?:(\d+) hours?)?(?: and )?(?:(\d+) minutes?)?/.exec(text);
    if (drawMatch) {
      date += (60 * parseInt(drawMatch[1] || 0) + parseInt(drawMatch[2] || 0)) * 60000;
      margin = 2;
    } else if (text.includes("Today's ticket sale is closed")) {
      margin = 10;
      closed = true;
    } else {
      throw new Error('Parsing Error');
    }
    const mm = (new Date(date)).getUTCMinutes();
    if (date && (mm < 1 || 60 - mm <= margin)) {
      date = Math.round(date / 3600000) * 3600000;
    }
    lottery.id = parseInt(/lottery=(\d+)/.exec($qs('img[src*="lottery_prev_a.png"]', doc)?.getAttribute('onclick'))[1] || 0) + 1;
    lottery.equip = eqname.textContent;
    lottery.date = date;
    lottery.check = $equip.filter.equip($config.settings.lotteryFilters, lottery.equip);
    lottery.hide = !$config.settings.lotteryNotification;
    $config.set('lt_notif', json, 'hvut_');
    if (!closed && lottery.check) {
      const date_text = eqname.previousElementSibling.textContent;
      popup(`<p>${date_text}</p><p style="color: #e00; font-weight: bold;">${lottery.equip}</p>`);
    }
    const ss_node = _bottom.lt.node[ss];
    _bottom.lt.apply_style(ss_node, lottery, now);
    ss_node.equip.textContent = lottery.equip;
    ss_node.equip.title = lottery.equip;
    ss_node.time.textContent = time_format(lottery.date - now, 1);
  },
};

GM_addStyle(/*css*/`
  #hvut-bottom { position: absolute; display: flex; align-items: center; gap: 6px; top: calc(100% + 6px); left: -1px; right: -1px; padding: 4px 8px; min-height: 34px; border: 1px solid var(--color-border-default); border-radius: 6px; background-color: var(--color-bg-default); box-shadow: 0 2px 6px rgba(92, 13, 17, 0.08); box-sizing: border-box; font-size: 9.5pt; line-height: 20px; }
  #hvut-bottom:empty { display: none; }
  #hvut-bottom .hvut-shrink { display: none; }
  #hvut-bottom:has(> :nth-child(6)) .hvut-shrink { display: inline; }
  #hvut-bottom:has(> :nth-child(6)) .hvut-shrink + span { display: none; }
  #hvut-bottom:has(> :nth-child(6)) > .hvut-bottom-item { padding: 0 8px; }
  #hvut-bottom:has(> :nth-child(6)) .hvut-lt-div > a { max-width: 240px; }
  #hvut-bottom .hvut-ico { width: 16px; height: 16px; flex-shrink: 0; }
  #hvut-bottom > .hvut-spaceholder { flex: 1 1 0; min-width: 8px; margin: 0; border: 0; padding: 0; background: none; }
  #hvut-bottom > .hvut-bottom-item { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 10px; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: #FAF9F4; color: var(--color-font-default); box-sizing: border-box; white-space: nowrap; transition: background-color 0.15s ease, border-color 0.15s ease; }
  #hvut-bottom > .hvut-bottom-tr:hover, #hvut-bottom > .hvut-lt-div:hover { background-color: #FFFDF8; border-color: var(--color-font-light); }
  #hvut-bottom .hvut-bottom-label { font-size: 9pt; color: var(--color-font-light); font-weight: bold; }
  #hvut-bottom .hvut-bottom-val { font-weight: bold; font-variant-numeric: tabular-nums; color: var(--color-font-default); }
  #hvut-bottom .hvut-bottom-loading { font-size: 9pt; color: var(--color-font-invalid); }
  #hvut-bottom a { color: inherit; text-decoration: none; font-weight: bold; }
  #hvut-bottom a:hover { text-decoration: underline; }
  #hvut-bottom .hvut-bottom-time { display: inline-flex; align-items: center; justify-content: center; height: 18px; padding: 0 6px; border-radius: 4px; background-color: var(--color-bg-h2); color: var(--color-font-default); font-size: 8.5pt; font-weight: bold; font-variant-numeric: tabular-nums; box-sizing: border-box; }
  #hvut-bottom .hvut-bottom-time:empty { display: none; }
  #hvut-bottom .hvut-tr-time { min-width: 58px; }
  #hvut-bottom .hvut-lt-time { min-width: 44px; }
  #hvut-bottom .hvut-lt-div > a { max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  #hvut-bottom > .hvut-warn { background-color: #FFF3D6; border-color: #D49A3A; color: #7A4400; }
  #hvut-bottom > .hvut-warn .hvut-bottom-label, #hvut-bottom > .hvut-warn .hvut-bottom-val { color: #7A4400; }
  #hvut-bottom > .hvut-warn2 { background-color: #FDE8E8; border-color: #D9534F; color: #B80000; }
  #hvut-bottom > .hvut-warn2 .hvut-bottom-label, #hvut-bottom > .hvut-warn2 .hvut-bottom-val { color: #B80000; }
  #hvut-bottom > .hvut-warn2 .hvut-bottom-time { background-color: rgba(217, 83, 79, 0.18); color: #B80000; }
  #hvut-bottom > .hvut-lt-check { background-color: #FDE3A7; border-color: #C98212; color: #5C0D11; box-shadow: inset 0 0 0 1px rgba(201, 130, 18, 0.22); }
  #hvut-bottom > .hvut-lt-check .hvut-bottom-time { background-color: rgba(155, 78, 3, 0.16); color: #5C0D11; }
`);

_bottom.init();


//* [1] Character - Character
$router.register('character', () => _query.s === 'Character' && _query.ss === 'ch' || !!$id('persona_outer'), () => {
  const _ch = {};
  _ch.persona = $id('persona_form').elements.persona_set.value;

  _ch.exp = {
    node: {},
    total: _window.total_exp,
    table: [null, { total: 0 }],
    prof: {},

    init: function () {
      _ch.exp.node.div = $element('div', $id('attr_outer'), ['.hvut-ch-div'], { input: () => { _ch.exp.calc(); } });
      $input(['button', $t('ch.expSim')], _ch.exp.node.div, null, () => { _ch.exp.open(); });
    },
    open: function () {
      _ch.exp.node.div.innerHTML = '';
      $qs('img[onclick*="do_attr_post"]').style.visibility = 'hidden';
      $id('prof_outer').classList.add('hvut-ch-prof');

      $qsa('#prof_outer tr').forEach((tr) => {
        const p = { tr: tr };
        const name = tr.cells[0].textContent;
        _ch.exp.prof[name] = p;
        p.current = parseFloat(tr.cells[1].textContent);
        p.exp = _ch.exp.get_exp(p.current);
        tr.cells[1].textContent = p.current;
        $element('td', tr);
        $element('td', tr);
      });
      _ch.exp.node.level = $input(['number', null, $t('ch.charLevel'), 'before'], _ch.exp.node.div, { value: _player.level, min: 1, max: 600, style: 'width: 50px;' });
      const ass = $config.get('tr_level', {})['Assimilator'] || 0;
      _ch.exp.node.ass = $input(['number', null, $t('ch.assimilatorLevel'), 'before'], _ch.exp.node.div, { value: ass, min: 0, max: 25, style: 'width: 30px;' });
      _ch.exp.calc();
    },
    get_exp: function (level) {
      const num = parseInt(level);
      const dec = level % 1;
      if (!_ch.exp.table[num]) {
        _ch.exp.table[num] = { total: $util.calcLevelExp(num) };
      }
      let exp = _ch.exp.table[num].total;
      if (dec) {
        if (!_ch.exp.table[num].next) {
          _ch.exp.table[num].next = _ch.exp.get_exp(num + 1) - exp;
        }
        exp += Math.round(_ch.exp.table[num].next * dec);
      }
      return exp;
    },
    get_level: function (exp, level) {
      level = parseInt(level) || 1;
      while (exp >= _ch.exp.table[level].total) {
        level++;
        if (!_ch.exp.table[level]) {
          _ch.exp.table[level] = { total: _ch.exp.get_exp(level) };
        }
      }
      level--;
      if (!_ch.exp.table[level].next) {
        _ch.exp.table[level].next = _ch.exp.table[level + 1].total - _ch.exp.table[level].total;
      }
      return level + (exp - _ch.exp.table[level].total) / _ch.exp.table[level].next;
    },
    calc: function () {
      const level = parseFloat(_ch.exp.node.level.value);
      const ass = parseInt(_ch.exp.node.ass.value);
      if (isNaN(level) || level < 1 || level > 600 || isNaN(ass) || ass < 0 || ass > 25) {
        return;
      }

      _window.total_exp = _ch.exp.get_exp(level);
      _window.update_usable_exp();
      _window.update_display('str');

      const exp_gain = _window.total_exp - _ch.exp.total;
      const prof_gain = Math.max(0, exp_gain * 4 * (1 + ass * 0.1));
      Object.values(_ch.exp.prof).forEach((p) => {
        p.level = _ch.exp.get_level(p.exp + prof_gain, p.current);
        p.tr.cells[2].textContent = '+' + (p.level - p.current).toFixed(3);
        p.tr.cells[3].textContent = p.level.toFixed(3);
      });
    },
  };

  GM_addStyle(/*css*/`
    #attr_table tr:last-child > td { padding-top: 10px !important; }
    .hvut-ch-div { position: absolute; margin: -25px 0 0 40px; font-size: 10pt; line-height: 22px; text-align: left; }
    .hvut-ch-div label { margin: 0 5px; }
    .hvut-ch-div label > input { text-align: right; }
    .hvut-ch-prof { width: 640px !important; font-size: 10pt; }
    .hvut-ch-prof > div { width: 310px !important; margin: 0 5px; }
    .hvut-ch-prof td:nth-child(1) { width: 105px !important; }
    .hvut-ch-prof td:nth-child(2) { width: 60px !important; }
    .hvut-ch-prof td:nth-child(3) { width: 65px; color: var(--color-font-highlight); }
    .hvut-ch-prof td:nth-child(4) { width: 60px; font-weight: bold; }

    /* --- 新增 Hath 迷你面板样式 --- */
    .hath-panel {
        position: fixed;
        z-index: 9999;
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 3px;
        padding: 2px 4px;
        background: rgba(245, 245, 245, 0.95);
        border: 1px solid #999;
        border-radius: 3px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        cursor: move;
        font-family: Arial, sans-serif;
        font-size: 12px;
        user-select: none;
        height: 20px;
        white-space: nowrap;
    }
    .hath-panel button {
        cursor: pointer;
        padding: 0 4px;
        border: 1px solid #777;
        background: linear-gradient(to bottom, #fff, #ddd);
        border-radius: 2px;
        font-size: 12px;
        height: 14px;
        line-height: 12px;
        color: #333;
    }
    .hath-panel button:hover { background: #ccc; border-color: #555; }
    .hath-price-box {
        font-weight: bold;
        color: #c0392b;
        font-size: 12px;
        margin-left: 2px;
    }
  `);

  // ============================================================
  //   Hath 迷你面板 (拖曳 + 位置記憶 + 匯率查詢)
  // ============================================================
  (function () {
    const STORAGE_KEY = 'hath_panel_pos';
    const panel = $element('div', document.body, ['.hath-panel', { title: $t('ch.hathDragTitle') }]);

    let top = 725;
    let left = 10;
    try {
      const savedPos = localStorage.getItem(STORAGE_KEY);
      if (savedPos) {
        const pos = JSON.parse(savedPos);
        const maxTop = Math.max(0, window.innerHeight - 50);
        const maxLeft = Math.max(0, window.innerWidth - 100);
        top = Math.max(0, Math.min(maxTop, parseInt(pos.top) || 0));
        left = Math.max(0, Math.min(maxLeft, parseInt(pos.left) || 0));
      }
    } catch (e) { /* fallback to default position */ }
    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;

    $element('button', panel, $t('ch.buyHath'), () => { window.open('https://e-hentai.org/exchange.php?t=hath', '_blank'); });
    $element('button', panel, $t('ch.buyPerks'), () => { window.open('https://e-hentai.org/hathperks.php', '_blank'); });
    const priceDiv = $element('div', panel, ['.hath-price-box', 'Hath: ...']);

    let startX, startY, initialLeft, initialTop;
    function onMouseMove(e) {
      panel.style.left = `${initialLeft + e.clientX - startX}px`;
      panel.style.top = `${initialTop + e.clientY - startY}px`;
    }
    function onMouseUp() {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ top: panel.style.top, left: panel.style.left }));
      } catch (e) { /* ignore storage quota errors */ }
    }
    panel.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON') { return; }
      startX = e.clientX;
      startY = e.clientY;
      const rect = panel.getBoundingClientRect();
      initialLeft = rect.left;
      initialTop = rect.top;
      e.preventDefault();
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });

    $ajax.fetch('https://e-hentai.org/exchange.php?t=hath')
      .then((response) => {
        const doc = $doc(response);
        const priceElement = doc.querySelector('td:nth-of-type(5)');
        const match = priceElement?.textContent.trim().match(/[\d,]+/);
        priceDiv.textContent = match ? `Hath: ${match[0]}` : 'Hath: Err';
      })
      .catch(() => { priceDiv.textContent = 'Hath: Fail'; });
  })();

  _ch.exp.init();
  const _ch_stats = $persona.parse_stats_pane();
  //$persona.mage_stats(_ch_stats);
});
// [END 1] Character - Character */


//* [2] Character - Equipment
$router.register('equipment', () => _query.s === 'Character' && _query.ss === 'eq', () => {
  const _eq = {};
  _eq.node = {};

  _eq.init = function () {
    _eq.equiplist = $equip.list.div($id('eqsb'), false);
    _eq.equiplist.forEach((eq) => {
      const div = $element('div', eq.node.wrapper.firstElementChild, ['.hvut-eq-info']);
      if (eq.info.upgrade_cap) {
        $element('span', div, [`${eq.info.upgrade} / ${eq.info.iw}`]);
      } else {
        $element('span', div, [`Lv. ${eq.info.level}`, (!eq.info.tradeable ? '.hvut-eq-untradeable' : '')]);
      }
      $element('span', div, eq.info.pab);
    });

    _eq.node.buttons = $element('div', [$id('eqch_left'), 'afterbegin'], ['.hvut-eq-buttons']);
    $input(['button', $t('eq.equipCode')], _eq.node.buttons, null, () => { _eq.equip_code(); });
    $input(['button', $t('eq.equipOverview')], _eq.node.buttons, null, () => { _eq.popup_init(); });
    _eq.node.equipset_name = $input('text', _eq.node.buttons, { value: $persona.json.ename || `Set ${$persona.json.eset}`, style: 'width: 100px; margin-left: auto; text-align: center;' });
    $input(['button', $t('common.save')], _eq.node.buttons, null, () => { $persona.set_value('name', _eq.node.equipset_name.value); });

    _eq.stats = $persona.parse_stats_pane();
    _eq.mage_stats();
    _eq.show_base();
  };

  _eq.show_base = async function () {
    const html = await $ajax.fetch('?s=Character&ss=ch');
    const doc = $doc(html);
    const base_table = $id('attr_table', doc);
    const stats_div = $id('stats_scrollable');
    ['Strength', 'Dexterity', 'Agility', 'Endurance', 'Intelligence', 'Wisdom'].forEach((pa) => {
      const base_node = $xpath(`.//td[contains(., "${pa}")]`, base_table, doc);
      const base = base_node.nextElementSibling.textContent;
      const stats_node = $xpath(`.//td[contains(text(), "${pa}")]`, stats_div);
      stats_node.textContent = `[${base}] ${pa}`;
    });
  };

  _eq.mage_stats = function () {
    const stats = _eq.stats;
    const spell_type = stats['Spell Type'];
    if (!spell_type) {
      return;
    }
    const magic_damage = stats['Magic Damage Bonus'];
    const spell_damage = stats['Spell Damage Bonus'];
    const magic_score = Math.round(magic_damage * (1 + spell_damage));
    const prof_factor = stats['Proficiency Factor'];
    const mit_reduction = Math.pow(prof_factor, 1.5) * 0.5;
    const cr = _eq.equiplist.map((eq) => parseFloat(/<div>Counter-resist<\/div><div>\+<span>(\d+(?:\.\d+)?)<\/span>/.exec(eq.data.html)?.[1] || 0)).reduce((s, e) => (s + e), 0) / 100;
    const spell_cr = cr + prof_factor / 2;
    const depr_factor = Math.max(0, Math.min(1, stats['Deprecating Prof'] / _player.level - 1));
    const depr_cr = cr + depr_factor / 2;
    const supp_factor = Math.min(1, stats['Supportive Prof'] / _player.level - 1); // -1 to 1
    const cure_bonus = supp_factor * (supp_factor > 0 ? 0.5 : 0.2);

    const div = $element('div', $id('eqch_stats'), ['.hvut-eq-stats']);
    $element('p', div, $t('eq.mageStats'));
    const table = $element('table', div);
    table.innerHTML = `<tbody>
      <tr><td>${magic_score}</td><td>${$t('eq.mageScore', { type: spell_type })}</td></tr>
      <tr><td>${prof_factor.toFixed(3)}</td><td>${$t('eq.profFactor')}</td></tr>
      <tr><td>${(mit_reduction * 100).toFixed(2)}%</td><td>${$t('eq.mitReduction')}</td></tr>
      <tr><td>${(spell_cr * 100).toFixed(2)}%</td><td>${$t('eq.spellCR', { type: spell_type })}</td></tr>
      <tr><td>${(depr_cr * 100).toFixed(2)}%</td><td>${$t('eq.deprCR')}</td></tr>
      <tr><td>${(cure_bonus * 100).toFixed(2)}%</td><td>${$t('eq.cureBonus')}</td></tr>
    </tbody>`;
  };

  _eq.equip_code = function () {
    const code = _eq.equiplist.map((eq) => $util.buildEquipBBCode(eq.info.eid, eq.info.key, eq.info.name));
    popup_text(code, 900, 150);
  };

  _eq.popup_init = function () {
    if (_eq.node.popups) {
      _eq.node.popups.classList.toggle('hvut-none');
      return;
    }
    _eq.node.popups = $element('div', document.body, ['.hvut-eq-popups', (_eq.equiplist.length > 6 ? '!width: 1690px;' : '')]);
    _eq.equiplist.forEach((eq) => {
      const div = $element('div', _eq.node.popups);
      eq.node.popup = $element('iframe', div, { src: $util.buildEquipUrl(eq.info.eid, eq.info.key), scrolling: 'no' }, { load: () => { _eq.popup_load(eq); } });
      if ($config.settings.equipShowCharms && eq.info.upgrade_cap) {
        _eq.charm_load(eq);
      }
    });
  };

  _eq.popup_load = function (eq) {
    eq.node.popup.dataset.loaded = '1';
    if ($config.settings.equipHideDropInfo) {
      const doc = eq.node.popup.contentDocument;
      const div = doc.querySelector('.showequip').children[2];
      div.innerHTML = '';
    }
    if ($config.settings.equipShowCharms && eq.info.upgrade_cap) {
      _eq.charm_append(eq);
    }
  };

  _eq.charm_load = async function (eq) {
    const html = await $ajax.fetch(`?s=Bazaar&ss=am&screen=modify&eqids=${eq.info.eid}`);
    const doc = $doc(html);
    eq.data.charms = $qsa('.eqcharm th', doc).map((th) => th.textContent);
    _eq.charm_append(eq);
  };

  _eq.charm_append = function (eq) {
    if (eq.node.charms) {
      return;
    }
    if (!eq.data.charms || eq.node.popup.dataset.loaded !== '1') {
      return;
    }
    const doc = eq.node.popup.contentDocument;
    const style = doc.createElement('style');
    style.innerHTML = /*css*/`
      .chm > div:nth-child(n+2) { line-height: 18px; color: #03c; }
    `;
    doc.head.appendChild(style);
    const div = doc.createElement('div');
    eq.node.charms = div;
    div.classList.add('ep', 'chm');
    switch (eq.data.charms.length) {
      case 0:
        return;
      case 1:
        div.classList.add('ep1');
        break;
      case 2:
      case 4:
        div.classList.add('ep2');
        break;
      default:
        div.classList.add('ep3');
        break;
    }
    div.insertAdjacentHTML('beforeend', `<div>${$t('eq.charms')}</div>`);
    const reg_charm = /(.+) \((Greater|Lesser)\)/;
    eq.data.charms.forEach((charm) => {
      const [, type, tier] = reg_charm.exec(charm);
      div.insertAdjacentHTML('beforeend', `<div>${type} (${tier[0]})</div>`);
    });
    doc.querySelector('.eq').appendChild(div);
  };

  if (_query.equip_slot) {
    $equip.list.table($qs('#equiplist > table'));
  } else {
    GM_addStyle(/*css*/`
      #csp[data-ss='eq'] #popup_box { margin-top: 12px; margin-left: -96px; }
      #csp[data-ss='eq'] #stats_scrollable > table:nth-last-of-type(2) td:first-child { min-width: 35px; }

      #eqsh { display: none; }
      #eqsl { margin-top: 15px; }
      #eqsb .eqb { padding: 0; height: auto; font-size: 10pt; line-height: 20px; text-align: center; overflow: hidden; }
      #eqsb .eqb > div:last-child { padding: 1px 0; }

      .hvut-eq-buttons { display: flex; width: 650px; margin: 5px auto; text-align: left; }
      .hvut-eq-info { position: absolute; top: 0; right: 0; font-size: 9pt; font-weight: normal; }
      .hvut-eq-info > span { display: inline-block; width: 60px; line-height: 16px; border-left: 1px solid var(--color-border-default); }
      .hvut-eq-untradeable { color: var(--color-font-highlight); }

      .hvut-eq-stats { position: absolute; bottom: 100px; right: 100%; margin-right: 10px; border: 2px solid var(--color-border-default); border-radius: 9px; padding: 5px 10px; }
      .hvut-eq-stats p { text-align: left; margin-bottom: 3px; font-size: 10pt; font-weight: bold; }
      .hvut-eq-stats table { font-size: 9pt; line-height: 18px; white-space: nowrap; }
      .hvut-eq-stats td:first-child { text-align:right; padding-right: 3px; color: var(--color-font-highlight); }
      .hvut-eq-stats td:last-child { text-align: left; }

      .hvut-eq-popups { display: flex; flex-wrap: wrap; position: relative; width: 1270px; padding: 5px 0; background-color: inherit; }
      .hvut-eq-popups div { width: 420px; height: 445px; border: 1px solid var(--color-border-default); margin: 5px -1px 0 0; }
      .hvut-eq-popups iframe { width: 100%; height: 100%; border: 0; }
    `);

    $persona.check_e();
    $persona.set_button();
    $persona.save_equipset();
    _eq.init();
  }
});
// [END 2] Character - Equipment */


//* [3] Character - Abilities
$router.register('abilities', () => _query.s === 'Character' && _query.ss === 'ab', () => {
  const _ab = {};
  _ab.abilities = {
    'HP Tank': { category: 'General', img: '3.png', pos: 0, unlock: [0, 25, 50, 75, 100, 120, 150, 200, 250, 300], point: [1, 2, 3, 3, 4, 4, 4, 5, 5, 5] },
    'MP Tank': { category: 'General', img: '3.png', pos: -34, unlock: [0, 30, 60, 90, 120, 160, 210, 260, 310, 350], point: [1, 2, 3, 3, 4, 4, 4, 5, 5, 5] },
    'SP Tank': { category: 'General', img: '3.png', pos: -68, unlock: [0, 40, 80, 120, 170, 220, 270, 330, 390, 450], point: [1, 2, 3, 3, 4, 4, 4, 5, 5, 5] },
    'Better Health Pots': { category: 'General', img: '1.png', pos: 0, unlock: [0, 100, 200, 300, 400], point: [1, 2, 3, 4, 5] },
    'Better Mana Pots': { category: 'General', img: '1.png', pos: -34, unlock: [0, 80, 140, 220, 380], point: [2, 3, 5, 7, 9] },
    'Better Spirit Pots': { category: 'General', img: '1.png', pos: -68, unlock: [0, 90, 160, 240, 400], point: [2, 3, 5, 7, 9] },
    '1H Damage': { category: 'One-handed', img: 'e.png', pos: -68, unlock: [0, 100, 200], point: [2, 3, 5] },
    '1H Accuracy': { category: 'One-handed', img: 'e.png', pos: -34, unlock: [50, 150], point: [1, 2] },
    '1H Block': { category: 'One-handed', img: 'e.png', pos: 0, unlock: [250], point: [3] },
    '2H Damage': { category: 'Two-handed', img: 'k.png', pos: -34, unlock: [0, 100, 200], point: [2, 3, 5] },
    '2H Accuracy': { category: 'Two-handed', img: 'k.png', pos: 0, unlock: [50, 150], point: [1, 2] },
    '2H Parry': { category: 'Two-handed', img: 'e.png', pos: -102, unlock: [50, 200], point: [2, 3] },
    'DW Damage': { category: 'Dual-wielding', img: 'j.png', pos: 0, unlock: [0, 100, 200], point: [2, 3, 5] },
    'DW Accuracy': { category: 'Dual-wielding', img: 'k.png', pos: -68, unlock: [50, 150], point: [1, 2] },
    'DW Crit': { category: 'Dual-wielding', img: 'k.png', pos: -102, unlock: [250], point: [3] },
    'Staff Spell Damage': { category: 'Staff', img: '9.png', pos: -68, unlock: [0, 100, 200], point: [2, 3, 5] },
    'Staff Accuracy': { category: 'Staff', img: 'v.png', pos: 0, unlock: [50, 150, 300], point: [1, 2, 3] },
    'Staff Damage': { category: 'Staff', img: 'k.png', pos: -136, unlock: [0], point: [3] },
    'Cloth Spellacc': { category: 'Cloth Armor', img: '5.png', pos: 0, unlock: [0, 120, 240], point: [2, 3, 5] },
    'Cloth Spellcrit': { category: 'Cloth Armor', img: '5.png', pos: -34, unlock: [0, 40, 90, 130, 190], point: [1, 2, 3, 5, 7] },
    'Cloth Castspeed': { category: 'Cloth Armor', img: '5.png', pos: -68, unlock: [150, 250], point: [2, 5] },
    'Cloth MP': { category: 'Cloth Armor', img: 'u.png', pos: -136, unlock: [0, 60, 110, 170, 230, 290, 350], point: [1, 2, 3, 3, 4, 4, 5] },
    'Light Acc': { category: 'Light Armor', img: '7.png', pos: -34, unlock: [0], point: [3] },
    'Light Crit': { category: 'Light Armor', img: '7.png', pos: 0, unlock: [0, 40, 90, 130, 190], point: [1, 2, 3, 5, 7] },
    'Light Speed': { category: 'Light Armor', img: '6.png', pos: -68, unlock: [150, 250], point: [2, 5] },
    'Light HP/MP': { category: 'Light Armor', img: '5.png', pos: -102, unlock: [0, 60, 110, 170, 230, 290, 350], point: [1, 2, 3, 3, 4, 4, 5] },
    'Heavy Crush': { category: 'Heavy Armor', img: 'j.png', pos: -34, unlock: [0, 75, 150], point: [3, 5, 7] },
    'Heavy Prcg': { category: 'Heavy Armor', img: 'a.png', pos: -102, unlock: [0, 75, 150], point: [3, 5, 7] },
    'Heavy Slsh': { category: 'Heavy Armor', img: 'j.png', pos: -68, unlock: [0, 75, 150], point: [3, 5, 7] },
    'Heavy HP': { category: 'Heavy Armor', img: 'u.png', pos: -102, unlock: [0, 60, 110, 170, 230, 290, 350], point: [1, 2, 3, 3, 4, 4, 5] },
    'Better Weaken': { category: 'Deprecating 1', img: '4.png', pos: 0, unlock: [70, 100, 130, 190, 250], point: [1, 2, 3, 5, 7] },
    'Faster Weaken': { category: 'Deprecating 1', img: 'b.png', pos: -68, unlock: [80, 165, 250], point: [3, 5, 7] },
    'Better Imperil': { category: 'Deprecating 1', img: 'a.png', pos: -68, unlock: [130, 175, 230, 285, 330], point: [1, 2, 3, 4, 5] },
    'Faster Imperil': { category: 'Deprecating 1', img: 'r.png', pos: 0, unlock: [140, 225, 310], point: [3, 5, 7] },
    'Better Blind': { category: 'Deprecating 1', img: 'r.png', pos: -34, unlock: [110, 130, 160, 190, 220], point: [1, 2, 3, 4, 5] },
    'Faster Blind': { category: 'Deprecating 1', img: '9.png', pos: -102, unlock: [120, 215, 275], point: [1, 2, 3] },
    'Mind Control': { category: 'Deprecating 1', img: '9.png', pos: -136, unlock: [80, 130, 170], point: [1, 3, 5] },
    'Better Silence': { category: 'Deprecating 2', img: 'c.png', pos: -170, unlock: [120, 170, 215], point: [3, 5, 7] },
    'Better Immobilize': { category: 'Deprecating 2', img: 'u.png', pos: 0, unlock: [250, 295, 340, 370, 400], point: [1, 2, 3, 4, 5] },
    'Better Slow': { category: 'Deprecating 2', img: 'c.png', pos: 0, unlock: [30, 50, 75, 105, 135], point: [1, 2, 3, 4, 5] },
    'Better Drain': { category: 'Deprecating 2', img: '2.png', pos: 0, unlock: [20, 50, 90], point: [2, 3, 5] },
    'Faster Drain': { category: 'Deprecating 2', img: 'n.png', pos: 0, unlock: [30, 70, 110, 150, 200], point: [1, 2, 3, 4, 5] },
    'Ether Theft': { category: 'Deprecating 2', img: '2.png', pos: -34, unlock: [150], point: [5] },
    'Spirit Theft': { category: 'Deprecating 2', img: '2.png', pos: -68, unlock: [150], point: [5] },
    'Better Haste': { category: 'Supportive 1', img: '9.png', pos: -34, unlock: [60, 75, 90, 110, 130], point: [1, 2, 3, 4, 5] },
    'Better Shadow Veil': { category: 'Supportive 1', img: '6.png', pos: -34, unlock: [90, 105, 120, 135, 155], point: [1, 2, 3, 5, 7] },
    'Better Absorb': { category: 'Supportive 1', img: 'c.png', pos: -34, unlock: [40, 60, 80], point: [1, 2, 3] },
    'Stronger Spirit': { category: 'Supportive 1', img: 'a.png', pos: 0, unlock: [200, 220, 240, 265, 285], point: [1, 2, 3, 4, 5] },
    'Better Heartseeker': { category: 'Supportive 1', img: '6.png', pos: 0, unlock: [140, 185, 225, 265, 305, 345, 385], point: [1, 2, 3, 4, 5, 6, 7] },
    'Better Arcane Focus': { category: 'Supportive 1', img: 'q.png', pos: 0, unlock: [175, 205, 245, 285, 325, 365, 405], point: [1, 2, 3, 4, 5, 6, 7] },
    'Better Regen': { category: 'Supportive 1', img: 'b.png', pos: -34, unlock: [50, 70, 95, 145, 195, 245, 295, 375, 445, 500], point: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
    'Better Cure': { category: 'Supportive 1', img: 'i.png', pos: -102, unlock: [0, 35, 65], point: [2, 3, 5] },
    'Better Spark': { category: 'Supportive 2', img: 'q.png', pos: -170, unlock: [100, 125, 150], point: [2, 3, 5] },
    'Better Protection': { category: 'Supportive 2', img: 'o.png', pos: 0, unlock: [40, 55, 75, 95, 120], point: [1, 2, 3, 4, 5] },
    'Flame Spike Shield': { category: 'Supportive 2', img: 's.png', pos: 0, unlock: [10, 65, 140, 220, 300], point: [3, 1, 2, 3, 4] },
    'Frost Spike Shield': { category: 'Supportive 2', img: 'p.png', pos: 0, unlock: [10, 65, 140, 220, 300], point: [3, 1, 2, 3, 4] },
    'Shock Spike Shield': { category: 'Supportive 2', img: 'g.png', pos: 0, unlock: [10, 65, 140, 220, 300], point: [3, 1, 2, 3, 4] },
    'Storm Spike Shield': { category: 'Supportive 2', img: 'a.png', pos: -34, unlock: [10, 65, 140, 220, 300], point: [3, 1, 2, 3, 4] },
    'Conflagration': { category: 'Elemental', img: 'h.png', pos: 0, unlock: [50, 100, 150, 200, 250, 300, 400], point: [3, 4, 5, 6, 8, 10, 12] },
    'Cryomancy': { category: 'Elemental', img: 'i.png', pos: -34, unlock: [50, 100, 150, 200, 250, 300, 400], point: [3, 4, 5, 6, 8, 10, 12] },
    'Havoc': { category: 'Elemental', img: '9.png', pos: 0, unlock: [50, 100, 150, 200, 250, 300, 400], point: [3, 4, 5, 6, 8, 10, 12] },
    'Tempest': { category: 'Elemental', img: 'i.png', pos: -68, unlock: [50, 100, 150, 200, 250, 300, 400], point: [3, 4, 5, 6, 8, 10, 12] },
    'Sorcery': { category: 'Elemental', img: 'c.png', pos: -68, unlock: [70, 140, 210, 280, 350], point: [1, 2, 3, 4, 5] },
    'Elementalism': { category: 'Elemental', img: 'c.png', pos: -136, unlock: [85, 170, 255, 340, 425], point: [2, 3, 5, 7, 9] },
    'Archmage': { category: 'Elemental', img: 'i.png', pos: 0, unlock: [90, 180, 270, 360, 450], point: [5, 7, 9, 12, 15] },
    'Better Corruption': { category: 'Forbidden', img: 't.png', pos: 0, unlock: [75, 150], point: [3, 5] },
    'Better Disintegrate': { category: 'Forbidden', img: 't.png', pos: -34, unlock: [175, 250], point: [5, 7] },
    'Better Ragnarok': { category: 'Forbidden', img: 'u.png', pos: -68, unlock: [250, 325, 400], point: [7, 9, 12] },
    'Ripened Soul': { category: 'Forbidden', img: 'u.png', pos: -34, unlock: [150, 300, 450], point: [7, 10, 15] },
    'Dark Imperil': { category: 'Forbidden', img: 't.png', pos: -68, unlock: [175, 225, 275, 325, 375], point: [2, 3, 5, 7, 9] },
    'Better Smite': { category: 'Divine', img: 'q.png', pos: -136, unlock: [75, 150], point: [3, 5] },
    'Better Banish': { category: 'Divine', img: 'q.png', pos: -34, unlock: [175, 250], point: [5, 7] },
    'Better Paradise': { category: 'Divine', img: 'q.png', pos: -68, unlock: [250, 325, 400], point: [7, 9, 12] },
    'Soul Fire': { category: 'Divine', img: 'l.png', pos: 0, unlock: [150, 300, 450], point: [7, 10, 15] },
    'Holy Imperil': { category: 'Divine', img: 'v.png', pos: -34, unlock: [175, 225, 275, 325, 375], point: [2, 3, 5, 7, 9] },
  };

  _ab.preset = {
    'Current Set': [],
    'One-handed': ['HP Tank', 'MP Tank', 'SP Tank', 'Better Health Pots', 'Better Mana Pots', 'Better Spirit Pots', '1H Damage', '1H Accuracy', '1H Block', 'Heavy Crush', 'Heavy Prcg', 'Heavy Slsh', 'Heavy HP', 'Better Haste', 'Better Shadow Veil', 'Stronger Spirit', 'Better Heartseeker', 'Better Regen', 'Better Cure', 'Better Spark', 'Better Protection', 'Flame Spike Shield'],
    'Two-handed': ['HP Tank', 'MP Tank', 'SP Tank', 'Better Health Pots', 'Better Mana Pots', 'Better Spirit Pots', '2H Damage', '2H Accuracy', '2H Parry', 'Light Acc', 'Light Crit', 'Light Speed', 'Light HP/MP', 'Better Haste', 'Better Shadow Veil', 'Stronger Spirit', 'Better Heartseeker', 'Better Regen', 'Better Cure', 'Better Spark', 'Better Protection', 'Flame Spike Shield'],
    'Dual-wielding': ['HP Tank', 'MP Tank', 'SP Tank', 'Better Health Pots', 'Better Mana Pots', 'Better Spirit Pots', 'DW Damage', 'DW Accuracy', 'DW Crit', 'Light Acc', 'Light Crit', 'Light Speed', 'Light HP/MP', 'Better Haste', 'Better Shadow Veil', 'Stronger Spirit', 'Better Heartseeker', 'Better Regen', 'Better Cure', 'Better Spark', 'Better Protection', 'Flame Spike Shield'],
    'Niten Ichiryu': ['HP Tank', 'MP Tank', 'SP Tank', 'Better Health Pots', 'Better Mana Pots', 'Better Spirit Pots', '2H Damage', '2H Parry', 'DW Accuracy', 'DW Crit', 'Light Acc', 'Light Crit', 'Light Speed', 'Light HP/MP', 'Better Haste', 'Better Shadow Veil', 'Stronger Spirit', 'Better Heartseeker', 'Better Regen', 'Better Cure', 'Better Spark', 'Better Protection', 'Flame Spike Shield'],
    'Elemental mage': ['HP Tank', 'MP Tank', 'SP Tank', 'Better Health Pots', 'Better Mana Pots', 'Better Spirit Pots', 'Staff Spell Damage', 'Staff Accuracy', 'Cloth Spellacc', 'Cloth Spellcrit', 'Cloth Castspeed', 'Cloth MP', 'Better Imperil', 'Faster Imperil', 'Better Haste', 'Better Shadow Veil', 'Stronger Spirit', 'Better Arcane Focus', 'Better Regen', 'Better Cure', 'Better Spark', 'Better Protection', 'Flame Spike Shield', 'Conflagration', 'Sorcery', 'Elementalism', 'Archmage'],
    'Dark mage': ['HP Tank', 'MP Tank', 'SP Tank', 'Better Health Pots', 'Better Mana Pots', 'Better Spirit Pots', 'Staff Spell Damage', 'Staff Accuracy', 'Cloth Spellacc', 'Cloth Spellcrit', 'Cloth Castspeed', 'Cloth MP', 'Better Imperil', 'Faster Imperil', 'Better Haste', 'Better Shadow Veil', 'Stronger Spirit', 'Better Arcane Focus', 'Better Regen', 'Better Cure', 'Better Spark', 'Better Protection', 'Flame Spike Shield', 'Better Corruption', 'Better Disintegrate', 'Better Ragnarok', 'Ripened Soul', 'Dark Imperil'],
    'Holy mage': ['HP Tank', 'MP Tank', 'SP Tank', 'Better Health Pots', 'Better Mana Pots', 'Better Spirit Pots', 'Staff Spell Damage', 'Staff Accuracy', 'Cloth Spellacc', 'Cloth Spellcrit', 'Cloth Castspeed', 'Cloth MP', 'Better Imperil', 'Faster Imperil', 'Better Haste', 'Better Shadow Veil', 'Stronger Spirit', 'Better Arcane Focus', 'Better Regen', 'Better Cure', 'Better Spark', 'Better Protection', 'Flame Spike Shield', 'Better Smite', 'Better Banish', 'Better Paradise', 'Soul Fire', 'Holy Imperil'],
  };

  _ab.point = parseInt(/Ability Points: (\d+)/.exec($id('ability_top').children[3].textContent)[1]);
  _ab.level = {};

  _ab.init = function () {
    _ab.parse_slotbar();
    $config.set('ab_level', _ab.level);

    _ab.parse_treepane();
    $id('ability_treepane').addEventListener('click', _ab.click, true);

    $input(['button', $t('ab.abilityCalc')], $id('ability_outer'), ['!position: absolute; top: 20px; left: -80px; width: 90px; white-space: normal;'], () => { _ab.calc.toggle(); });
  };

  _ab.parse_slotbar = function () {
    $qsa('#ability_top div[onmouseover*="overability"]').forEach((div) => {
      const exec = /overability\(\d+, '([^']+)'.+?(?:(Not Acquired)|Requires <strong>Level (\d+))/.exec(div.getAttribute('onmouseover'));
      const name = exec[1];
      const ab = _ab.abilities[name];

      ab.slotted = true;
      ab.level = exec[2] ? 0 : 1 + ab.unlock.indexOf(parseInt(exec[3]));
      ab.max = ab.unlock.length;
      ab.cap = ab.unlock.findIndex((e) => e > _player.level);
      if (ab.cap === -1) {
        ab.cap = ab.max;
      }

      _ab.preset['Current Set'].push(name);
      if (ab.level) {
        _ab.level[name] = ab.level;
      }

      const span = $element('span', div, ['.hvut-ab-slot']);
      if (ab.level === ab.max) {
        span.textContent = 'max';
        span.classList.add('hvut-ab-max');
      } else if (ab.level === ab.cap) {
        span.textContent = `${ab.level}/${ab.max}`;
        span.classList.add('hvut-ab-cap');
      } else {
        span.textContent = `${ab.level}/${ab.max}`;
        span.classList.add('hvut-ab-up');
        const categories = ['General', 'One-handed', 'Two-handed', 'Dual-wielding', '', 'Staff', 'Cloth Armor', 'Light Armor', 'Heavy Armor', 'Deprecating 1', 'Deprecating 2', 'Supportive 1', 'Supportive 2', 'Elemental', 'Forbidden', 'Divine'];
        const index = categories.indexOf(ab.category);
        $qsa('#ability_treelist > div')[index].classList.add('hvut-ab-tree');
      }
    });
  };

  _ab.parse_treepane = function () {
    $qsa('#ability_treepane > div').forEach((div) => {
      const name = div.firstElementChild.textContent;
      const ab = _ab.abilities[name];
      let point = _ab.point;

      ab.div = div;
      ab.id = /do_unlock_ability\((\d+)\)/.exec(div.children[2].getAttribute('onclick'))?.[1] || '';
      ab.level = 0;

      Array.from(div.children[2].children).forEach((button, i) => {
        const type = /(.)\.png/.exec(button.style.backgroundImage)[1];
        button.classList.add('hvut-ab-bar');

        if (type === 'f') {
          ab.level++;
        } else if (type === 'u') {
          point -= ab.point[i];
          if (point < 0) {
            $element('span', button, [ab.point[i], '.hvut-ab-bux']);
          } else {
            $element('span', button, [ab.point[i], '.hvut-ab-bu', { dataset: { action: 'unlock', name: name, to: i + 1 } }]);
          }
        } else if (type === 'x') {
          $element('span', button, [`${ab.point[i]} (${ab.unlock[i]})`, '.hvut-ab-bx']);
        }
      });

      if (ab.level) {
        if (!ab.slotted) {
          div.firstElementChild.firstElementChild.classList.add('hvut-ab-warn');
          div.firstElementChild.firstElementChild.dataset.warn = 'unslotted';
        } else if (ab.level !== ab.cap) {
          div.firstElementChild.firstElementChild.classList.add('hvut-ab-warn');
          div.firstElementChild.firstElementChild.dataset.warn = 'unleveled';
        }
      }
    });
  };

  _ab.click = function (e) {
    const target = e.target.closest('[data-action]');
    if (!target) {
      return;
    }
    const { action, name, to } = target.dataset;
    if (action === 'unlock') {
      e.stopPropagation();
      _ab.unlock(name, to);
    }
  };

  _ab.unlock = async function (name, to) {
    const ab = _ab.abilities[name];
    const count = to - ab.level;

    async function unlock(ab) {
      const html = await $ajax.fetch(location.href, `unlock_ability=${ab.id}`);
      const doc = $doc(html);
      const error = get_message(doc);
      if (error) {
        popup(error);
      } else {
        const button = $qs('div[style*="u.png"]', ab.div.children[2]);
        button.style.opacity = 0.5;
        button.style.backgroundImage = button.style.backgroundImage.replace('u.png', 'f.png');
      }
    }

    const requests = $ajax.repeat(count, unlock, ab);
    await Promise.all(requests);
    location.href = location.href;
  };

  _ab.calc = {
    node: { ability: {} },
    level: [],
    selected: [],

    init: function () {
      if (_ab.calc.inited) {
        return;
      }
      _ab.calc.inited = true;

      Object.entries(_ab.abilities).forEach(([n, ab]) => {
        ab.unlock.forEach((u, i) => {
          if (!_ab.calc.level[u]) {
            _ab.calc.level[u] = [];
          }
          _ab.calc.level[u].push({ name: n, level: i + 1, point: ab.point[i] });
        });
      });

      const node = _ab.calc.node;
      node.div = $element('div', $id('mainpane'), ['.hvut-ab-calc'], (e) => { _ab.calc.click(e); });
      node.side = $element('div', node.div, ['.hvut-side hvut-ab-side']);
      node.ul = $element('ul', $element('div', node.div), ['.hvut-ab-ul']);
      node.table = $element('table', $element('div', node.div), ['.hvut-ab-table']);

      $input(['button', $t('common.close')], node.side, { dataset: { action: 'toggle' }, className: 'hvut-side-margin' });
      Object.keys(_ab.preset).forEach((n) => {
        const label = $tMap('ab.presetLabel', n);
        $input(['button', label], node.side, { dataset: { action: 'preset', name: n } });
      });

      let category;
      let li;
      Object.entries(_ab.abilities).forEach(([n, ab]) => {
        if (category !== ab.category) {
          category = ab.category;
          li = $element('li', node.ul);
          const label = $tMap('ab.categoryLabel', category);
          $element('span', li, [label, '.hvut-ab-category']);
        }
        const icon = $element('div', li, [{ dataset: { action: 'ability', name: n } }, '.hvut-ab-icon hvut-ab-off', `!background-image: url("/y/t/${ab.img}"); background-position-x: ${ab.pos - 2}px;`]);
        $element('span', icon, [n, '.hvut-ab-tooltip']);
        node.ability[n] = icon;
      });

      _ab.calc.preset('Current Set');
    },
    preset: function (name) {
      _ab.calc.selected.forEach((e) => { _ab.calc.node.ability[e].classList.add('hvut-ab-off'); });
      _ab.calc.selected = _ab.preset[name].slice();
      _ab.calc.selected.forEach((e) => { _ab.calc.node.ability[e].classList.remove('hvut-ab-off'); });
      _ab.calc.table();
    },
    ability: function (name) {
      const selected = _ab.calc.selected;
      if (selected.includes(name)) {
        selected.splice(selected.indexOf(name), 1);
        _ab.calc.node.ability[name].classList.add('hvut-ab-off');
      } else {
        selected.push(name);
        _ab.calc.node.ability[name].classList.remove('hvut-ab-off');
      }
      _ab.calc.table();
    },
    table: function () {
      const tbody = [];
      let sum = 0;
      _ab.calc.level.forEach((list, unlock) => {
        const selected = list.filter(({ name }) => _ab.calc.selected.includes(name));
        if (!selected.length) {
          return;
        }
        sum += selected.reduce((s, e) => (s + e.point), 0);
        const aboost = sum - unlock;
        const tr = $element('tr', null, [(_player.level < unlock ? '.hvut-ab-nolevel' : '')]);
        $element('td', tr, unlock);
        $element('td', tr, sum);
        $element('td', tr, [`/<span>${aboost}</span>`, (aboost < 0 ? '.hvut-ab-noab' : '')]);
        const td = $element('td', tr);
        selected.forEach(({ name, level, point }) => {
          const ab = _ab.abilities[name];
          const icon = $element('div', td, ['.hvut-ab-icon', `!background-image: url("/y/t/${ab.img}"); background-position-x: ${ab.pos - 2}px;`]);
          $element('span', icon, [point, '.hvut-ab-point']);
          $element('span', icon, [`${name} Lv.${level}`, '.hvut-ab-tooltip']);
        });
        tbody.push(tr);
      });

      _ab.calc.node.table.innerHTML = `<thead><tr><td>${$t('ab.colLevel')}</td><td>${$t('ab.colPoints')}</td><td>${$t('ab.colGap')}</td><td>${$t('ab.colUnlocks')}</td></tr></thead><tbody></tbody>`;
      _ab.calc.node.table.tBodies[0].append(...tbody);
      $qsa('.hvut-ab-table tr:not(.hvut-ab-nolevel)').at(-1)?.scrollIntoView({ block: 'center' });
    },
    toggle: function () {
      _ab.calc.node.div?.classList.toggle('hvut-none');
      _ab.calc.init();
    },
    click: function (e) {
      const target = e.target.closest('[data-action]');
      if (!target) {
        return;
      }
      const { action, name } = target.dataset;
      if (action === 'preset') {
        _ab.calc.preset(name);
      } else if (action === 'ability') {
        _ab.calc.ability(name);
      } else if (action === 'toggle') {
        _ab.calc.toggle();
      }
    },
  };

  GM_addStyle(/*css*/`
    .hvut-ab-slot { position: absolute; bottom: -5px; left: 2px; width: 30px; font-size: 9pt; color: var(--color-ab-font); }
    .hvut-ab-max { background-color: var(--color-ab-max); }
    .hvut-ab-cap { background-color: var(--color-ab-cap); }
    .hvut-ab-up { background-color: var(--color-ab-up); }
    .hvut-ab-tree > img[src*='/td'] { filter: brightness(250%); }
    .hvut-ab-bar { font-size: 9pt; line-height: 30px; white-space: nowrap; }
    .hvut-ab-bu { color: var(--color-ab-slot); display: block; }
    .hvut-ab-bux { color: var(--color-font-invalid); display: block; cursor: not-allowed; }
    .hvut-ab-bx { color: var(--color-font-invalid); }

    #ability_treepane > div > div:first-child { padding-top: 13px; }
    .hvut-ab-warn { display: block; margin-top: -6px; }
    .hvut-ab-warn::before { content: attr(data-warn); display: inline-block; margin-bottom: 2px; padding: 1px 3px; border-radius: 2px; background-color: var(--color-font-highlight); color: var(--color-font-invert); font-size: 9pt; }

    .hvut-ab-calc { display: flex; position: absolute; top: 40px; left: 0; width: 100%; height: 662px; justify-content: center; align-items: center; background-color: var(--color-bg-default); z-index: 9; font-size: 10pt; text-align: left; }
    .hvut-ab-calc > div { margin: 0 10px; height: 616px; }
    .hvut-ab-calc > div:nth-child(3) { overflow: hidden scroll; }
    .hvut-ab-icon { display: inline-block; position: relative; width: 30px; margin: 2px; height: 32px; vertical-align: middle; background-position-y: -2px; cursor: default; }
    .hvut-ab-off { filter: grayscale(100%); box-shadow: 0 0 0 20px var(--color-bg-alpha) inset; }
    .hvut-ab-off:hover { filter: none; }
    .hvut-ab-point { position: absolute; top: 0; right: 0; width: 14px; padding: 1px; text-align: center; background-color: var(--color-ab-max); color: var(--color-ab-font); font-size: 9pt; }
    .hvut-ab-tooltip { visibility: hidden; position: absolute; bottom: 32px; left: 0; padding: 0 3px; border: 1px solid var(--color-border-default); background-color: var(--color-bg-light); font-size: 9pt; line-height: 16px; white-space: nowrap; z-index: 1; pointer-events: none; }
    .hvut-ab-icon:hover > .hvut-ab-tooltip { visibility: visible; }

    .hvut-ab-side { position: static; }
    .hvut-ab-ul { width: 450px; margin: 0; padding: 0; border: 1px solid var(--color-border-default); list-style: none; }
    .hvut-ab-ul > li { padding: 2px; border-bottom: 1px solid var(--color-border-default); }
    .hvut-ab-ul > li:last-child { border-bottom: 0; }
    .hvut-ab-category { display: inline-block; width: 130px; margin-left: 10px; font-weight: bold; vertical-align: middle; }
    .hvut-ab-ul .hvut-ab-icon { cursor: pointer; }
    .hvut-ab-table { table-layout: fixed; border-collapse: separate; border-spacing: 0; position: relative; width: 400px; text-align: right; }
    .hvut-ab-table thead td { position: sticky; top: 0; height: 36px; border-top-width: 1px; font-weight: bold; text-align: center; background-color: var(--color-bg-h1); z-index: 1; }
    .hvut-ab-table td { border-width: 0 1px 1px 0; border-style: solid; border-color: var(--color-border-default); padding: 2px 5px; }
    .hvut-ab-table td:nth-child(1) { border-left-width: 1px; }
    .hvut-ab-table td:nth-child(2) { width: 50px; }
    .hvut-ab-table td:nth-child(3) { width: 50px; }
    .hvut-ab-table td:nth-child(4) { width: 204px; text-align: left; }
    .hvut-ab-table .hvut-ab-icon:nth-child(n+7) { margin-top: 7px; }
    .hvut-ab-nolevel { background-color: var(--color-bg-h1); }
    .hvut-ab-noab > span { color: var(--color-font-invalid); }
  `);

  _ab.init();
});
// [END 3] Character - Abilities */


//* [4] Character - Training
$router.register('training', () => _query.s === 'Character' && _query.ss === 'tr', () => {
  const _tr = {};
  _tr.node = {};
  _tr.json = $config.get('tr_notif', {}, 'hvut_');
  _tr.level = {};
  _tr.data = {
    'Adept Learner': { id: 50, b: 100, l: 50, e: 0.000417446 },
    'Assimilator': { id: 51, b: 50000, l: 50000, e: 0.0057969565 },
    'Ability Boost': { id: 80, b: 100, l: 100, e: 0.0005548607 },
    'Manifest Destiny': { id: 81, b: 1000000, l: 1000000, e: 0 },
    'Scavenger': { id: 70, b: 500, l: 500, e: 0.0088310825 },
    'Quartermaster': { id: 72, b: 5000, l: 5000, e: 0.017883894 },
    'Luck of the Draw': { id: 71, b: 2000, l: 2000, e: 0.0168750623 },
    'Archaeologist': { id: 73, b: 25000, l: 25000, e: 0.030981982 },
    'Metabolism': { id: 84, b: 1000000, l: 1000000, e: 0 },
    'Inspiration': { id: 85, b: 2000000, l: 2000000, e: 0 },
    'Scholar of War': { id: 90, b: 30000, l: 10000, e: 0 },
    'Tincture': { id: 91, b: 30000, l: 10000, e: 0 },
    'Pack Rat': { id: 98, b: 10000, l: 10000, e: 0 },
    'Dissociation': { id: 88, b: 1000000, l: 1000000, e: 0 },
    'Set Collector': { id: 96, b: 12500, l: 12500, e: 0 },
  };

  _tr.init = function () {
    _tr.node.div = $element('div', [$id('train_outer'), 'afterbegin'], ['!margin: 5px;' + ($config.settings.trainingNotification ? '' : ' display: none;')]);
    _tr.node.select = $input(['select', [`:${$t('tr.planTraining')}`]], _tr.node.div, null, { change: () => { _tr.change(_tr.node.select.value); } });
    _tr.node.level = $input('number', _tr.node.div, { disabled: true, style: 'width: 30px; text-align: right;' }, { input: _tr.calc });
    $input(['button', $t('tr.set')], _tr.node.div, null, _tr.set);
    _tr.node.cost = $input('text', _tr.node.div, { readOnly: true, style: 'width: 90px; text-align: right;' });
    $input(['button', $t('tr.resetTraining')], _tr.node.div, null, _tr.reset);

    if ($id('train_progress')) {
      confirm_event($qs('img[src$="/canceltrain.png"]'), 'click', $t('tr.cancelConfirm'), null, _tr.cancel);
    }

    $id('train_table').addEventListener('click', _tr.click);

    _tr.parse_table();
    _tr.parse_progress();
    _tr.parse_next();
  };

  _tr.parse_table = function () {
    let total_spent = 0;
    Array.from($id('train_table').rows).forEach((tr, i) => {
      if (i === 0) {
        $element('th', tr);
        $element('th', tr, [`/<div class="fc2 fac fcb"><div>${$t('tr.spentCredits')}</div></div>`]);
        return;
      }
      const name = tr.cells[0].textContent.trim();
      const time = parseFloat(tr.cells[3].textContent);
      const level = parseInt(tr.cells[4].textContent);
      const max = parseInt(tr.cells[6].textContent);
      _tr.level[name] = level;

      const training = _tr.data[name];
      if (!training) {
        return;
      }
      training.time = time;
      training.level = level;
      training.max = max;
      if (training.time) {
        tr.classList.add('hvut-cphu');
        tr.dataset.action = 'change';
        tr.dataset.name = name;
        $element('option', _tr.node.select, { text: name, value: name });
      }

      let spent = 0;
      for (let i = 0; i < level; i++) {
        spent += $util.calcTrainingLevelCost(training.b, training.l, training.e, i);
      }
      total_spent += spent;
      $element('td', tr, [`/<div class="fc4 far fcb"><div>${spent.toLocaleString()}</div></div>`]);
    });
    $element('tr', $id('train_table').tBodies[0], [`/<td colspan="9"><div class="fc4 far fcb"><div>${$t('tr.total', { total: total_spent.toLocaleString() })}</div></div></td>`]);
    $config.set('tr_level', _tr.level);
  };

  _tr.parse_progress = function () {
    _tr.current = $id('train_progcnt')?.previousElementSibling.textContent;
    if (_tr.current) {
      _tr.json.current_name = _tr.current;
      _tr.json.current_level = _tr.data[_tr.current]?.level + 1 || 1;
      _tr.json.current_end = _window.end_time * 1000;
    } else {
      _tr.json.current_name = '';
      _tr.json.current_level = 0;
      _tr.json.current_end = 0;
    }
    $config.set('tr_notif', _tr.json, 'hvut_');
  };

  _tr.parse_next = function () {
    const next = _tr.json.next_name;
    if (!next) {
      return;
    }
    if (_tr.data[next]?.level < _tr.json.next_level) {
      _tr.change(next, _tr.json.next_level);
      if (!_tr.current) {
        _tr.start(next);
      }
    } else {
      _tr.json.next_name = '';
      _tr.json.next_level = 0;
      _tr.json.next_id = 0;
      $config.set('tr_notif', _tr.json, 'hvut_');
    }
  };

  _tr.click = function (e) {
    const target = e.target.closest('[data-action]');
    if (!target) {
      return;
    }
    const { action, name } = target.dataset;
    if (action === 'change') {
      _tr.change(name);
    }
  };

  _tr.change = function (name, level) {
    const training = _tr.data[name];
    if (!training?.time) {
      _tr.node.select.value = '';
      _tr.node.level.value = '';
      _tr.node.level.disabled = true;
      _tr.node.cost.value = '';
      return;
    }
    if (!level) {
      level = training.level;
    }
    _tr.node.select.value = name;
    _tr.node.level.value = level;
    _tr.node.level.min = training.level;
    _tr.node.level.max = training.max;
    _tr.node.level.disabled = false;
    _tr.calc();
  };

  _tr.calc = function () {
    const name = _tr.node.select.value;
    const to = parseInt(_tr.node.level.value);
    if (!name || !to) {
      return;
    }

    const training = _tr.data[name];
    let from = training.level;
    let cost = 0;
    if (name === _tr.current) {
      from++;
    }
    while (from < to) {
      cost += $util.calcTrainingLevelCost(training.b, training.l, training.e, from);
      from++;
    }
    _tr.node.cost.value = cost.toLocaleString();
  };

  _tr.set = function () {
    const name = _tr.node.select.value;
    const level = parseInt(_tr.node.level.value);
    if (name && level > _tr.data[name].level) {
      _tr.json.next_name = name;
      _tr.json.next_level = level;
      _tr.json.next_id = _tr.data[name].id;
      $config.set('tr_notif', _tr.json, 'hvut_');

      if (!_tr.current) {
        _tr.start(name);
      }
    } else {
      _tr.json.next_name = '';
      _tr.json.next_level = 0;
      _tr.json.next_id = 0;
      $config.set('tr_notif', _tr.json, 'hvut_');
    }
  };

  _tr.reset = function () {
    _tr.change();
    _tr.set();
  };

  _tr.start = function (name) {
    $id('start_train').value = _tr.data[name].id;
    $id('trainform').submit();
  };

  _tr.cancel = function () {
    $config.del('tr_notif', 'hvut_');
  };

  GM_addStyle(/*css*/`
    #train_table td:last-child { width: 100px; padding-right: 10px; }
    #train_table tr:last-child > td { font-weight: bold; }
  `);

  _tr.init();
});
// [END 4] Character - Training */


//* [5] Character - Item Inventory
$router.register('itemInventory', () => _query.s === 'Character' && _query.ss === 'it', () => {
  const _it = {};
  _it.init = function () {
    $util.colorizeItemRows('.itemlist tr', $item.get_type);
  };

  GM_addStyle(/*css*/`
    #item_left { width: 400px; }
    #item_left .cspp { overflow-y: scroll; }
    #item_list .itemlist td:nth-child(1) { width: 285px !important; }
    #item_list .itemlist td:nth-child(2) { width: 75px !important; }
    #item_right { width: 605px; }
    #item_slots { height: 572px; margin-top: 19px; }
    #item_slots > div { width: 300px; }
    .sa { height: 30px; margin: 8px auto; line-height: 20px; }
    .sa > div { height: 20px !important; padding: 5px 10px !important; }
    .sa > div:last-child > div { padding: 0; }
  `);

  _it.init();
});
// [END 5] Character - Item Inventory */


//* [6] Character - Settings
$router.register('settings', () => _query.s === 'Character' && _query.ss === 'se', () => {
  const _se = {};
  _se.node = { buttons: {} };
  _se.form = $qs('#settings_outer form');
  _se.json = $config.get('se_settings', {});

  _se.init = function () {
    _se.node.div = $element('div', _se.form, ['.hvut-se-div'], (e) => { _se.click(e); });
    $input(['button', $t('se.saveCurrent')], _se.node.div, { dataset: { action: 'save' }, style: 'margin-bottom: 15px;' });
    $element('br', _se.node.div);
    Object.keys(_se.json).forEach((p) => { _se.add(p); });

    _se.form.elements.fontlocal.required = true;
    _se.form.elements.fontface.required = true;
    _se.form.elements.fontsize.required = true;
    _se.form.elements.fontface.placeholder = 'Tahoma, Arial';
    _se.form.elements.fontsize.placeholder = '10';
    _se.form.elements.fontoff.placeholder = '0';

    _se.sort();
  };

  _se.sort = function () {
    Array.from(_se.form.elements).forEach((e) => {
      if (e.nodeName === 'SELECT') {
        const value = e.value;
        const options = Array.from(e.options);
        options.sort((a, b) => { let av = a.value; let bv = b.value; if (av && !isNaN(av) && bv && !isNaN(bv)) { av = Number(av); bv = Number(bv); } return (av > bv ? 1 : -1); });
        e.append(...options);
        e.value = value;
      }
    });
  };

  _se.click = function (e) {
    const target = e.target.closest('[data-action]');
    if (!target) {
      return;
    }
    const { action, key } = target.dataset;
    if (action === 'load') {
      _se.load(key);
    } else if (action === 'remove') {
      _se.remove(key);
    } else if (action === 'save') {
      _se.save();
    }
  };

  _se.add = function (name) {
    _se.node.buttons[name] = $input(['button', name], _se.node.div, { dataset: { action: 'load', key: name }, className: 'hvut-se-button' });
    $input(['button', 'x'], _se.node.div, { dataset: { action: 'remove', key: name }, className: 'hvut-se-remove' });
  };

  _se.remove = function (name) {
    delete _se.json[name];
    $config.set('se_settings', _se.json);
    _se.node.buttons[name].nextElementSibling.remove();
    _se.node.buttons[name].remove();
  };

  _se.save = function () {
    const name = prompt($t('se.enterName'))?.trim();
    if (!name) {
      return;
    }
    if (!_se.json[name]) {
      _se.add(name);
    }
    const form = new FormData(_se.form);
    const json = Object.fromEntries(form.entries());
    _se.json[name] = json;
    $config.set('se_settings', _se.json);
  };

  _se.load = function (name) {
    const json = _se.json[name];
    Array.from(_se.form.elements).forEach((e) => {
      if (e.type === 'button' || e.type === 'reset' || e.type === 'image' || e.type === 'submit') {
        return;
      }
      if (e.type === 'checkbox') {
        e.checked = json[e.name];
      } else if (e.type === 'radio') {
        e.checked = json[e.name] === e.value;
      } else {
        e.value = json[e.name];
      }
    });
  };

  GM_addStyle(/*css*/`
    .hvut-se-div { margin-top: 20px; padding: 20px 0; border-top: 3px double var(--color-border-default); text-align: left; }
    .hvut-se-div .hvut-se-button { min-width: 50px; margin: 0 30px 10px 10px; }
    .hvut-se-div .hvut-se-remove { visibility: hidden; width: 22px; margin-left: -30px; }
    .hvut-se-button:hover + .hvut-se-remove, .hvut-se-remove:hover { visibility: visible; }
  `);

  _se.init();
});
// [END 6] Character - Settings */


//* [7] Bazaar - Item Shop
$router.register('itemShop', () => _query.s === 'Bazaar' && _query.ss === 'is', () => {
  const _is = {};
  _is.init = function () {
    $util.colorizeItemRows('#item_pane .itemlist tr', $item.get_type);
    $util.colorizeItemRows('#shop_pane .itemlist tr', $item.get_type);
  };

  GM_addStyle(/*css*/`
    .itshop_pane .cspp { margin-top: 15px; overflow-y: scroll; }
    #itshop_outer .itemlist td:nth-child(1) { width: 285px !important; }
    #itshop_outer .itemlist td:nth-child(2) { width: 75px !important; }
  `);

  _is.init();
});
// [END 7] Bazaar - Item Shop */


//* [8] Bazaar - The Shrine
$router.register('shrine', () => _query.s === 'Bazaar' && _query.ss === 'ss', () => {
  const _ss = {};
  _ss.node = {};
  _ss.equip = { capacity: 0, usage: 0, requests: 0, received: 0, sold: 0, salvaged: 0, total: 0 };
  _ss.label = function (name) {
    const mapped = $tMap('ss.labelMap', name, null);
    if (mapped) { return mapped; }
    const m = /^Trophy Tier (\d+)$/.exec(name);
    if (m) { return $t('ss.trophyTier', { tier: m[1] }); }
    return name;
  };
  _ss.data = {
    trophy: {
      'ManBearPig Tail': { tier: 2, value: 1000 },
      'Holy Hand Grenade of Antioch': { tier: 2, value: 1000 },
      "Mithra's Flower": { tier: 2, value: 1000 },
      'Dalek Voicebox': { tier: 2, value: 1000 },
      'Lock of Blue Hair': { tier: 2, value: 1000 },
      'Bunny-Girl Costume': { tier: 3, value: 2000 },
      'Hinamatsuri Doll': { tier: 3, value: 2000 },
      'Broken Glasses': { tier: 3, value: 2000 },
      'Black T-Shirt': { tier: 4, value: 4000 },
      'Sapling': { tier: 4, value: 4000 },
      'Unicorn Horn': { tier: 5, value: 5000 },
      'Noodly Appendage': { value: 5000 },
    },
    items: [
      'Precursor Artifact',
      'Trophy Tier 2', 'Trophy Tier 3', 'Trophy Tier 4', 'Trophy Tier 5',
      'ManBearPig Tail', 'Holy Hand Grenade of Antioch', "Mithra's Flower", 'Dalek Voicebox', 'Lock of Blue Hair', 'Bunny-Girl Costume', 'Hinamatsuri Doll', 'Broken Glasses', 'Black T-Shirt', 'Sapling', 'Unicorn Horn', 'Noodly Appendage',
      "Tenbora's Box", 'Peerless Voucher',
      'Shrine Fortune', 'Festival Coupon', 'Stocking Stuffers',
      'Platinum Coupon', 'Golden Coupon', 'Silver Coupon', 'Bronze Coupon',
    ],
    rewards: [
      'Energy Drink', '2 Hath', '1 Hath', '3x Last Elixir', 'Last Elixir', 'Flower Vase', 'Bubble-Gum', 'Chaos Token',
      { name: '5000x Crystals', match: /5000x Crystal of/ }, { name: '3000x Crystals', match: /3000x Crystal of/ }, { name: '1000x Crystals', match: /1000x Crystal of/ },
      { name: 'Primary Attributes Bonuses', match: /was increased by 1|has increased by one/ },
      'Ultimate', 'Peerless', 'Legendary', 'Magnificent', 'Exquisite', 'Superior', 'Average', 'Fair', 'Crude',
      { name: 'Pouches', match: /Charm Pouch$/ }, { name: 'Charms', match: /Charm$/ },
      { name: '3x High-Grade Materials', match: /3x High-Grade/ }, { name: '2x High-Grade Materials', match: /2x High-Grade/ }, { name: '1x High-Grade Materials', match: /1x High-Grade/ },
      { name: 'Bindings', match: /Binding of/ },
    ],
    groups: [
      /Mithril Charm Pouch/, /Kevlar Charm Pouch/, /Silk Charm Pouch/,
      /Greater .* Charm/, /Lesser .* Charm/,
      /High-Grade Cloth/, /High-Grade Leather/, /High-Grade Metal/, /High-Grade Wood/,
      /Strength/, /Dexterity/, /Agility/, /Endurance/, /Intelligence/, /Wisdom/,
      /Vigor/, /Finesse/, /Swiftness/, /Fortitude/, /Cunning/, /Knowledge/, /Flames/, /Frost/, /Lightning/, /Tempest/, /Devotion/, /Corruption/,
    ],
  };

  _ss.init = function () {
    $id('inv_item').addEventListener('click', _ss.click);
    $id('accept_equip').addEventListener('click', _ss.click);

    _ss.node.side = $element('div', $id('shrine_outer'), ['.hvut-side hvut-ss-side']);
    toggle_button($input('button', _ss.node.side), $t('ss.filterOn'), $t('ss.filterOff'), $id('inv_item'), 'hvut-none-cont', 'on');
    $input(['button', $t('ss.offerResults')], _ss.node.side, null, () => { _ss.offer.toggle(); });
    $input(['button', $t('ss.statsData')], _ss.node.side, null, () => { _ss.log.toggle(); });
    $input(['button', $t('ss.resetData')], _ss.node.side, null, () => { _ss.log.reset(); });
    $input(['button', $t('ss.editRules')], _ss.node.side, null, () => { $config.open('shrineHideItems'); });

    _ss.node.log = $element('div', $id('shrine_outer'), ['.hvut-ss-log hvut-none']);
    _ss.node.results = $element('div', $id('shrine_outer'), ['.hvut-ss-results hvut-none']);
    _ss.node.results_buttons = $element('div', _ss.node.results, ['!margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid var(--color-border-default); text-align: center;']);
    _ss.node.results_equip = $input(['button', $t('ss.inventoryCapacity')], _ss.node.results_buttons, ['!width: 450px;']);

    _ss.node.trophies = $input('button', $id('shrine_trophy'), ['!margin: 5px;'], () => { _ss.show_trophies(); });
  };

  _ss.click = function (e) {
    const target = e.target.closest('[data-action]');
    if (!target) {
      return;
    }
    const { action, iid, count, type, slot } = target.dataset;
    if (action === 'offer') {
      _ss.offer.click(iid, count);
    } else if (action === 'select') {
      e.preventDefault();
      _ss.select.click(type, slot);
    }
  };

  _ss.select = {
    node: {},
    reward_type: '',
    reward_slot: '',

    init: function () {
      $qsa('#accept_equip input[type="submit"]').forEach((s) => {
        s.dataset.action = 'select';
        const exec = /submit_shrine_reward\('(.*?)','(.*?)'\)/.exec(s.getAttribute('onclick'));
        const type = exec[1];
        const slot = exec[2];
        const select = slot ? `${type}_${slot}` : type;
        s.dataset.type = type;
        s.dataset.slot = slot;
        _ss.select.node[select] = s;
        s.removeAttribute('onclick');
      });
    },
    click: function (type, slot) {
      const select = slot ? `${type}_${slot}` : type;
      const button = _ss.select.node[select];
      const prev = _ss.select.node.selected;
      if (button.disabled) {
        return;
      }
      if (prev === button) {
        prev.classList.remove('hvut-ss-selected');
        _ss.select.node.selected = null;
        _ss.select.reward_type = '';
        _ss.select.reward_slot = '';
      } else {
        prev?.classList.remove('hvut-ss-selected');
        button.classList.add('hvut-ss-selected');
        _ss.select.node.selected = button;
        _ss.select.reward_type = button.dataset.type;
        _ss.select.reward_slot = button.dataset.slot;
      }
    },
  };

  _ss.list = {
    index: function (name) {
      const list = _ss.data.rewards;
      let index = list.findIndex((e) => (typeof e === 'string' ? e === name : e.name === name));
      if (index !== -1) {
        return { index };
      }
      index = list.findIndex((e) => (typeof e === 'object' && e.match.test(name)));
      if (index === -1) {
        index = 99;
        return { index };
      }
      const group = list[index].name;
      const glist = _ss.data.groups;
      let gindex = glist.findIndex((e) => e.test(name)) + 1;
      if (gindex === 0) {
        gindex = 99;
      }
      index += gindex / 100;
      return { index, group };
    },
    sort: function (item) {
      const array = Object.values(item.rewards);
      array.sort((a, b) => (a.index - b.index) || (a.name > b.name ? 1 : a.name < b.name ? -1 : 0));
      return array;
    },
    table: function (item, parent) {
      const table = $element('table', parent, ['.hvut-ss-table', `/<tbody><tr><th colspan="3">${_ss.label(item.name)} <span>(${item.total})</span></th></tr></tbody>`]);
      item.node.table = table;
      item.node.total = table.rows[0].cells[0].lastElementChild;
    },
    update: function (item, name, count, all) {
      if (!item.rewards[name]) {
        _ss.list.reward(item, name);
      }
      const reward = item.rewards[name];
      reward.count += count;
      reward.node.count.textContent = reward.count;
      if (reward.group) {
        _ss.list.update(item, reward.group, count, all);
      } else if (all) {
        Object.values(item.rewards).forEach((reward) => {
          if (!reward.group) {
            reward.node.pct.textContent = (reward.count * 100 / item.total).toFixed(1) + '%';
          }
        });
      } else {
        reward.node.pct.textContent = (reward.count * 100 / item.total).toFixed(1) + '%';
      }
    },
    reward: function (item, name, type) {
      const { index, group } = _ss.list.index(name);
      const reward = { name, index, group, count: 0, node: {} };
      item.rewards[name] = reward;
      reward.node.tr = $element('tr', null, [`/<td></td><td></td><td>${_ss.label(name)}</td>`]);
      reward.node.pct = reward.node.tr.cells[0];
      reward.node.count = reward.node.tr.cells[1];
      const list = _ss.list.sort(item);
      const next = list[list.indexOf(reward) + 1];
      item.node.table.tBodies[0].insertBefore(reward.node.tr, next?.node.tr);
      if (type === 'group') {
        reward.node.tr.classList.add('hvut-ss-group');
      } else if (reward.group) {
        reward.node.tr.classList.add('hvut-ss-groupitem');
        if (!item.rewards[reward.group]) {
          _ss.list.reward(item, reward.group, 'group');
        }
      }
    },
    equip: function (item, equip) {
      if ($equip.filter.equip($config.settings.shrineFilters, equip)) {
        const quality = equip.split(' ')[0];
        const reward = item.rewards[quality];
        $element('tr', [reward.node.tr, 'afterend'], [`/<td></td><td></td><td>${equip}</td>`, '.hvut-ss-equip']);
      }
    },
  };

  _ss.offer = {
    items: {},

    init: function () {
      $qsa('.itemlist tr').forEach((tr) => {
        const div = tr.cells[0].firstElementChild;
        const name = div.textContent;
        const type = $item.get_type(div.getAttribute('onmouseover'));
        const { iid, stock, bulk } = $item.get_data(div.getAttribute('onclick'));
        const max = Math.floor(stock / bulk);
        const item = { logname: name, name, type, iid, stock, bulk, max, requests: 0, total: 0, rewards: {}, node: {} };
        _ss.offer.items[iid] = item;

        div.classList.add(`hvut-item-${type}`);
        item.node.stock = tr.cells[1];
        item.node.bulk = $element('td', tr);
        item.node.max = $element('td', tr);
        const td = $element('td', tr);
        item.node.count = $input('text', td);
        item.node.button = $input(['button', $t('ss.offer')], td, { dataset: { action: 'offer', iid: iid, count: 'input' } });

        if (item.type === 'Trophy') {
          if (_ss.data.trophy[name]) {
            item.tier = _ss.data.trophy[name].tier;
            item.value = _ss.data.trophy[name].value;
            if (item.tier) {
              let t = item.tier;
              let b = item.bulk;
              while (b > 1) {
                b /= (t === 2) ? 4 : (t === 3) ? 2 : (t === 4) ? 4 : 1;
                t++;
              }
              item.value *= (t === item.tier) ? 1 : (t === 3) ? 1.1 : (t === 4) ? 1.2 : (t === 5) ? 1.3 : 1;
              item.upgrade = t;
              item.logname = `Trophy Tier ${t}`;
            }
          }
          item.node.bulk.textContent = ` / ${item.bulk}`;
          item.node.max.textContent = item.max;
          $input(['button', $t('ss.all')], td, { dataset: { action: 'offer', iid: iid, count: 'max' } });
        }
        if ($config.settings.shrineHideItems.some((h) => name.includes(h))) {
          tr.classList.add('hvut-none-item');
        }
      });
    },
    click: function (iid, count) {
      const item = _ss.offer.items[iid];
      if (count === 'input') {
        count = item.node.count.value;
      }
      _ss.offer.request(iid, count, _ss.select.reward_type, _ss.select.reward_slot);
    },
    request: function (iid, count, reward_type, reward_slot) {
      if (_ss.error) {
        popup(_ss.error);
        return;
      }

      const item = _ss.offer.items[iid];
      if (item.type === 'Trophy' && !reward_type) {
        alert($t('ss.selectEquipClass'));
        return;
      }
      if (count === 'max') {
        count = item.max;
      } else {
        count = parseInt(count);
      }
      if (count > item.max) {
        count = item.max;
      }
      if (!count || count < 0) {
        return;
      }
      item.requests += count;
      item.stock -= count * item.bulk;
      item.max -= count;
      item.node.stock.textContent = item.stock;
      item.node.max.textContent = item.max;
      if (item.type === 'Trophy') {
        _ss.equip.requests += count;
      }

      if (!_ss.log.json[item.logname]) {
        _ss.log.json[item.logname] = {};
      }
      if (!item.log) {
        item.log = _ss.log.json[item.logname];
      }
      if (!item.node.table) {
        _ss.list.table(item, _ss.node.results);
      }
      _ss.node.results.classList.remove('hvut-none');
      scrollIntoView(item.node.table);

      for (let i = 0; i < count; i++) {
        _ss.offer.load(iid, reward_type, reward_slot);
      }
    },
    load: async function (iid, reward_type, reward_slot) {
      const html = await $ajax.fetch('?s=Bazaar&ss=ss', `select_item=${iid}&select_reward_type=${reward_type}&select_reward_slot=${reward_slot}`);
      const doc = $doc(html);
      /*
      <div id="messagebox_inner" style="overflow-y:auto">
        <p class="messagebox_error">Your equipment inventory is full</p>
      </div>

      trophy
        Snowflake has blessed you with an item!
        Exquisite Axe of Slaughter
        (Salvaged it for 3x Low-Grade Metals)
        (Sold the remains for 8 credits)
        Received 1x Peerless Voucher!
        Received 1x Lesser Dark Strike Charm!
        Received 1x Silk Charm Pouch!
        Hit Space Bar to offer another item like this.

      collectable
        Received 2x High-Grade Metals
        Received 1x Binding of the Turtle

      artifact
        Snowflake has blessed you with some of her power!
        Received 2 Hath
        Received 3x Last Elixir
        Received Flower Vase
        Received Bubble-Gum
        Received Chaos Token
        Received 5000x Crystal of Lightning
        Agility was increased by 1
        Dexterity was increased by 1
        Hit Space Bar to offer another item like this.
      */
      const reg_text = /Snowflake has blessed you|Hit Space Bar to offer/;
      const reg_voucher = /Peerless Voucher/;
      const reg_equip = /^(Crude|Fair|Average|Superior|Exquisite|Magnificent|Legendary|Peerless|Ultimate)/;
      const reg_received = /^Received (.*?)!?$/;
      const reg_pab = /was increased by 1|has increased by one/;
      const item = _ss.offer.items[iid];
      const list = [];
      const equips = [];

      get_message(doc, true).forEach((msg) => {
        let m;
        if (!msg || reg_text.test(msg)) {
          return;
        } else if (reg_voucher.test(msg)) {
          popup(`<p style="color: #e00; font-weight: bold;">${msg}</p>`);
        } else if ((m = reg_equip.exec(msg))) {
          list.push(m[1]);
          equips.push(msg);
          _ss.equip.received++;
        } else if ((m = reg_received.exec(msg))) {
          list.push(m[1]);
        } else if (reg_pab.test(msg)) {
          list.push(msg);
        } else if (msg.includes('Sold it for')) {
          _ss.equip.sold++;
        } else if (msg.includes('Salvaged it for')) {
          _ss.equip.salvaged++;
        } else if (msg.includes('Sold the remains for')) {
        } else { //Your equipment inventory is full
          _ss.error = msg;
          popup(msg);
        }
      });

      item.total++;
      item.node.total.textContent = `(${item.total}/${item.requests})`;
      list.forEach((reward) => {
        if (!item.log[reward]) {
          item.log[reward] = 0;
        }
        item.log[reward]++;
        _ss.list.update(item, reward, 1, 'all');
      });

      if (item.type === 'Trophy') {
        _ss.equip.total = _ss.equip.usage + _ss.equip.received - _ss.equip.sold - _ss.equip.salvaged;
        _ss.node.results_equip.value = $t('ss.inventoryCapacityStatus', { total: _ss.equip.total, capacity: _ss.equip.capacity })
          + (_ss.equip.sold ? $t('ss.soldGain', { count: _ss.equip.sold }) : '')
          + (_ss.equip.salvaged ? $t('ss.salvagedGain', { count: _ss.equip.salvaged }) : '');
        if (_ss.equip.total >= _ss.equip.capacity) {
          if (!_ss.error) {
            _ss.error = $t('ss.inventoryFull');
            popup(_ss.error);
          }
        }
        equips.forEach((equip) => {
          _ss.list.equip(item, equip);
        });
      }

      if (item.total % 10 === 0 || item.total === item.requests || _ss.error) {
        _ss.log.save();
      }
    },
    toggle: function () {
      _ss.node.results.classList.toggle('hvut-none');
    },
  };

  _ss.log = {
    json: $config.get('ss_log', {}),
    items: {},
    sort: function () {
      const json = _ss.log.json;
      const list = _ss.data.items;
      const array = Object.entries(json);
      array.forEach((item) => {
        let index = list.indexOf(item[0]);
        if (index === -1) {
          index = 999;
        }
        item[2] = index;
        delete json[item[0]];
      });
      array.sort((a, b) => (a[2] - b[2]) || (a[0] > b[0] ? 1 : a[0] < b[0] ? -1 : 0));
      const items = Object.fromEntries(array);
      Object.assign(json, items);
    },
    view: function () {
      _ss.node.log.innerHTML = '';
      _ss.log.sort();
      Object.keys(_ss.log.json).forEach((name) => {
        _ss.log.item(name);
      });
    },
    item: function (name) {
      const reg_trophy = /^(Crude|Fair|Average|Superior|Exquisite|Magnificent|Legendary|Peerless|Ultimate)/;
      const reg_artifact = /Energy Drink|Hath|Last Elixir|Flower Vase|Bubble-Gum|Chaos Token|Crystal of|was increased by 1|has increased by one/;
      const reg_collectable = /High-Grade|Binding of/;
      const log = _ss.log.json[name];
      const entries = Object.entries(log);
      let type;
      entries.some(([name]) => {
        type = reg_trophy.test(name) ? 'Trophy' : reg_artifact.test(name) ? 'Artifact' : reg_collectable.test(name) ? 'Collectable' : false;
        return type;
      });
      let total = entries;
      if (type === 'Trophy') { // charm, pouch
        total = total.filter(([name]) => reg_trophy.test(name));
      }
      total = total.reduce((s, [, c]) => (s + c), 0);
      if (type === 'Collectable') {
        total /= 2;
      }
      const item = { name, log, type, total, rewards: {}, node: {} };
      _ss.log.items[name] = item;
      _ss.list.table(item, _ss.node.log);

      entries.forEach(([reward, count]) => {
        _ss.list.update(item, reward, count);
      });
    },
    toggle: function () {
      if (_ss.node.log.classList.contains('hvut-none')) {
        _ss.log.view();
        _ss.node.log.classList.remove('hvut-none');
      } else {
        _ss.node.log.classList.add('hvut-none');
        _ss.node.log.innerHTML = '';
      }
    },
    save: function () {
      $config.set('ss_log', _ss.log.json);
    },
    reset: function () {
      if (confirm($t('ss.resetConfirm'))) {
        $config.del('ss_log');
        location.href = location.href;
      }
    },
  };

  _ss.calc_trophies = function () {
    _ss.trophies_value = 0;
    _ss.trophies_text = [];
    Object.values(_ss.offer.items).forEach((item) => {
      if (item.type === 'Trophy' && item.value) {
        const count = item.stock - item.stock % item.bulk;
        if (count) {
          _ss.trophies_value += count * item.value;
          _ss.trophies_text.push(`${count.toLocaleString()} x ${item.name} @ ${item.value.toLocaleString()} = ${(count * item.value).toLocaleString()}`);
        }
      }
    });
    _ss.node.trophies.value = $t('ss.trophiesValue', { value: _ss.trophies_value.toLocaleString() });
  };

  _ss.show_trophies = function () {
    popup_text(_ss.trophies_text, 600, 250);
  };

  _ss.load_inventory = function () {
    $ajax.fetch('?s=Bazaar&ss=am&screen=organize').then((html) => {
      const cap = $util.parseInventoryCapacity(html);
      if (!cap) { return; }
      _ss.equip.usage = cap.usage;
      _ss.equip.capacity = cap.capacity;
      _ss.node.results_equip.value = $t('ss.inventoryCapacityStatus', { total: _ss.equip.usage, capacity: _ss.equip.capacity });
    });
  };

  GM_addStyle(/*css*/`
    #shrine_outer { position: relative; width: 1066px; margin-left: 130px; }
    #shrine_left { width: 562px; }
    #shrine_left .cspp { overflow-y: scroll; }

    #shrine_left .itemlist td:nth-child(1) { width: 230px !important; }
    #shrine_left .itemlist td:nth-child(2) { width: 60px; }
    #shrine_left .itemlist td:nth-child(3) { width: 30px; padding-left: 5px; text-align: left; font-size: 8pt; color: var(--color-font-light); }
    #shrine_left .itemlist td:nth-child(4) { width: 50px; }
    #shrine_left .itemlist td:nth-child(5) { width: 148px; padding-left: 5px; text-align: left; }
    #shrine_left .itemlist input { margin: 0 1px; }
    #shrine_left .itemlist input:nth-child(1) { width: 40px; text-align: right; }
    #shrine_left .itemlist input:nth-child(2) { width: 50px; }
    #shrine_left .itemlist input:nth-child(3) { width: 40px; }

    .hvut-ss-side { top: 33px; left: -110px; }
    .hvut-ss-log { position: absolute; top: 33px; left: 0; width: 540px; height: 550px; margin: 0; padding: 10px; border: 1px solid var(--color-border-default); text-align: left; overflow-y: scroll; background-color: var(--color-bg-default); }
    .hvut-ss-results { position: absolute; top: 33px; left: 572px; width: 472px; height: 550px; margin: 0; padding: 10px; border: 1px solid var(--color-border-default); text-align: left; overflow-y: scroll; background-color: var(--color-bg-default); }

    .hvut-ss-table { width: stretch; margin: 20px 10px; border: 1px solid var(--color-border-default); font-size: 10pt; }
    .hvut-ss-table th { padding: 5px 10px; font-weight: bold; background-color: var(--color-bg-h2); }
    .hvut-ss-table td { padding: 2px 10px; }
    .hvut-ss-table td:nth-child(1) { width: 60px; text-align: right; color: var(--color-font-light); }
    .hvut-ss-table td:nth-child(2) { width: 50px; text-align: right; }
    .hvut-ss-table tr:first-child { border-bottom: 1px solid var(--color-border-default); }
    .hvut-ss-table tr.hvut-ss-group { border-top: 1px solid var(--color-border-default); }
    .hvut-ss-groupitem { color: var(--color-font-invalid); }
    .hvut-ss-equip { color: var(--color-font-light); }

    .hvut-ss-selected:not([disabled]) { color: var(--color-font-highlight) !important; border-color: var(--color-font-highlight) !important; outline: 1px solid; }
  `);

  _ss.init();
  _ss.offer.init();
  _ss.select.init();
  _ss.calc_trophies();
  _ss.load_inventory();
});
// [END 8] Bazaar - The Shrine */


//* [9] Bazaar - The Market
$router.register('market', () => _query.s === 'Bazaar' && _query.ss === 'mk', () => {
  const _mk = {};
  if (!_query.screen) {
    _query.screen = 'browseitems';
  }
  if (!_query.filter) {
    _query.filter = 'co';
  }

  _mk.items = $qsa('#market_itemlist td:first-child').map((td) => td.textContent);

  _mk.init = function () {
    _mk.table_init();

    const side = $element('div', $id('market_left').lastElementChild, ['.hvut-side hvut-mk-side']);
    $input(['button', $t('mk.syncBid')], side, null, () => { _mk.price_save('bid'); });
    $input(['button', $t('mk.syncAsk')], side, null, () => { _mk.price_save('ask'); });
    $input(['button', $t('mk.editPrice')], side, null, () => { _mk.price_edit(); });

    $id('account_amount').autocomplete = 'off';
  };

  _mk.table_init = function () {
    if (!$qs('#market_itemlist table')) {
      return;
    }
    $price.parse_market(_query.filter);
    Array.from($qs('#market_itemlist table').rows).forEach((tr, i) => {
      if (i === 0) {
        $element('th', tr, $t('mk.hvutPrice'));
        return;
      }
      const name = tr.cells[0].textContent;
      const td = $element('td', tr);
      $price.market[name].td = td;
    });
    _mk.price_update();
    _mk.order_check();
    _mk.click_linkify();
    _mk.add_crystalpack();
  };

  _mk.price_update = function () {
    const prices = $price.get();
    _mk.items.forEach((name) => {
      $price.market[name].td.textContent = prices[name] || '';
    });
  };

  _mk.order_check = function () {
    let td_index;
    if (_query.screen === 'buyorders') {
      td_index = 4;
    } else if (_query.screen === 'sellorders') {
      td_index = 5;
    } else {
      return;
    }
    Array.from($qs('#market_itemlist table').rows).slice(1).forEach((tr) => {
      const mybid = tr.cells[3].textContent;
      const marketbid = tr.cells[td_index].textContent;
      if (mybid !== marketbid) {
        tr.cells[3].classList.add('hvut-warn');
        tr.cells[td_index].classList.add('hvut-warn');
      }
    });
  };

  _mk.click_linkify = function () {
    Array.from($qs('#market_itemlist table').rows).forEach((tr) => {
      const onclick = tr.getAttribute('onclick');
      if (!onclick) {
        return;
      }
      const href = /document\.location='([^']+)'/.exec(onclick)[1];
      $element('a', tr.cells[0], { href });
      tr.removeAttribute('onclick');
    });
  };

  _mk.add_crystalpack = function () {
    if (_query.screen !== 'browseitems' || _query.filter !== 'mo') {
      return;
    }
    const crystals = ['Crystal of Vigor', 'Crystal of Finesse', 'Crystal of Swiftness', 'Crystal of Fortitude', 'Crystal of Cunning', 'Crystal of Knowledge', 'Crystal of Flames', 'Crystal of Frost', 'Crystal of Lightning', 'Crystal of Tempest', 'Crystal of Devotion', 'Crystal of Corruption'];
    const bid = crystals.reduce((s, e) => s + $price.market[e].bid * 1000, 0);
    const ask = crystals.reduce((s, e) => s + $price.market[e].ask * 1000, 0);
    $element('tr', [$qs('#market_itemlist table').rows[0], 'afterend'], [`/<td>Crystal Pack</td><td></td><td>${bid} C</td><td>${ask} C</td><td></td><td></td>`]);
  };

  _mk.price_edit = function () {
    $price.edit(_mk.items, _query.filter, _mk.price_update);
  };

  _mk.price_save = function (key) {
    $price.set_market(_mk.items, key);
    _mk.price_update();
  };

  GM_addStyle(/*css*/`
    #market_itemlist th { z-index: 1; }
    #market_itemlist tr { position: relative; }
    #market_itemlist td a { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }

    .hvut-mk-side { bottom: 20px; left: 32px; }
  `);

  _mk.init();
});
// [END 9] Bazaar - The Market */


//* [11] Bazaar - Monster Lab
$router.register('monsterLab', () => _query.s === 'Bazaar' && _query.ss === 'ml' && $config.settings.monsterLab, () => {
  const _ml = {};
  if (_query.create) {
  } else if (_query.slot) {
    if (_query.pane === 'skills') {
      const prev_button = $qs('img[src$="/monster/prev.png"]');
      prev_button.setAttribute('onclick', prev_button.getAttribute('onclick').replace('ss=ml', 'ss=ml&pane=skills'));
      const next_button = $qs('img[src$="/monster/next.png"]');
      next_button.setAttribute('onclick', next_button.getAttribute('onclick').replace('ss=ml', 'ss=ml&pane=skills'));
    }
  } else {
    GM_addStyle(/*css*/`
      #monster_outer { margin-left: 130px; font-weight: normal; }
      #monster_list .cspp { margin-top: 15px; overflow-y: scroll; }

      .hvut-ml-side { top: 38px; left: -110px; }
      .hvut-ml-sort { position: absolute; display: flex; top: 10px; left: 22px; font-size: 10pt; line-height: 16px; }
      .hvut-ml-sort > span { display: inline-block; margin: 0 5px; padding: 2px 0; border: 1px solid var(--color-border-default); box-sizing: border-box; }
      .hvut-ml-sort > .hvut-ml-sort-current { font-weight: bold; outline: 1px solid; }

      #monster_list { width: auto; }
      #monster_actions { width: auto; }
      #slot_pane { height: 514px !important; white-space: nowrap; }
      #slot_pane > div { position: relative; display: flex; height: 26px; line-height: 26px; }
      #slot_pane > div > div { margin-left: 10px; padding: 0; }
      #slot_pane .fc4 { font-size: 10pt; }
      #slot_pane > div > div:nth-child(1) { order: 1; width: 20px; }
      #slot_pane > div > div:nth-child(2) { order: 2; width: 210px; overflow: hidden; }
      #slot_pane > div > div:nth-child(4) { order: 3; width: 70px; }
      #slot_pane > div > div:nth-child(3) { order: 4; width: 40px; text-align: right; }
      #slot_pane > div > div:nth-child(7) { order: 5; width: 90px; }
      #slot_pane > div > div:nth-child(8) { order: 6; width: 25px; }
      #slot_pane > div > div:nth-child(9) { order: 7; width: 50px; }
      #slot_pane > div > div:nth-child(6) { order: 8; width: 200px; }
      #slot_pane > div > div:nth-child(5) { order: 9; width: 200px; }

      .hvut-ml-new { background-color: var(--color-bg-h1); }
      .hvut-ml-wins::after { content: '${$t('ml.lastUpdatedPrefix')}' attr(data-update); position: absolute; top: 2px; right: 615px; border: 1px solid var(--color-border-default); padding: 2px 4px; line-height: 16px; background-color: var(--color-bg-h1); visibility: hidden; }
      .hvut-ml-wins:hover::after { visibility: visible; }
      .hvut-ml-outdated { color: var(--color-font-highlight); }
      .hvut-ml-gains > span { display: inline-block; width: 25px; line-height: 22px; border-radius: 2px; background-color: var(--color-bg-invert); color: var(--color-font-invert); }
      .hvut-ml-gains > ul { visibility: hidden; position: absolute; top: 2px; right: 515px; margin: 0; padding: 5px 10px; border: 1px solid var(--color-border-default); list-style: none; font-size: 9pt; line-height: 20px; white-space: nowrap; background-color: var(--color-bg-default); z-index: 3; }
      .hvut-ml-gains:hover > ul { visibility: visible; }
      #slot_pane > div:nth-of-type(n+15):nth-last-of-type(-n+5) > .hvut-ml-gains > ul { top: auto; bottom: 2px; }
      .msn { height: auto; }
      .hvut-ml-feed { position: absolute; top: 5px; left: 62px; width: 124px; height: 12px; font-size: 8pt; line-height: 12px; }
      div:hover > .hvut-ml-feed { background-color: var(--color-bg-alpha); }

      .hvut-ml-summary { position: absolute; top: 38px; left: 10px; max-height: 500px; min-width: 400px; margin: 0; padding: 10px; overflow: auto; border: 1px solid var(--color-border-default); list-style: none; background-color: var(--color-bg-default); font-size: 9pt; line-height: 20px; text-align: left; white-space: nowrap; z-index: 1; }
      .hvut-ml-summary > li:first-child { margin-bottom: 5px; font-weight: bold; }
      .hvut-ml-summary > li { margin: 0 5px; }
      .hvut-ml-log { position: absolute; top: 38px; left: 610px; margin: 0; padding: 10px; width: 460px; height: 560px; column-count: 2; column-gap: 10px; border: 1px solid var(--color-border-default); list-style: none; background-color: var(--color-bg-default); font-size: 9pt; line-height: 16px; text-align: left; white-space: nowrap; z-index: 2; }
      .hvut-ml-log > li { overflow: hidden; text-overflow: ellipsis; }
      .hvut-ml-log > li:nth-child(-n+3) { column-span: all; font-weight: bold; }
      .hvut-ml-log > li:nth-child(3) { margin-bottom: 16px; }
      .hvut-ml-margin { margin-top: 16px !important; }
      .hvut-ml-break { break-after: column; }

      .hvut-ml-up { position: absolute; top: 39px; left: 0; bottom: 0; width: 100%; z-index: 9; background-color: var(--color-bg-default); font-size: 10pt; text-align: left; }
      .hvut-ml-up-list { height: 493px; margin: 20px 10px 10px; overflow-y: scroll; }
      .hvut-ml-up-table { table-layout: fixed; border-collapse: separate; border-spacing: 0 3px; margin: -3px auto; width: 1180px; line-height: 24px; text-align: center; white-space: nowrap; user-select: none; }
      .hvut-ml-up-table td { width: 24px; padding: 0; border-width: 1px 0; border-style: solid; border-color: var(--color-border-default); }
      .hvut-ml-up-table tr:first-child td { position: sticky; top: 0; font-size: 8pt; background-color: var(--color-bg-h1); }
      .hvut-ml-up-table tr:hover td { background-color: var(--color-bg-h1); }
      .hvut-ml-up-table tr td:hover { background-color: var(--color-bg-light); }
      .hvut-ml-up-table td:nth-child(1) { width: 30px; }
      .hvut-ml-up-table td:nth-child(2) { width: auto; text-align: left; padding-left: 5px; }
      .hvut-ml-up-table td:nth-child(3) { width: 90px; text-align: left; padding-left: 5px; }
      .hvut-ml-up-table td:nth-child(4) { width: 40px; }
      .hvut-ml-up-table td:nth-child(5) { width: 40px; }
      .hvut-ml-up-table td:nth-child(1) { border-left-width: 1px; }
      .hvut-ml-up-table td:nth-child(5),
      .hvut-ml-up-table td:nth-child(6),
      .hvut-ml-up-table td:nth-child(14),
      .hvut-ml-up-table td:nth-child(22),
      .hvut-ml-up-table td:nth-child(35) { border-right-width: 1px; }
      .hvut-ml-up-change { color: var(--color-font-highlight); }
      .hvut-ml-up-table td[data-desc]::after { content: attr(data-desc); visibility: hidden; position: absolute; top: 24px; left: -1px; white-space: nowrap; padding: 2px 10px; background-color: var(--color-bg-light); border: 1px solid var(--color-border-default); z-index: 1; }
      .hvut-ml-up-table td[data-desc]:nth-last-child(-n+13)::after { left: auto; right: -1px; }
      .hvut-ml-up-table td[data-desc]:hover::after { visibility: visible; }

      .hvut-ml-up-bottom { margin: 10px; }
      .hvut-ml-up-bottom > ul { float: left; margin: 0 5px; padding: 5px; list-style: none; border: 1px solid var(--color-border-default); }
      .hvut-ml-up-bottom li { margin: 5px; }
      .hvut-ml-up-bottom li::after { content: ''; display: block; clear: both; }
      .hvut-ml-up-bottom li.hvut-ml-up-nostock { color: var(--color-font-highlight); }
      .hvut-ml-up-bottom li > span { float: left; text-align: right; }
      .hvut-ml-up-crystal span:nth-child(1) { width: 70px; }
      .hvut-ml-up-crystal span:nth-child(2) { width: 90px; }
      .hvut-ml-up-crystal span:nth-child(3) { width: 100px; }
      .hvut-ml-up-crystal span:nth-child(4) { width: 90px; }
      .hvut-ml-up-token span:nth-child(1) { width: 130px; }
      .hvut-ml-up-token span:nth-child(2) { width: 70px; }
      .hvut-ml-up-buttons { float: right; width: 100px; display: flex; flex-direction: column; }
      .hvut-ml-up-buttons input { margin: 3px 0; }

      .hvut-ml-plc { display: flex; position: absolute; top: 39px; left: 0; bottom: 0; width: 100%; justify-content: center; align-items: center; z-index: 9; background-color: var(--color-bg-default); font-size: 10pt; text-align: left; white-space: nowrap; }
      .hvut-ml-plc-right { height: 635px; margin-left: 20px; }
      .hvut-ml-plc-buttons { display: flex; flex-wrap: wrap; justify-content: space-between; width: 250px; }
      .hvut-ml-plc-buttons input { margin: 0 0 4px; }
      .hvut-ml-plc-buttons input:nth-child(-n+3) { width: 32%; }
      .hvut-ml-plc-buttons input:nth-child(4) { width: 100%; margin-top: 16px; }
      .hvut-ml-plc-buttons input:nth-child(n+5) { width: 24%; }
      .hvut-ml-plc-table { table-layout: fixed; border-collapse: collapse; margin-top: 20px; width: 480px; }
      .hvut-ml-plc-table tr:first-child { font-weight: bold; }
      .hvut-ml-plc-table td { border: 1px solid var(--color-border-default); padding: 2px 5px; }
      .hvut-ml-plc-table td:first-child { width: 40px; text-align: right; }
      .hvut-ml-plc-left { width: 600px; height: 530px; margin-top: 105px; overflow: auto; line-height: 26px; }
      .hvut-ml-plc-left > div { display: flex; width: 572px; margin: 5px 0; padding: 5px 0; border: 1px solid var(--color-border-default); }
      .hvut-ml-plc-left > div:first-child { position: absolute; margin-top: -105px; outline: 1px solid; }
      .hvut-ml-plc-left > div > div { width: 240px; padding: 5px; border-left: 1px solid var(--color-border-default); }
      .hvut-ml-plc-left > div > div:first-child { width: 60px; border-left: 0; }
      .hvut-ml-plc-left input[type='number'] { width: 30px; text-align: right; }
      .hvut-ml-plc-del { width: 22px; margin: 0 10px 0 0 !important; }
      .hvut-ml-plc-btn { display: inline-block; width: 140px; text-align: center; }
      .hvut-ml-plc-btn > span { display: inline-block; width: 18px; line-height: 18px; border: 1px solid var(--color-border-default); margin: 0 1px; text-align: center; background-color: var(--color-bg-light); border-radius: 3px; cursor: default; }
      .hvut-ml-plc-btn > input { width: 25px; padding: 2px 0; border-width: 1px; border-radius: 0; }
      .hvut-ml-plc-btn > .hvut-ml-plc-up { background-color: var(--color-bg-h1); }
      .hvut-ml-plc-crystal { display: inline-block; width: 95px; text-align: right; }
    `);

    _ml.materials = ['Low-Grade Cloth', 'Mid-Grade Cloth', 'High-Grade Cloth', 'Low-Grade Leather', 'Mid-Grade Leather', 'High-Grade Leather', 'Low-Grade Metals', 'Mid-Grade Metals', 'High-Grade Metals', 'Low-Grade Wood', 'Mid-Grade Wood', 'High-Grade Wood', 'Crystallized Phazon', 'Shade Fragment', 'Repurposed Actuator', 'Defense Matrix Modulator', 'Binding of Slaughter', 'Binding of Balance', 'Binding of Isaac', 'Binding of Destruction', 'Binding of Focus', 'Binding of Friendship', 'Binding of Protection', 'Binding of Warding', 'Binding of the Fleet', 'Binding of the Barrier', 'Binding of the Nimble', 'Binding of Negation', 'Binding of the Elementalist', 'Binding of the Heaven-sent', 'Binding of the Demon-fiend', 'Binding of the Curse-weaver', 'Binding of the Earth-walker', 'Binding of Surtr', 'Binding of Niflheim', 'Binding of Mjolnir', 'Binding of Freyr', 'Binding of Heimdall', 'Binding of Fenrir', 'Binding of Dampening', 'Binding of Stoneskin', 'Binding of Deflection', 'Binding of the Ox', 'Binding of the Raccoon', 'Binding of the Cheetah', 'Binding of the Turtle', 'Binding of the Fox', 'Binding of the Owl', 'World Seed'];
    _ml.mobs = [];
    _ml.log = $config.get('ml_log', [{ version: 4.22 }]);

    _ml.parse = function (mob, doc) {
      mob.pl = parseInt($qs('.msl > div:nth-child(3)', doc).textContent.slice(4));
      mob.hunger = parseInt($qs('.msl > div:nth-child(5) img', doc).style.width) * 200;
      mob.morale = parseInt($qs('.msl > div:nth-child(6) img', doc).style.width) * 200;
      mob.wins = parseInt($qs('#monsterstats_right > div:nth-child(2) > div:nth-child(2)', doc).textContent);
      mob.kills = parseInt($qs('#monsterstats_right > div:nth-child(3) > div:nth-child(2)', doc).textContent);
      mob.log.pl = mob.pl;
      mob.log.wins = mob.wins;
      mob.log.kills = mob.kills;
      mob.log.update = Date.now();

      const stats = $qsa('#monsterstats_top td:nth-child(2)', doc).map((td) => parseInt(td.textContent));
      const pa = stats.slice(0, 6);
      const er = stats.slice(6, 12);
      mob.pa.forEach((e, i) => {
        e.value = pa[i];
        mob.log.pa[i][0] = pa[i];
      });
      mob.er.forEach((e, i) => {
        e.value = er[i];
        mob.log.er[i][0] = er[i];
      });

      $qsa('#chaosupg td:nth-child(2)', doc).forEach((td, i) => {
        mob.ct[i].value = $qsa('.mcu2', td).length;
        mob.log.ct[i][0] = mob.ct[i].value;
        mob.ct[i].max = 20 - $qsa('.mcu0', td).length;
        mob.log.ct[i][2] = mob.ct[i].max;
      });

      $config.set('ml_log', _ml.log);
    };

    _ml.price2str = function (price) {
      let str;
      if (price > 1000000) {
        str = (Math.round(price / 10000) / 100) + 'm';
      } else if (price > 1000) {
        str = (Math.round(price / 10) / 100) + 'k';
      } else {
        str = Math.round(price) + '';
      }
      return str;
    };

    // Monster List
    _ml.main = {
      node: {},
      gains: {},

      init: function () {
        $id('monster_list').addEventListener('click', _ml.main.click, true);
        $id('monster_list').addEventListener('mouseover', _ml.main.mouseover);
        $id('monster_list').addEventListener('mouseout', _ml.main.mouseout);

        const sort_div = $element('div', [$id('slot_pane'), 'beforebegin'], ['.hvut-ml-sort hvut-cphu-sub']);
        _ml.main.node.sort = {
          index: $element('span', sort_div, [{ textContent: $t('ml.sort.index') }, '!width: 40px;', { dataset: { action: 'sort', key: 'index' } }]),
          name: $element('span', sort_div, [$t('ml.sort.name'), '!width: 200px;', { dataset: { action: 'sort', key: 'name' } }]),
          class: $element('span', sort_div, [$t('ml.sort.class'), '!width: 75px;', { dataset: { action: 'sort', key: 'class' } }]),
          pl: $element('span', sort_div, [$t('ml.sort.pl'), '!width: 40px;', { dataset: { action: 'sort', key: 'pl' } }]),
          wins: $element('span', sort_div, [$t('ml.sort.wins'), '!width: 40px;', { dataset: { action: 'sort', key: 'wins' } }]),
          kills: $element('span', sort_div, [$t('ml.sort.kills'), '!width: 40px;', { dataset: { action: 'sort', key: 'kills' } }]),
          gains: $element('span', sort_div, [$t('ml.sort.gains'), '!width: 25px;', { dataset: { action: 'sort', key: 'gains' } }]),
          gifts: $element('span', sort_div, [$t('ml.sort.gifts'), '!width: 50px;', { dataset: { action: 'sort', key: 'gifts' } }]),
          morale: $element('span', sort_div, [$t('ml.sort.morale'), '!width: 200px;', { dataset: { action: 'sort', key: 'morale' } }]),
          hunger: $element('span', sort_div, [$t('ml.sort.hunger'), '!width: 200px;', { dataset: { action: 'sort', key: 'hunger' } }]),
        };

        if ($config.settings.monsterLabDefaultSort === 'index') {
          _ml.main.sort.key = 'index';
          _ml.main.sort.order = 1;
          _ml.main.node.sort.index.classList.add('hvut-ml-sort-current');
        } else {
          _ml.main.sort($config.settings.monsterLabDefaultSort);
        }

        const side_div = $element('div', $id('monster_outer'), ['.hvut-side hvut-ml-side']);
        $input(['button', $t('ml.side.summary')], side_div, null, () => { _ml.main.toggle_summary(); });
        $input(['button', $t('ml.side.log')], side_div, null, () => { _ml.main.toggle_log(-1); });
        $input(['button', $t('ml.side.reset')], side_div, null, () => { _ml.main.reset_log(); });
        $input(['button', $t('ml.side.price')], side_div, ['.hvut-side-margin'], () => { $price.edit('Materials', 'ma', _ml.main.edit_price); });
        $input(['button', $t('ml.side.updateWins')], side_div, null, () => { _ml.main.feedall(); });
        $input(['button', $t('ml.side.upgrade')], side_div, { id: 'hvut-ml-up-button' }, () => { _ml.upgrade.toggle(); });
        $input(['button', $t('ml.side.plc')], side_div, null, () => { _ml.plc.toggle(); });

        if ($config.settings.monsterLabCloseDefaultPopup) {
          $id('messagebox_outer')?.classList.add('hvut-none');
        }

        _ml.main.inventory();
      },
      click: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, index, key } = target.dataset;
        if (action === 'sort') {
          _ml.main.sort(key);
        } else if (action === 'morale') {
          e.stopPropagation();
          _ml.main.feed(index, 'drugs');
        } else if (action === 'hunger') {
          e.stopPropagation();
          _ml.main.feed(index, 'food');
        } else if (action === 'update') {
          e.stopPropagation();
          _ml.main.feed(index);
        }
      },
      mouseover: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, index } = target.dataset;
        if (action === 'log') {
          _ml.main.show_log(index);
        }
      },
      mouseout: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, index } = target.dataset;
        if (action === 'log') {
          _ml.main.hide_log(index);
        }
      },
      list: function () {
        const now = Date.now();
        _ml.mobs[-1] = { log: { date: now, gifts: (new Array(49)).fill(0) }, node: {} };

        $qsa('#slot_pane > div').forEach((div, i) => {
          const index = i + 1;
          if (div.getAttribute('onclick').includes('&create=new')) {
            _ml.log[index] = null;
            return;
          }

          let log = _ml.log[index];
          if (!log) {
            log = { date: now, update: 0, pl: null, wins: 0, kills: 0, pa: [], er: [], ct: [], gifts: [] };
            _ml.log[index] = log;
            for (let i = 0; i < 6; i++) {
              log.pa[i] = [0, 0];
              log.er[i] = [0, 0];
            }
            for (let i = 0; i < 12; i++) {
              log.ct[i] = [0, 0, 0];
            }
            for (let i = 0; i < 49; i++) {
              log.gifts[i] = 0;
            }
          }
          if (_ml.mobs[-1].log.date > log.date) {
            _ml.mobs[-1].log.date = log.date;
          }

          const mob = { index, log, status: -1, pa: [], er: [], ct: [], node: { div: div } };
          _ml.mobs[mob.index] = mob;

          mob.name = div.children[1].textContent;
          mob.class = div.children[3].textContent;
          mob.pl = parseInt(div.children[2].textContent.slice(4));
          div.children[2].textContent = mob.pl;
          if (mob.pl !== mob.log.pl) {
            mob.update_needed = true;
          }
          mob.wins = mob.log.wins;
          mob.kills = mob.log.kills;
          for (let i = 0; i < 6; i++) {
            mob.pa[i] = { value: log.pa[i][0], to: 0 };
            mob.er[i] = { value: log.er[i][0], to: 0 };
          }
          for (let i = 0; i < 12; i++) {
            mob.ct[i] = { value: log.ct[i][0], to: 0, max: log.ct[i][2] };
          }

          const hungerdiv = div.children[4];
          const moralediv = div.children[5];
          hungerdiv.dataset.action = 'hunger';
          hungerdiv.dataset.index = index;
          moralediv.dataset.action = 'morale';
          moralediv.dataset.index = index;

          mob.node.hungerbar = hungerdiv.firstElementChild.firstElementChild;
          mob.node.moralebar = moralediv.firstElementChild.firstElementChild;
          mob.hunger = parseInt(mob.node.hungerbar.style.width) * 200;
          mob.morale = parseInt(mob.node.moralebar.style.width) * 200;
          mob.node.hunger = $element('div', hungerdiv.firstElementChild, [mob.hunger, '.hvut-ml-feed']);
          mob.node.morale = $element('div', moralediv.firstElementChild, [mob.morale, '.hvut-ml-feed']);
          mob.node.wins = $element('div', div, ['.hvut-ml-wins', { dataset: { action: 'update', index } }]);
          mob.node.gains = $element('div', div, ['.hvut-ml-gains']);
          mob.node.gifts = $element('div', div, { dataset: { action: 'log', index } });

          if (mob.log.update) {
            mob.node.wins.textContent = `${mob.wins} / ${mob.kills}`;
            mob.node.wins.dataset.update = new Date(mob.log.update).toLocaleDateString();
            if (mob.log.update < now - (1000 * 60 * 60 * 24 * 7)) {
              mob.node.wins.classList.add('hvut-ml-outdated');
            }
          } else {
            mob.node.wins.textContent = '-';
          }

          const gains = _ml.main.gains[mob.name.toLowerCase()];
          if (gains) {
            mob.gains = Object.values(gains).reduce((s, c) => (s + c), 0);
            div.classList.add('hvut-ml-new');
            $element('span', mob.node.gains, mob.gains);
            const ul = $element('ul', mob.node.gains);
            Object.entries(gains).forEach(([name, count]) => {
              const index = _ml.materials.indexOf(name);
              mob.log.gifts[index] += count;
              $element('li', ul, `${count}x ${name}`);
            });
          }

          for (let i = 0; i < 49; i++) {
            _ml.mobs[-1].log.gifts[i] += mob.log.gifts[i];
          }
          mob.gifts = mob.log.gifts.reduce((s, e) => (s + e), 0);
          mob.node.gifts.textContent = mob.gifts;
        });

        $config.set('ml_log', _ml.log);
      },
      sort: function (key) {
        if (!['index', 'name', 'class', 'pl', 'wins', 'kills', 'gains', 'gifts', 'morale', 'hunger'].includes(key)) {
          return;
        }
        let order = ['pl', 'wins', 'kills', 'gains', 'gifts'].includes(key) ? -1 : 1;
        if (key === _ml.main.sort.key) {
          order = _ml.main.sort.order * -1;
        }
        if (_ml.main.sort.key) {
          _ml.main.node.sort[_ml.main.sort.key].classList.remove('hvut-ml-sort-current');
        }
        _ml.main.node.sort[key].classList.add('hvut-ml-sort-current');
        _ml.main.sort.key = key;
        _ml.main.sort.order = order;
        if (!_ml.main.sort.list) {
          const empty = $qsa('#slot_pane > div[onclick*="&create=new"]').map((div) => ({ node: { div }, index: parseInt(div.firstElementChild.textContent) }));
          _ml.main.sort.list = _ml.mobs.filter((mob) => mob).concat(empty);
        }
        _ml.main.sort.list.sort((a, b) => $util.compareByKey(a, b, key, order));
        $id('slot_pane').prepend(..._ml.main.sort.list.map((mob) => mob.node.div));
      },
      inventory: async function () {
        await $item.once();
        $qsa('#monster_actions > div > div > span').forEach((span) => {
          const text = span.textContent;
          const reg = /(\d+)x (.+)/;
          const exec = reg.exec(text);
          if (exec) {
            const [, count, item] = exec;
            const stock = $item.count(item);
            $element('', span, ` (${stock})`);
            if (count > stock) {
              span.classList.add('hvut-warn');
            }
          }
        });
      },
      feed: async function (index, food) {
        const mob = _ml.mobs[index];
        if (!mob.status) {
          return;
        }
        mob.status = 0;
        mob.node.wins.textContent = '...';
        const html = await $ajax.fetch(`?s=Bazaar&ss=ml&slot=${mob.index}`, food ? `food_action=${food}` : '');
        const doc = $doc(html);
        _ml.main.onsuccess(index, doc);
        //_ml.main.onerror(index);
      },
      feedall: function (stat, value, food) {
        _ml.mobs.forEach((mob) => { _ml.main.feed(mob.index, (!value || value >= mob[stat]) ? food : null); });
      },
      onsuccess: function (index, doc) {
        const mob = _ml.mobs[index];
        _ml.parse(mob, doc);
        mob.status = 1;
        mob.node.wins.dataset.update = new Date(mob.log.update).toLocaleDateString();
        mob.node.wins.classList.remove('hvut-ml-outdated');
        mob.node.wins.textContent = `${mob.wins} / ${mob.kills}`;
        mob.node.hunger.textContent = mob.hunger;
        mob.node.hungerbar.style.width = (mob.hunger / 200) + 'px';
        mob.node.morale.textContent = mob.morale;
        mob.node.moralebar.style.width = (mob.morale / 200) + 'px';
      },
      onerror: function (index) {
        const mob = _ml.mobs[index];
        mob.status = -1;
        mob.node.wins.classList.add('hvut-ml-outdated');
        mob.node.wins.textContent = 'failed';
      },
      edit_price: function () {
        _ml.main.make_summary();
        if (_ml.mobs[-1].node.log) {
          _ml.main.make_log(-1);
        }
        _ml.mobs.forEach((mob) => {
          if (mob.node.log) {
            _ml.main.make_log(mob.index);
          }
        });
      },
      parse_summary: function () {
        if (!$id('messagebox_outer')) {
          return;
        }
        let exec;
        let monster;
        const errors = [];
        get_message(null, true).forEach((msg) => {
          if (!msg) {
            return;
          } else if (exec = /^(.+) brought you (?:a gift|some gifts)!$/.exec(msg)) {
            monster = exec[1].toLowerCase();
            _ml.main.gains[monster] = {};
          } else if (exec = /^Received (\d+)x (.+)$/.exec(msg)) {
            const name = exec[2];
            const count = parseInt(exec[1]);
            _ml.main.gains[monster][name] = count;
          } else {
            errors.push(msg);
          }
        });
        if (errors.length) {
          popup(errors);
        }
      },
      toggle_summary: function () {
        _ml.main.node.summary?.classList.toggle('hvut-none');
      },
      make_summary: function () {
        const gains = Object.values(_ml.main.gains);
        if (!gains.length) {
          return;
        }
        const summary = {};
        gains.forEach((gifts) => {
          Object.entries(gifts).forEach(([name, count]) => {
            if (!summary[name]) {
              summary[name] = 0;
            }
            summary[name] += count;
          });
        });
        const total_mobs = gains.length;
        const total_gifts = Object.values(summary).reduce((s, e) => (s + e), 0);
        const income = $price.value(summary);
        if (!_ml.main.node.summary) {
          _ml.main.node.summary = $element('ul', $id('monster_outer'), ['.hvut-ml-summary']);
        }
        _ml.main.node.summary.innerHTML = '';
        $element('li', _ml.main.node.summary, $t('ml.summaryLine', { mobs: total_mobs, gifts: total_gifts, income: _ml.price2str(income) }));
        _ml.materials.forEach((item) => {
          if (summary[item]) {
            $element('li', _ml.main.node.summary, `${summary[item]} x ${item}`);
          }
        });
      },
      toggle_log: function (index) {
        const mob = _ml.mobs[index];
        if (mob.node.log?.parentNode) {
          _ml.main.hide_log(index);
        } else {
          _ml.main.show_log(index);
        }
      },
      show_log: function (index) {
        const mob = _ml.mobs[index];
        if (!mob.node.log) {
          _ml.main.make_log(index);
        }
        $id('monster_outer').appendChild(mob.node.log);
      },
      hide_log: function (index) {
        const mob = _ml.mobs[index];
        mob.node.log?.remove();
      },
      make_log: function (index) {
        const mob = _ml.mobs[index];
        if (!mob.node.log) {
          mob.node.log = $element('ul', null, ['.hvut-ml-log']);
        }
        mob.node.log.innerHTML = '';
        const date = mob.log.date;
        const days = (Date.now() - date) / (1000 * 60 * 60 * 24);
        const count = mob.log.gifts.reduce((s, e) => (s + e), 0);
        const summary = {};
        _ml.materials.forEach((item, i) => {
          const li = $element('li', mob.node.log, `${mob.log.gifts[i]} x ${item}`);
          if (i === 12 || i === 16 || i === 22 || i === 28 || i === 33 || i === 39 || i === 42 || i === 48) {
            li.classList.add('hvut-ml-margin');
          }
          if (i === 27) {
            li.classList.add('hvut-ml-break');
          }
          summary[item] = mob.log.gifts[i];
        });
        const income = $price.value(summary);

        const safeDays = Math.max(days, 1 / 86400);
        mob.node.log.prepend(
          $element('li', null, $t('ml.logDays', { days: Math.round(days * 10) / 10, date: (new Date(date)).toLocaleString() })),
          $element('li', null, $t('ml.logTotal', { count, income: _ml.price2str(income) })),
          $element('li', null, $t('ml.logDaily', { count: Math.round(count / safeDays * 10) / 10, income: _ml.price2str(income / safeDays) }))
        );
      },
      reset_log: function () {
        if (confirm($t('ml.resetConfirm'))) {
          $config.del('ml_log');
          location.href = location.href;
        }
      },
    };

    _ml.main.parse_summary();
    _ml.main.make_summary();
    _ml.main.list();
    _ml.main.init();

    // Monster Upgrader
    _ml.upgrade = {
      node: {},
      pa: [
        { query: 'pa_str', text: $t('ml.paShort')[0], crystal: 'Crystal of Vigor' },
        { query: 'pa_dex', text: $t('ml.paShort')[1], crystal: 'Crystal of Finesse' },
        { query: 'pa_agi', text: $t('ml.paShort')[2], crystal: 'Crystal of Swiftness' },
        { query: 'pa_end', text: $t('ml.paShort')[3], crystal: 'Crystal of Fortitude' },
        { query: 'pa_int', text: $t('ml.paShort')[4], crystal: 'Crystal of Cunning' },
        { query: 'pa_wis', text: $t('ml.paShort')[5], crystal: 'Crystal of Knowledge' },
      ],
      er: [
        { query: 'er_fire', text: $t('ml.erShort')[0], crystal: 'Crystal of Flames' },
        { query: 'er_cold', text: $t('ml.erShort')[1], crystal: 'Crystal of Frost' },
        { query: 'er_elec', text: $t('ml.erShort')[2], crystal: 'Crystal of Lightning' },
        { query: 'er_wind', text: $t('ml.erShort')[3], crystal: 'Crystal of Tempest' },
        { query: 'er_holy', text: $t('ml.erShort')[4], crystal: 'Crystal of Devotion' },
        { query: 'er_dark', text: $t('ml.erShort')[5], crystal: 'Crystal of Corruption' },
      ],
      ct: [
        { query: 'affect', text: 'Scavenging', desc: 'Increases the gift factor by 2.5%' },
        { query: 'health', text: 'Fortitude', desc: 'Increases monster health by 5%' },
        { query: 'damage', text: 'Brutality', desc: 'Increases monster damage by 2.5%' },
        { query: 'accur', text: 'Accuracy', desc: 'Increases monster accuracy by 5%' },
        { query: 'cevbl', text: 'Precision', desc: 'Decreases effective target evade/block by 1%' },
        { query: 'cpare', text: 'Overpower', desc: 'Decreases effective target parry/resist by 1%' },
        { query: 'parry', text: 'Interception', desc: 'Increases monster parry by 0.5%' },
        { query: 'resist', text: 'Dissipation', desc: 'Increases monster resist by 0.5%' },
        { query: 'evade', text: 'Evasion', desc: 'Increases monster evade by 0.5%' },
        { query: 'phymit', text: 'Defense', desc: 'Increases monster physical mitigation by 1%' },
        { query: 'magmit', text: 'Warding', desc: 'Increases monster magical mitigation by 1%' },
        { query: 'atkspd', text: 'Swiftness', desc: 'Increases monster attack speed by 2.5%' },
      ],
      pa_pl: [0],
      er_pl: [0],
      pa_crystal: [0],
      er_crystal: [0],
      pa_morale: [0],
      er_morale: [0],

      init: async function () {
        if (_ml.upgrade.inited) {
          return;
        }
        _ml.upgrade.inited = true;

        _ml.upgrade.node.button = $id('hvut-ml-up-button');
        _ml.upgrade.node.button.disabled = true;
        await $item.once();
        _ml.upgrade.pa.forEach((e) => {
          e.stock = $item.count(e.crystal);
        });
        _ml.upgrade.er.forEach((e) => {
          e.stock = $item.count(e.crystal);
        });
        _ml.upgrade.ct.stock = $item.count('Chaos Token');
        _ml.upgrade.node.button.disabled = false;
        await _ml.upgrade.update();

        _ml.upgrade.node.div = $element('div', $id('mainpane'), ['.hvut-ml-up']);
        const list = $element('div', _ml.upgrade.node.div, ['.hvut-ml-up-list'], { mousedown: (e) => { _ml.upgrade.mousedown(e); }, contextmenu: (e) => { _ml.upgrade.contextmenu(e); } });
        const bottom = $element('div', _ml.upgrade.node.div, ['.hvut-ml-up-bottom']);

        _ml.upgrade.sort.key = 'index';
        _ml.upgrade.sort.order = 1;

        _ml.upgrade.node.table = $element('table', list, ['.hvut-ml-up-table']);
        const thead = $element('tr', _ml.upgrade.node.table);
        $element('td', thead, { textContent: '#', dataset: { action: 'sort', key: 'index' } });
        $element('td', thead, ['name', { dataset: { action: 'sort', key: 'name' } }]);
        $element('td', thead, ['class', { dataset: { action: 'sort', key: 'class' } }]);
        $element('td', thead, ['pl', { dataset: { action: 'sort', key: 'pl' } }]);
        $element('td', thead, ['morale', { dataset: { action: 'sort', key: 'morale' } }]);
        $element('td', thead, ['*', { dataset: { action: 'reset', index: 'all', desc: $t('ml.up.resetDesc') } }]);

        $element('td', thead, ['+', { dataset: { action: 'upgrade', index: 'all', type: 'pa', item: 'all', desc: $t('ml.up.paAllDesc') } }]);
        $element('td', thead, ['=', { dataset: { action: 'upgrade', index: 'all', type: 'pa', item: 'equal', desc: $t('ml.up.paEqualDesc') } }]);
        _ml.upgrade.pa.forEach((pa, i) => { $element('td', thead, [pa.text.toLowerCase(), { dataset: { action: 'upgrade', index: 'all', type: 'pa', item: i, desc: pa.crystal } }]); });

        $element('td', thead, ['+', { dataset: { action: 'upgrade', index: 'all', type: 'er', item: 'all', desc: $t('ml.up.erAllDesc') } }]);
        $element('td', thead, ['=', { dataset: { action: 'upgrade', index: 'all', type: 'er', item: 'equal', desc: $t('ml.up.erEqualDesc') } }]);
        _ml.upgrade.er.forEach((er, i) => { $element('td', thead, [er.text.toLowerCase(), { dataset: { action: 'upgrade', index: 'all', type: 'er', item: i, desc: er.crystal } }]); });

        $element('td', thead, ['+', { dataset: { action: 'upgrade', index: 'all', type: 'ct', item: 'all', desc: $t('ml.up.ctAllDesc') } }]);
        _ml.upgrade.ct.forEach((ct, i) => { $element('td', thead, [ct.text.slice(0, 3).toLowerCase(), { dataset: { action: 'upgrade', index: 'all', type: 'ct', item: i, desc: `${ct.text} : ${ct.desc}` } }]); });

        const pa_ul = $element('ul', bottom, ['.hvut-ml-up-crystal']);
        _ml.upgrade.pa.forEach((e) => {
          e.li = $element('li', pa_ul);
        });
        const er_ul = $element('ul', bottom, ['.hvut-ml-up-crystal']);
        _ml.upgrade.er.forEach((e) => {
          e.li = $element('li', er_ul);
        });
        _ml.upgrade.ct.ul = $element('ul', bottom, ['.hvut-ml-up-token']);

        const buttons = $element('div', bottom, ['.hvut-ml-up-buttons']);
        $input(['button', $t('ml.up.save')], buttons, null, () => { _ml.upgrade.save(); });
        $input(['button', $t('ml.up.load')], buttons, null, () => { _ml.upgrade.load(); });
        _ml.upgrade.node.update = $input(['button', $t('ml.up.update')], buttons, null, () => { _ml.upgrade.force_update(); });
        _ml.upgrade.node.run = $input(['button', $t('ml.up.run')], buttons, null, () => { _ml.upgrade.run(); });
        $input(['button', $t('ml.up.close')], buttons, null, () => { _ml.upgrade.toggle(); });

        Object.assign(_ml.upgrade, $util.buildMonsterUpgradeTables(25, 50));
        _ml.upgrade.pa.forEach((e) => {
          e.used = 0;
          e.require = 0;
        });
        _ml.upgrade.er.forEach((e) => {
          e.used = 0;
          e.require = 0;
        });

        let ct_slot = $qsa('#slot_pane > div.msl').length;
        const ct_next = parseInt(/Cost: (\d+) Chaos Token/.exec($id('monster_actions').textContent)[1]);
        if (ct_next === Math.ceil(1 + Math.pow(ct_slot, 1.2))) {
        } else if (ct_next === Math.ceil(1 + Math.pow(ct_slot / 2, 1.2))) {
          ct_slot = ct_slot / 2;
        } else {
          ct_slot = 0;
        }
        _ml.upgrade.ct.unlock = 0;
        for (let i = 0; i < ct_slot; i++) {
          _ml.upgrade.ct.unlock += Math.ceil(1 + Math.pow(i, 1.2));
        }
        _ml.upgrade.ct.used = 0;
        _ml.upgrade.ct.require = 0;

        // create mob list table here
        _ml.mobs.forEach((mob) => {
          mob.node.tr = $element('tr', _ml.upgrade.node.table);
          const tr = mob.node.tr;

          $element('td', tr, mob.index);
          $element('td', tr, mob.name);
          $element('td', tr, mob.class);
          mob.node.pl = $element('td', tr, mob.pl);
          mob.node.morale = $element('td', tr, mob.morale / 100);
          $element('td', tr, ['*', { dataset: { action: 'reset', index: mob.index } }]);

          $element('td', tr, ['+', { dataset: { action: 'upgrade', index: mob.index, type: 'pa', item: 'all' } }]);
          $element('td', tr, ['=', { dataset: { action: 'upgrade', index: mob.index, type: 'pa', item: 'equal' } }]);
          mob.pa.forEach((e, i) => {
            e.node = $element('td', tr, [e.value, { dataset: { action: 'upgrade', index: mob.index, type: 'pa', item: i } }]);
            e.to = e.value;
            e.used = _ml.upgrade.pa_crystal[e.value];
            _ml.upgrade.pa[i].used += e.used;
            e.require = 0;
          });

          $element('td', tr, ['+', { dataset: { action: 'upgrade', index: mob.index, type: 'er', item: 'all' } }]);
          $element('td', tr, ['=', { dataset: { action: 'upgrade', index: mob.index, type: 'er', item: 'equal' } }]);
          mob.er.forEach((e, i) => {
            e.node = $element('td', tr, [e.value, { dataset: { action: 'upgrade', index: mob.index, type: 'er', item: i } }]);
            e.to = e.value;
            e.used = _ml.upgrade.er_crystal[e.value];
            _ml.upgrade.er[i].used += e.used;
            e.require = 0;
          });

          mob.ct.used = 0;
          mob.ct.require = 0;
          $element('td', tr, ['+', { dataset: { action: 'upgrade', index: mob.index, type: 'ct', item: 'all' } }]);
          mob.ct.forEach((e, i) => {
            e.node = $element('td', tr, [e.value, { dataset: { action: 'upgrade', index: mob.index, type: 'ct', item: i } }]);
            e.to = e.value;
            mob.ct.used += (1 + e.value) * e.value / 2;
          });
          _ml.upgrade.ct.used += mob.ct.used;
        });

        _ml.upgrade.sum();
        _ml.upgrade.load();
      },
      mousedown: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, index, type, item, key } = target.dataset;
        if (action === 'sort') {
          _ml.upgrade.sort(key);
        } else if (action === 'reset') {
          _ml.upgrade.reset(index);
        } else if (action === 'upgrade') {
          const inc = (e.button === 0) ? 1 : (e.button === 2) ? -1 : 0;
          _ml.upgrade.exec(index, type, item, inc);
        }
      },
      contextmenu: function (e) {
        e.preventDefault();
      },
      update: async function () {
        const mobs = _ml.mobs.filter((mob) => mob.update_needed);
        const total = mobs.length;
        if (!total) {
          return;
        }

        _ml.upgrade.node.button.disabled = true;
        _ml.upgrade.node.button.value = $t('ml.up.updating');
        if (_ml.upgrade.node.run) {
          _ml.upgrade.node.run.disabled = true;
          _ml.upgrade.node.run.value = $t('ml.up.updating');
        }

        async function update(mob) {
          const html = await $ajax.fetch(`?s=Bazaar&ss=ml&slot=${mob.index}`);
          const doc = $doc(html);
          done++;
          mob.update_needed = false;
          _ml.parse(mob, doc);
          _ml.upgrade.node.button.value = $t('ml.up.updatingProgress', { done, total });
          if (_ml.upgrade.node.run) {
            _ml.upgrade.node.run.value = `${done}/${total}`;
          }
        }

        let done = 0;
        const requests = mobs.map((mob) => update(mob));
        await Promise.all(requests);

        $config.set('ml_log', _ml.log);
        _ml.upgrade.node.button.disabled = false;
        _ml.upgrade.node.button.value = $t('ml.side.upgrade');
        if (_ml.upgrade.node.run) {
          _ml.upgrade.node.run.value = $t('common.completed');
        }
      },
      force_update: function () {
        _ml.mobs.forEach((mob) => {
          mob.log.pl = -1;
        });
        $config.set('ml_log', _ml.log);
        location.href = location.href;
      },
      sort: function (key) {
        if (!['index', 'name', 'class', 'pl', 'wins', 'kills', 'gains', 'gifts', 'morale', 'hunger'].includes(key)) {
          return;
        }
        let order = ['wins', 'kills', 'gains', 'gifts'].includes(key) ? -1 : 1;
        if (key === _ml.upgrade.sort.key) {
          order = _ml.upgrade.sort.order * -1;
        }
        _ml.upgrade.sort.key = key;
        _ml.upgrade.sort.order = order;

        if (!_ml.upgrade.sort.list) {
          _ml.upgrade.sort.list = _ml.mobs.filter((mob) => mob);
        }
        _ml.upgrade.sort.list.sort((a, b) => $util.compareByKey(a, b, key, order));
        _ml.upgrade.node.table.append(..._ml.upgrade.sort.list.map((mob) => mob.node.tr));
      },
      exec: function (index, type, item, inc) {
        let mobs;
        if (index === 'all') {
          mobs = _ml.mobs;
        } else {
          mobs = [_ml.mobs[index]];
        }
        mobs.forEach((mob) => {
          let items;
          if (item === 'equal') {
            const max = Math.max(...mob[type].map((e) => e.to));
            mob[type].forEach((e) => { e.to = max; });
            items = mob[type];
            inc = 0;
          } else if (item === 'all') {
            items = mob[type];
          } else {
            items = [mob[type][item]];
          }
          items.forEach((e) => {
            const value = e.value;
            let to = e.to + inc;
            const max = (type === 'pa') ? 25 : (type === 'er') ? 50 : (type === 'ct') ? e.max : 0;
            if (to < value) {
              to = value;
            } else if (to > max) {
              to = max;
            }
            e.to = to;
            e.node.textContent = to;
            if (to > value) {
              e.node.classList.add('hvut-ml-up-change');
            } else {
              e.node.classList.remove('hvut-ml-up-change');
            }
          });
          _ml.upgrade.calc(mob);

          mob.node.pl.textContent = mob.pl_to;
          if (mob.pl === mob.pl_to) {
            mob.node.pl.classList.remove('hvut-ml-up-change');
          } else {
            mob.node.pl.classList.add('hvut-ml-up-change');
          }
          mob.node.morale.textContent = mob.morale_to / 100;
          if (mob.morale === mob.morale_to) {
            mob.node.morale.classList.remove('hvut-ml-up-change');
          } else {
            mob.node.morale.classList.add('hvut-ml-up-change');
          }
        });

        _ml.upgrade.sum(true);
      },
      reset: function (index) {
        let mobs;
        if (index === 'all') {
          mobs = _ml.mobs;
        } else {
          mobs = [_ml.mobs[index]];
        }
        mobs.forEach((mob) => {
          mob.pa.forEach((e) => {
            e.to = e.value;
          });
          mob.er.forEach((e) => {
            e.to = e.value;
          });
          mob.ct.forEach((e) => {
            e.to = e.value;
          });
          _ml.upgrade.exec(mob.index, 'pa', 'all', 0);
          _ml.upgrade.exec(mob.index, 'er', 'all', 0);
          _ml.upgrade.exec(mob.index, 'ct', 'all', 0);
          //_ml.upgrade.calc(mob);
        });
        //_ml.upgrade.sum(true);
      },
      calc: function (mob) {
        mob.pa.forEach((e) => {
          e.require = _ml.upgrade.pa_crystal[e.to] - _ml.upgrade.pa_crystal[e.value];
        });
        mob.er.forEach((e) => {
          e.require = _ml.upgrade.er_crystal[e.to] - _ml.upgrade.er_crystal[e.value];
        });

        mob.ct.require = mob.ct.reduce((s, e) => (s + (e.value + 1 + e.to) * (e.to - e.value) / 2), 0);
        mob.pl_to = Math.round(
          mob.pa.reduce((s, e) => (s + _ml.upgrade.pa_pl[e.to]), 0)
          + mob.er.reduce((s, e) => (s + _ml.upgrade.er_pl[e.to]), 0)
        );
        mob.morale_to = Math.min(
          24000,
          mob.morale
          + mob.pa.reduce((s, e) => (s + (_ml.upgrade.pa_morale[e.to] - _ml.upgrade.pa_morale[e.value])), 0)
          + mob.er.reduce((s, e) => (s + (_ml.upgrade.er_morale[e.to] - _ml.upgrade.er_morale[e.value])), 0)
        );
      },
      sum: function (calc) {
        if (calc) {
          _ml.upgrade.pa.forEach((e) => {
            e.require = 0;
          });
          _ml.upgrade.er.forEach((e) => {
            e.require = 0;
          });
          _ml.upgrade.ct.require = 0;

          _ml.mobs.forEach((mob) => {
            mob.pa.forEach((e, i) => {
              _ml.upgrade.pa[i].require += e.require;
            });
            mob.er.forEach((e, i) => {
              _ml.upgrade.er[i].require += e.require;
            });
            _ml.upgrade.ct.require += mob.ct.require;
          });
        }

        const renderCrystalList = (list) => {
          list.forEach((e) => {
            e.li.innerHTML = `
              <span>${e.crystal.slice(11)}</span>
              <span>${e.used.toLocaleString()}</span>
              <span>+${e.require.toLocaleString()}</span>
              <span>(${e.stock.toLocaleString()})</span>`;
            e.li.classList.toggle('hvut-ml-up-nostock', e.require > e.stock);
          });
        };
        renderCrystalList(_ml.upgrade.pa);
        renderCrystalList(_ml.upgrade.er);

        _ml.upgrade.ct.ul.innerHTML = `
          <li><span>${$t('ml.up.tokensTitle')}</span></li>
          <li><span>${$t('ml.up.tokensUnlock')}</span><span>${_ml.upgrade.ct.unlock.toLocaleString()}</span></li>
          <li><span>${$t('ml.up.tokensUpgrade')}</span><span>${_ml.upgrade.ct.used.toLocaleString()}</span></li>
          <li><span>${$t('ml.up.tokensUsed')}</span><span>${(_ml.upgrade.ct.unlock + _ml.upgrade.ct.used).toLocaleString()}</span></li>
          <li><span>${$t('ml.up.tokensRequire')}</span><span>${_ml.upgrade.ct.require.toLocaleString()}</span></li>
          <li><span>${$t('ml.up.tokensStock')}</span><span>${_ml.upgrade.ct.stock.toLocaleString()}</span></li>`;

        if (_ml.upgrade.ct.require > _ml.upgrade.ct.stock) {
          _ml.upgrade.ct.ul.lastElementChild.classList.add('hvut-ml-up-nostock');
        }
        _ml.upgrade.stock = !$qs('.hvut-ml-up-nostock');
        _ml.upgrade.node.run.disabled = !_ml.upgrade.stock;
      },
      run: async function () {
        if (!_ml.upgrade.stock) {
          alert($t('ml.up.notEnough'));
          return;
        }
        if (!confirm($t('ml.up.confirmUpgrade'))) {
          return;
        }

        const urls = [];
        _ml.mobs.forEach((mob) => {
          let update_needed = false;
          mob.pa.forEach((e, i) => {
            let count = e.to - e.value;
            if (count < 1) {
              return;
            }
            update_needed = true;
            while (count > 10) {
              urls.push([`?s=Bazaar&ss=ml&slot=${mob.index}`, `crystal_upgrade=${_ml.upgrade.pa[i].query}&crystal_count=10`]);
              count -= 10;
            }
            urls.push([`?s=Bazaar&ss=ml&slot=${mob.index}`, `crystal_upgrade=${_ml.upgrade.pa[i].query}&crystal_count=${count}`]);
          });
          mob.er.forEach((e, i) => {
            let count = e.to - e.value;
            if (count < 1) {
              return;
            }
            update_needed = true;
            while (count > 10) {
              urls.push([`?s=Bazaar&ss=ml&slot=${mob.index}`, `crystal_upgrade=${_ml.upgrade.er[i].query}&crystal_count=10`]);
              count -= 10;
            }
            urls.push([`?s=Bazaar&ss=ml&slot=${mob.index}`, `crystal_upgrade=${_ml.upgrade.er[i].query}&crystal_count=${count}`]);
          });
          mob.ct.forEach((e, i) => {
            let count = e.to - e.value;
            if (count < 1) {
              return;
            }
            update_needed = true;
            while (count > 10) {
              urls.push([`?s=Bazaar&ss=ml&slot=${mob.index}`, `chaos_upgrade=${_ml.upgrade.ct[i].query}&chaos_count=10`]);
              count -= 10;
            }
            urls.push([`?s=Bazaar&ss=ml&slot=${mob.index}`, `chaos_upgrade=${_ml.upgrade.ct[i].query}&chaos_count=${count}`]);
          });
          if (update_needed) {
            mob.update_needed = true;
            mob.log.pl = -1;
          }
        });

        const total = urls.length;
        if (total === 0) {
          return;
        }
        $config.set('ml_log', _ml.log);
        _ml.upgrade.node.run.disabled = true;
        _ml.upgrade.node.update.disabled = true;

        async function upgrade(url, post) {
          await $ajax.fetch(url, post);
          done++;
          _ml.upgrade.node.run.value = `${done}/${total}`;
        }

        let done = 0;
        const requests = urls.map(([url, post]) => upgrade(url, post));
        await Promise.all(requests);
        _ml.upgrade.update();
      },
      save: function () {
        _ml.mobs.forEach((mob) => {
          mob.log.pa.forEach((e, i) => {
            e[1] = mob.pa[i].to;
          });
          mob.log.er.forEach((e, i) => {
            e[1] = mob.er[i].to;
          });
          mob.log.ct.forEach((e, i) => {
            e[1] = mob.ct[i].to;
          });
        });

        $config.set('ml_log', _ml.log);
      },
      load: function () {
        _ml.mobs.forEach((mob) => {
          mob.pa.forEach((e, j) => {
            e.to = mob.log.pa[j][1] || e.value;
          });
          mob.er.forEach((e, j) => {
            e.to = mob.log.er[j][1] || e.value;
          });
          mob.ct.forEach((e, j) => {
            e.to = mob.log.ct[j][1] || e.value;
          });
        });

        _ml.upgrade.exec('all', 'pa', 'all', 0);
        _ml.upgrade.exec('all', 'er', 'all', 0);
        _ml.upgrade.exec('all', 'ct', 'all', 0);
      },
      toggle: function () {
        $id('messagebox_outer')?.remove();
        _ml.upgrade.node.div?.classList.toggle('hvut-none');
        _ml.upgrade.init();
      },
    };

    // PL-Crystal Calculator
    _ml.plc = {
      node: {},
      preset: {
        '250': { count: 1, pa_lv: 5, pa_up: 4, er_lv: 14, er_up: 0 },
        '500': { count: 1, pa_lv: 9, pa_up: 3, er_lv: 21, er_up: 4 },
        '750': { count: 1, pa_lv: 12, pa_up: 3, er_lv: 27, er_up: 1 },
        '1000': { count: 1, pa_lv: 15, pa_up: 1, er_lv: 32, er_up: 0 },
        '1250': { count: 1, pa_lv: 17, pa_up: 2, er_lv: 36, er_up: 3 },
        '1500': { count: 1, pa_lv: 19, pa_up: 3, er_lv: 40, er_up: 2 },
        '1750': { count: 1, pa_lv: 21, pa_up: 2, er_lv: 43, er_up: 5 },
        '2250': { count: 1, pa_lv: 25, pa_up: 0, er_lv: 50, er_up: 0 },
      },
      data: {
        pa_crystal: [0],
        pa_pl: [0],
        er_crystal: [0],
        er_pl: [0],
      },
      list: [],

      init: function () {
        if (_ml.plc.inited) {
          return;
        }
        _ml.plc.inited = true;

        Object.assign(_ml.plc.data, $util.buildMonsterUpgradeTables(26, 51));

        const node = _ml.plc.node;
        node.div = $element('div', $id('mainpane'), ['.hvut-ml-plc'], (e) => { _ml.plc.click(e); });
        node.left = $element('div', node.div, ['.hvut-ml-plc-left'], { input: (e) => { _ml.plc.input(e); } });

        const total = $element('div', node.left);
        $element('div', total).append(
          $element('span', null, $t('ml.plc.monsters')), $element('br'), $element('br'),
          node.count = $input('number', null, { min: 0, max: 200, readOnly: true })
        );
        $element('div', total).append(
          $element('span', null, $t('ml.plc.pa')), $element('br'),
          $element('span', null, [$t('ml.plc.crystal'), '.hvut-ml-plc-btn']),
          node.pa_total = $element('span', null, ['.hvut-ml-plc-crystal']), $element('br'),
          $element('span', null, [$t('ml.plc.diff'), '.hvut-ml-plc-btn']),
          node.pa_total_diff = $element('span', null, ['.hvut-ml-plc-crystal'])
        );
        $element('div', total).append(
          $element('span', null, $t('ml.plc.er')), $element('br'),
          $element('span', null, [$t('ml.plc.crystal'), '.hvut-ml-plc-btn']),
          node.er_total = $element('span', null, ['.hvut-ml-plc-crystal']), $element('br'),
          $element('span', null, [$t('ml.plc.diff'), '.hvut-ml-plc-btn']),
          node.er_total_diff = $element('span', null, ['.hvut-ml-plc-crystal'])
        );

        node.right = $element('div', node.div, ['.hvut-ml-plc-right']);

        const buttons = $element('div', node.right, ['.hvut-ml-plc-buttons']);
        $input(['button', $t('common.save')], buttons, null, () => { _ml.plc.save(); });
        $input(['button', $t('common.revert')], buttons, null, () => { _ml.plc.load(); });
        $input(['button', $t('common.close')], buttons, null, () => { _ml.plc.toggle(); });
        $input(['button', $t('ml.plc.addMonster')], buttons, { dataset: { action: 'add' } });
        Object.keys(_ml.plc.preset).forEach((pl) => { $input(['button', pl], buttons, { dataset: { action: 'add', value: pl } }); });

        $element('table', node.right, ['.hvut-ml-plc-table',
          `/<tbody>
          <tr><td>Power<br> Level</td><td>Effects</td></tr>
          <tr><td>25</td><td>Unlocks naming and becomes active in battles once named</td></tr>
          <tr><td>200</td><td>Unlocks second Skill Attack</td></tr>
          <tr><td>250</td><td>Can no longer be deleted<br>Morale drain reduced by 2x</td></tr>
          <tr><td>251</td><td>Requires Monster Edibles instead of Monster Chow as Food</td></tr>
          <tr><td>400</td><td>Unlocks Spirit Attack</td></tr>
          <tr><td>499</td><td>Gifts may now include High-Grade materials</td></tr>
          <tr><td>750</td><td>Morale drain reduced by 3x<br>Low-Grade materials can no longer be gifts</td></tr>
          <tr><td>751</td><td>Requires Monster Cuisine instead of Monster Edibles as Food</td></tr>
          <tr><td>1000</td><td>Will never be deactivated</td></tr>
          <tr><td>1005</td><td>All Chaos Upgrades are available</td></tr>
          <tr><td>1250</td><td>Morale drain reduced by 4x</td></tr>
          <tr><td>1499</td><td>Mid-Grade materials can no longer be gifts (100% are High-Grade)</td></tr>
          <tr><td>1750</td><td>Morale drain reduced by 5x</td></tr>
          <tr><td>2250</td><td>Power Level cap reached<br>Morale drain reduced by 6x</td></tr>
          </tbody>`,
        ]);

        _ml.plc.load();
      },
      click: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, index, type, value } = target.dataset;
        if (action === 'add') {
          _ml.plc.add(_ml.plc.preset[value]);
        } else if (action === 'remove') {
          _ml.plc.remove(index);
        } else if (action === 'change') {
          _ml.plc.change(index, type, value);
        }
      },
      input: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, index, type } = target.dataset;
        if (action === 'change') {
          _ml.plc.change(index, type);
        }
      },
      save: function () {
        $config.set('ml_plc', _ml.plc.list.filter((m) => m).map((m) => m.json));
        _ml.plc.load();
      },
      load: function () {
        _ml.plc.list.forEach((m) => { m?.node.div.remove(); });
        _ml.plc.list.length = 0;
        $config.get('ml_plc', [_ml.plc.preset['250']]).forEach((j) => { _ml.plc.add(j); });
      },
      toggle: function () {
        _ml.plc.node.div?.classList.toggle('hvut-none');
        _ml.plc.init();
      },
      add: function (j) {
        const m = { json: { count: 1, pa_lv: 0, pa_up: 0, er_lv: 0, er_up: 0 }, node: {} };
        const index = _ml.plc.list.length;
        if (j) {
          Object.assign(m.json, j);
        }
        m.node.div = $element('div', _ml.plc.node.left);
        let sub;
        let span;

        sub = $element('div', m.node.div);
        $input(['button', 'x'], sub, { className: 'hvut-ml-plc-del', dataset: { action: 'remove', index } });
        m.node.index = $element('span', sub, `#${index + 1}`);
        $element('br', sub);
        m.node.pl = $element('span', sub);
        $element('br', sub);
        m.node.count = $input('number', sub, { value: m.json.count, min: 0, max: 200, dataset: { action: 'change', index, type: 'count' } });

        sub = $element('div', m.node.div);
        $element('span', sub, 'Primary Attributes');
        $element('br', sub);

        span = $element('span', sub, ['.hvut-ml-plc-btn']);
        m.node.pa = [];
        for (let i = 0; i < 6; i++) {
          m.node.pa.push($element('span', span));
        }
        m.node.pa_avg = $element('span', sub, ['.hvut-ml-plc-crystal']);
        $element('br', sub);

        span = $element('span', sub, ['.hvut-ml-plc-btn']);
        $input(['button', '-6'], span, { dataset: { action: 'change', index, type: 'pa', value: '-' } });
        $input(['button', '-1'], span, { dataset: { action: 'change', index, type: 'pa', value: '-1' } });
        $input(['button', '+1'], span, { dataset: { action: 'change', index, type: 'pa', value: '+1' } });
        $input(['button', '+6'], span, { dataset: { action: 'change', index, type: 'pa', value: '+' } });
        m.node.pa_diff = $element('span', sub, ['.hvut-ml-plc-crystal']);

        sub = $element('div', m.node.div);
        $element('span', sub, 'Elemental Mitigations');
        $element('br', sub);

        span = $element('span', sub, ['.hvut-ml-plc-btn']);
        m.node.er = [];
        for (let i = 0; i < 6; i++) {
          m.node.er.push($element('span', span));
        }
        m.node.er_avg = $element('span', sub, ['.hvut-ml-plc-crystal']);
        $element('br', sub);

        span = $element('span', sub, ['.hvut-ml-plc-btn']);
        $input(['button', '-6'], span, { dataset: { action: 'change', index, type: 'er', value: '-' } });
        $input(['button', '-1'], span, { dataset: { action: 'change', index, type: 'er', value: '-1' } });
        $input(['button', '+1'], span, { dataset: { action: 'change', index, type: 'er', value: '+1' } });
        $input(['button', '+6'], span, { dataset: { action: 'change', index, type: 'er', value: '+' } });
        m.node.er_diff = $element('span', sub, ['.hvut-ml-plc-crystal']);

        _ml.plc.list.push(m);
        _ml.plc.change(index);
      },
      remove: function (index) {
        const m = _ml.plc.list[index];
        m.node.div.remove();
        _ml.plc.list[index] = null;
        _ml.plc.calc();
      },
      change: function (index, type, value) {
        const m = _ml.plc.list[index];
        if (!type) {
        } else if (type === 'count') {
          m.json[type] = (value === undefined ? parseInt(m.node[type].value) : parseInt(value)) || 0;
        } else {
          let lv = m.json[`${type}_lv`];
          let up = m.json[`${type}_up`];
          const max = (type === 'pa') ? 25 : (type === 'er') ? 50 : 0;
          if (value === '+') {
            lv++;
            up = 0;
          } else if (value === '-') {
            if (up === 0) {
              lv--;
            }
            up = 0;
          } else {
            up += Number(value);
            if (up >= 6) {
              lv++;
              up -= 6;
            } else if (up < 0) {
              lv--;
              up += 6;
            }
          }
          if (lv < 0) {
            lv = 0;
            up = 0;
          } else if (lv >= max) {
            lv = max;
            up = 0;
          }
          m.json[`${type}_lv`] = lv;
          m.json[`${type}_up`] = up;
        }

        if (m.node.count.validity.valid) {
          const data = _ml.plc.data;
          const { pa_lv, pa_up, er_lv, er_up } = m.json;
          m.count = m.json.count;
          m.pl = data.pa_pl[pa_lv] * (6 - pa_up) + data.pa_pl[pa_lv + 1] * (pa_up) + data.er_pl[er_lv] * (6 - er_up) + data.er_pl[er_lv + 1] * (er_up);
          m.pa_avg = (data.pa_crystal[pa_lv] * (6 - pa_up) + data.pa_crystal[pa_lv + 1] * (pa_up)) / 6;
          m.er_avg = (data.er_crystal[er_lv] * (6 - er_up) + data.er_crystal[er_lv + 1] * (er_up)) / 6;
          m.diff = m.pa_avg - m.er_avg;

          m.node.pl.textContent = 'PL ' + m.pl;
          m.node.pa.forEach((span, i) => {
            if (i + pa_up >= 6) {
              span.textContent = pa_lv + 1;
              span.classList.add('hvut-ml-plc-up');
            } else {
              span.textContent = pa_lv;
              span.classList.remove('hvut-ml-plc-up');
            }
          });
          m.node.er.forEach((span, i) => {
            if (i + er_up >= 6) {
              span.textContent = er_lv + 1;
              span.classList.add('hvut-ml-plc-up');
            } else {
              span.textContent = er_lv;
              span.classList.remove('hvut-ml-plc-up');
            }
          });
          m.node.pa_avg.textContent = Math.round(m.pa_avg).toLocaleString();
          m.node.pa_diff.textContent = (m.diff > 0) ? '(+' + Math.round(m.diff).toLocaleString() + ')' : '';
          m.node.er_avg.textContent = Math.round(m.er_avg).toLocaleString();
          m.node.er_diff.textContent = (m.diff < 0) ? '(+' + Math.round(-m.diff).toLocaleString() + ')' : '';

          m.valid = true;
        } else {
          m.valid = false;
        }

        _ml.plc.calc();
      },
      calc: function () {
        let count = 0;
        let pa = 0;
        let er = 0;
        _ml.plc.list.forEach((m) => {
          if (!m?.valid) {
            return;
          }
          count += m.count;
          pa += m.pa_avg * m.count;
          er += m.er_avg * m.count;
        });
        const diff = pa - er;
        _ml.plc.node.count.value = count;
        _ml.plc.node.pa_total.textContent = Math.round(pa).toLocaleString();
        _ml.plc.node.pa_total_diff.textContent = (diff > 0) ? `(+${Math.round(diff).toLocaleString()})` : '';
        _ml.plc.node.er_total.textContent = Math.round(er).toLocaleString();
        _ml.plc.node.er_total_diff.textContent = (diff < 0) ? `(+${Math.round(-diff).toLocaleString()})` : '';
      },
    };
  }
});
// [END 11] Bazaar - Monster Lab */


//* [12] Bazaar - MoogleMail
$router.register('moogleMail', () => _query.s === 'Bazaar' && _query.ss === 'mm' && $config.settings.moogleMail, () => {
  const _mm = {};
  _mm.attach_text = function (item) {
    if (!item.data.count) {
      return '';
    } else if (item.data.pane === 'equip') {
      return `[${item.info.eid}] ${item.info.name}` + (item.data.cod ? ` @ ${item.data.cod.toLocaleString()}c` : '');
    } else {
      return `${item.data.count.toLocaleString()} x ${item.info.name}` + (item.data.cod ? ` @ ${item.data.price.toLocaleString()}c = ${item.data.cod.toLocaleString()}c` : '');
    }
  };

  // MM WRITE
  if (_query.filter === 'new' && _query.hvut !== 'disabled') {
    if ($id('mmail_attachremove')) {
      alert($t('mm.removeAttached'));
      location.href = location.href + '&hvut=disabled';
      return;
    }

    _mm.write = {
      node: {},

      init: function () {
        _mm.mmtoken = $id('mailform').elements.mmtoken.value;

        _mm.write.node.field = $element('fieldset', $id('mmail_outer'), ['.hvut-mm-field']);
        _mm.write.node.left = $element('div', _mm.write.node.field, ['.hvut-mm-left']);

        const header = $element('div', _mm.write.node.left, ['.hvut-mm-form']);
        const row1 = $element('div', header, ['.hvut-mm-row']);
        $element('span', row1, [$t('mm.recipient'), '.hvut-mm-lbl']);
        _mm.write.node.to_name = $input('text', row1, { value: $id('mailform').elements.message_to_name.value || '', tabIndex: 1, className: 'hvut-mm-input-grow' });
        $input(['button', $t('mm.editList')], row1, { className: 'hvut-mm-btn' }, () => { _mm.userlist.popup(); });
        $input(['button', $t('mm.sendMail')], header, { tabIndex: 4, className: 'hvut-mm-btn-primary hvut-mm-send-main' }, () => { _mm.write.pack(); });

        const row2 = $element('div', header, ['.hvut-mm-row']);
        $element('span', row2, [$t('mm.subject'), '.hvut-mm-lbl']);
        _mm.write.node.subject = $input('text', row2, { value: $id('mailform').elements.message_subject.value || '', tabIndex: 2, className: 'hvut-mm-input-grow' });

        _mm.write.node.to_name.setAttribute('list', 'hvut-mm-userlist');
        _mm.write.node.to_name.focus();
        _mm.write.node.userlist = $element('datalist', _mm.write.node.left, ['#hvut-mm-userlist']);
        _mm.userlist.create();

        const row3 = $element('div', _mm.write.node.left, ['.hvut-mm-row hvut-mm-discount-row']);
        $element('span', row3, [$t('mm.discount'), '.hvut-mm-lbl']);
        _mm.write.node.cod_deduction = $input(['text', null, $t('mm.discountHint')], row3, { pattern: '(\\d+|\\d{1,3}(,\\d{3})*)(\\.\\d+)?[KMkm]?', style: 'width: 72px; text-align: right;' }, { input: (e) => { _mm.write.calc(e); } });
        if (_server.isekai) {
          _mm.write.node.cod_persistent = $input(['checkbox', null, $t('mm.usePersistentCredits')], row3, { checked: true });
        }

        _mm.write.node.body = $element('textarea', _mm.write.node.left, { value: $id('mailform').elements.message_body.value || '', tabIndex: 3, spellcheck: false, className: 'hvut-mm-body' });

        const bottomRow = $element('div', _mm.write.node.left, ['.hvut-mm-bottom-row']);
        _mm.write.node.log = $element('textarea', bottomRow, { readOnly: true, spellcheck: false, className: 'hvut-mm-log-area' });
        $mail.log = _mm.write.log;

        const attach_div = $element('div', bottomRow, ['.hvut-mm-attachtext']);
        $element('div', attach_div, [$t('mm.addByText'), '.hvut-mm-side-title']);
        $input(['button', $t('mm.formatExample')], attach_div, { className: 'hvut-mm-btn' }, () => { popup_text('100 x Health Potion @ 10\n(200) Mana Potion @ 90\nSpirit Potion @ 90 x 300\nLast Elixir @ 1.5k (100)', 300, 100); });
        $input(['button', $t('mm.calcAmount')], attach_div, { className: 'hvut-mm-btn' }, () => { _mm.item.text(); });
        $input(['button', $t('mm.addAttach')], attach_div, { className: 'hvut-mm-btn hvut-mm-btn-accent' }, () => { _mm.item.text(true); });
        $input(['button', $t('mm.resetMail')], attach_div, { className: 'hvut-mm-btn' }, () => { _mm.item.search('', true); });

        _mm.write.node.right = $element('div', _mm.write.node.field, ['.hvut-mm-right']);
        _mm.write.node.tabs = $element('div', _mm.write.node.right, ['.hvut-mm-tabs']);
        _mm.write.node.tabBtns = {};
        $input(['button', $t('mm.legacyUI')], _mm.write.node.tabs, { className: 'hvut-mm-btn-ghost' }, () => { location.href = location.href + '&hvut=disabled'; });
      },
      calc: function () {
        const queue = [].concat(_mm.credits.list, _mm.equip.list, _mm.item.list).filter((e) => e.node.check.checked && e.data.count);
        let atext = '';
        let cod_total = 0;
        queue.forEach((e) => {
          atext += `${e.data.atext}\n`;
          cod_total += e.data.cod;
        });
        if (cod_total) {
          if (queue.length > 1) {
            atext += `\nTotal: ${cod_total.toLocaleString()} Credits`;
          }
          const cod_deduction = parse_price(_mm.write.node.cod_deduction.value);
          if (cod_deduction) {
            const cod = cod_total - cod_deduction;
            atext += `\nDeduction: -${cod_deduction.toLocaleString()} Credits`;
            atext += `\nCoD: ${cod.toLocaleString()} Credits`;
            if (cod < 10) {
              atext += '\n=> CoD: 0 Credits';
            }
          }
        }
        _mm.write.log(atext, true);
      },
      pack: function (e) {
        if (_mm.write.pack.current) {
          popup($t('mm.processing'));
          return;
        }

        let selected;
        if (!e) {
          selected = [].concat(_mm.credits.list, _mm.equip.list, _mm.item.list).filter((e) => e.node.check.checked && e.data.count);
        } else if (Array.isArray(e)) {
          selected = e;
        } else if (e.data) {
          selected = [e];
          e.data.atext = _mm.attach_text(e);
        } else {
          return;
        }
        if (selected.some((e) => e.data.pane === 'equip' && e.info.protected)) {
          if (!confirm($t('mm.confirmProtected'))) {
            return;
          }
        }
        if (selected.some((e) => e.data.count > e.data.stock)) {
          alert($t('mm.insufficientItems'));
          return;
        }
        const to_name = _mm.write.node.to_name.value.trim();
        if (!to_name) {
          alert($t('mm.noRecipient'));
          return;
        }
        _mm.write.pack.current = true;
        _mm.write.node.field.disabled = true;
        _mm.userlist.add(to_name);
        const attach = selected.map((e) => e.data);
        const mail = {
          to_name,
          subject: _mm.write.node.subject.value,
          body: _mm.write.node.body.value,
          attach,
          cod_deduction: parse_price(_mm.write.node.cod_deduction.value),
          cod_persistent: _server.isekai && _mm.write.node.cod_persistent.checked,
        };
        $mail.request(mail);
      },
      log: function (text, clear) {
        if (clear) {
          _mm.write.node.log.value = '';
        }
        _mm.write.node.log.value += text + '\n';
        _mm.write.node.log.scrollTop = _mm.write.node.log.scrollHeight;
      },
      toggle: function (panel) {
        const prev = _mm.write.toggle.current;
        if (panel === prev) {
          return;
        }
        if (prev) {
          _mm[prev].node.div.classList.add('hvut-none');
          _mm.write.node.tabBtns[prev]?.classList.remove('hvut-mm-tab-active');
        }
        _mm.write.toggle.current = panel;
        _mm[panel].node.div.classList.remove('hvut-none');
        _mm.write.node.tabBtns[panel]?.classList.add('hvut-mm-tab-active');
      },
    };

    _mm.userlist = {
      list: $config.get('mm_userlist', []),

      create: function () {
        _mm.write.node.userlist.innerHTML = '';
        _mm.userlist.list.forEach((u) => { $element('option', _mm.write.node.userlist, { value: u }); });
      },
      add: function (user) {
        if (!user) {
          return;
        }
        _mm.userlist.list.unshift(user);
        _mm.userlist.save();
      },
      save: function () {
        _mm.userlist.list = _mm.userlist.list.filter((e, i, a) => e && a.indexOf(e) === i);
        $config.set('mm_userlist', _mm.userlist.list);
        if (_mm.write.node.userlist) {
          _mm.userlist.create();
        }
      },
      popup: function () {
        popup_text(_mm.userlist.list.join('\n'), 300, 300, [
          { text: $t('common.save'), click: (p) => {
            _mm.userlist.list = p.textarea.value.split('\n');
            _mm.userlist.save();
            p.close();
          } },
        ]);
      },
    };

    GM_addStyle(/*css*/`
      #mailform, #mmail_left, #mmail_right { display: none; }

      .hvut-mm-field { display: grid; grid-template-columns: 584px 596px; gap: 14px; margin: 0; padding: 8px 16px; border: 0; box-sizing: border-box; text-align: left; font-size: 10pt; }
      .hvut-mm-left, .hvut-mm-right { display: flex; flex-direction: column; height: 576px; padding: 10px; border: 1px solid var(--color-border-alpha); border-radius: 8px; background-color: var(--color-bg-default); box-shadow: 0 2px 8px rgba(92, 13, 17, 0.08); box-sizing: border-box; }
      .hvut-mm-left { gap: 8px; }
      .hvut-mm-right { gap: 8px; overflow: hidden; }

      .hvut-mm-form { display: grid; grid-template-columns: 1fr 76px; grid-template-rows: 28px 28px; gap: 8px; align-items: center; }
      .hvut-mm-row { display: flex; align-items: center; gap: 6px; min-height: 28px; }
      .hvut-mm-lbl { width: 64px; font-weight: bold; color: var(--color-font-default); text-align: right; flex-shrink: 0; }
      .hvut-mm-input-grow { flex: 1; min-width: 0; height: 26px; margin: 0 !important; padding: 2px 8px !important; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: #FAF9F4; font-weight: bold; box-sizing: border-box; }
      .hvut-mm-input-grow:focus, .hvut-mm-body:focus, .hvut-mm-attach-menu input[type='text']:focus { outline: none; border-color: var(--color-border-light); box-shadow: 0 0 0 2px rgba(155, 78, 3, 0.16); background-color: var(--color-bg-light); }
      .hvut-mm-send-main { grid-column: 2; grid-row: 1 / span 2; width: 76px; height: 64px; margin: 0 !important; }
      .hvut-mm-discount-row { padding: 4px 8px; border-radius: 6px; background-color: var(--color-bg-back); flex-wrap: wrap; }
      .hvut-mm-discount-row label { display: inline-flex; align-items: center; gap: 4px; font-size: 9pt; color: var(--color-font-default); }
      .hvut-mm-discount-row input[type='text'] { height: 24px; margin: 0 !important; padding: 2px 6px !important; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: #FAF9F4; box-sizing: border-box; }

      .hvut-mm-body { width: 100%; height: 204px; margin: 0 !important; padding: 8px 10px !important; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: #FAF9F4; resize: none; box-sizing: border-box; }
      .hvut-mm-bottom-row { display: flex; gap: 10px; flex: 1; min-height: 0; }
      .hvut-mm-log-area { flex: 1; height: 100%; margin: 0 !important; padding: 8px 10px !important; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: #F4F2E8; color: var(--color-font-default); resize: none; box-sizing: border-box; }
      .hvut-mm-attachtext { width: 104px; display: flex; flex-direction: column; gap: 6px; padding: 8px; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: var(--color-bg-back); box-sizing: border-box; }
      .hvut-mm-side-title { font-size: 9pt; font-weight: bold; color: var(--color-font-light); text-align: center; padding-bottom: 4px; border-bottom: 1px solid var(--color-border-alpha); }
      .hvut-mm-attachtext input { width: 100%; margin: 0 !important; }

      .hvut-mm-btn, .hvut-mm-attach-menu input[type='button'], .hvut-mm-send { height: 26px; margin: 0 !important; padding: 2px 8px !important; border: 1px solid var(--color-border-light); border-radius: 4px; background-color: var(--color-bg-h1); color: var(--color-font-default); font-weight: bold; cursor: pointer; box-sizing: border-box; transition: background-color 0.12s, border-color 0.12s; }
      .hvut-mm-btn:hover, .hvut-mm-attach-menu input[type='button']:hover, .hvut-mm-send:hover { background-color: var(--color-bg-light); border-color: var(--color-border-default); }
      .hvut-mm-btn-primary { border: 1px solid var(--color-border-default) !important; border-radius: 6px !important; background: var(--color-bg-invert) !important; color: var(--color-font-invert) !important; font-size: 10pt; font-weight: bold; cursor: pointer; transition: filter 0.12s; }
      .hvut-mm-btn-primary:hover { filter: brightness(1.18); }
      .hvut-mm-btn-accent { background-color: #E8CFA8 !important; border-color: var(--color-border-default) !important; }
      .hvut-mm-btn-ghost { height: 26px; margin: 0 !important; padding: 2px 8px !important; border: 1px solid transparent; border-radius: 4px; background-color: transparent; color: var(--color-font-light); font-weight: bold; cursor: pointer; }
      .hvut-mm-btn-ghost:hover { background-color: var(--color-bg-alpha); border-color: var(--color-border-alpha); color: var(--color-font-default); }

      .hvut-mm-tabs { display: flex; align-items: center; gap: 6px; padding-bottom: 8px; border-bottom: 2px solid var(--color-border-alpha); font-weight: bold; }
      .hvut-mm-tabs input { height: 28px; margin: 0 !important; padding: 2px 12px !important; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: var(--color-bg-back); color: var(--color-font-default); cursor: pointer; transition: background-color 0.12s, color 0.12s; }
      .hvut-mm-tabs input:hover { background-color: var(--color-bg-h1); }
      .hvut-mm-tabs input.hvut-mm-tab-active { background: var(--color-bg-invert) !important; border-color: var(--color-border-default) !important; color: var(--color-font-invert) !important; }
      .hvut-mm-tabs input:first-child { order: 1; margin-left: auto !important; }
      .hvut-mm-right > div:not(.hvut-mm-tabs) { display: flex; flex-direction: column; flex: 1; min-height: 0; }

      .hvut-mm-attach-menu { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-bottom: 8px; padding: 6px 8px; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: var(--color-bg-back); line-height: 24px; }
      .hvut-mm-attach-menu br { display: block; flex-basis: 100%; width: 100%; height: 0; content: ''; }
      .hvut-mm-attach-menu input[type='text'] { height: 26px; margin: 0 !important; padding: 2px 8px !important; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: #FAF9F4; box-sizing: border-box; }
      .hvut-mm-disabled { padding: 12px; font-weight: bold; }

      .hvut-mm-attach { flex: 1; min-height: 0; overflow-y: auto; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: #FAF9F4; padding: 4px; }
      .hvut-mm-attach .itemlist { width: 100%; border-collapse: collapse; }
      .hvut-mm-attach .itemlist tr { border-bottom: 1px solid rgba(92, 13, 17, 0.08); }
      .hvut-mm-attach .itemlist tr:hover { background-color: var(--color-bg-h1); }
      .hvut-mm-attach .itemlist td { padding: 4px; }
      .hvut-mm-attach .itemlist td:nth-child(1) { width: 176px !important; }
      .hvut-mm-attach .itemlist td:nth-child(2) { width: 68px; padding-right: 6px; text-align: right; }
      .hvut-mm-attach .itemlist td:nth-child(3) { width: auto; white-space: nowrap; }
      .hvut-mm-attach .itemlist-credits td:nth-child(1) { width: 100px !important; font-weight: bold; }
      .hvut-mm-attach .itemlist-credits td:nth-child(2) { width: 140px; }
      .hvut-mm-attach input[type='text'] { height: 24px; margin: 0 2px !important; padding: 2px 4px !important; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: var(--color-bg-light); box-sizing: border-box; }
      .hvut-mm-attach input:invalid, .hvut-mm-invalid { color: var(--color-font-warn) !important; border-color: var(--color-font-warn) !important; }
      .hvut-mm-count { width: 52px; text-align: right; }
      .hvut-mm-price { width: 52px; text-align: right; }
      .hvut-mm-cod { width: 72px; text-align: right; background-color: #F4F2E8 !important; }
      .hvut-mm-send { width: 44px; height: 24px !important; padding: 0 4px !important; }
      .hvut-mm-sub { position: absolute; right: 4px; z-index: 1; display: inline-flex; align-items: center; gap: 2px; }
      .hvut-mm-eid { visibility: hidden; position: absolute; right: 132px; padding: 0 6px !important; border: 1px solid var(--color-border-default); border-radius: 4px; line-height: 20px; background-color: var(--color-bg-light); font-size: 9pt; }
      .eqp:hover .hvut-mm-eid { visibility: visible; }
    `);

    _mm.write.init();

    // MM item
    _mm.item = {
      node: {},
      list: [],
      byId: new Map(),

      init: function () {
        _mm.item.node.div = $element('div', null, ['.hvut-none']);
        _mm.item.node.menu = $element('div', _mm.item.node.div, ['.hvut-mm-attach-menu']);
        $input(['button', $t('mm.allItems')], _mm.item.node.menu, null, () => { _mm.item.search(''); });
        $price.init();
        Object.keys($price.groups).forEach((g) => {
          const label = $tMap('price.groups', g);
          $input(['button', label], _mm.item.node.menu, null, () => { _mm.item.search($price.groups[g]); });
        });
        $element('br', _mm.item.node.menu);
        _mm.item.node.search = $input('text', _mm.item.node.menu, { placeholder: 'heal dra, man pot, elix', style: 'width: 170px;' }, { input: (e) => { _mm.item.search(e.target.value); }, keyup: (e) => { if (e.key === 'Escape') { _mm.item.search('', true); } } });
        $input(['button', $t('mm.clearText')], _mm.item.node.menu, null, () => { _mm.item.search('', true); });
        $input('checkbox', _mm.item.node.menu, { style: 'margin-left: 20px;' }, (e) => { _mm.item.all(e.target.checked); });
        $input('text', _mm.item.node.menu, { placeholder: $t('mm.count'), style: 'width: 50px; text-align: right;' }, { input: (e) => { _mm.item.count(e.target.value); } });
        $input(['button', $t('mm.addAll')], _mm.item.node.menu, null, () => { _mm.item.count(Infinity); });
        $input(['button', $t('mm.zeroCount')], _mm.item.node.menu, null, () => { _mm.item.count(0); });

        _mm.item.node.attach = $element('div', _mm.item.node.div, ['#item', '.hvut-mm-attach'], { input: (e) => { _mm.item.change(e); }, click: (e) => { _mm.item.click(e); } });
        _mm.item.node.list = $qs('.itemlist') || $element('table');
        _mm.item.node.attach.appendChild(_mm.item.node.list);

        _mm.item.list = Array.from(_mm.item.node.list.rows).map((tr) => {
          const div = tr.cells[0].firstElementChild;
          const name = div.textContent;
          const type = $item.get_type(div.getAttribute('onmouseover'));
          const { iid } = $item.get_data(div.getAttribute('onclick'));
          const lowercase = name.toLowerCase();
          const stock = parseInt(tr.cells[1].textContent);
          return { info: { name, lowercase, iid, type }, data: { pane: 'item', id: iid, name, stock, count: 0, price: 0, cod: 0 }, node: { tr } };
        });
        _mm.item.byId.clear();
        _mm.item.list.forEach((it) => {
          _mm.item.byId.set(String(it.info.iid), it);
          it.visible = true;
          it.node.tr.classList.add(`hvut-item-${it.info.type}`);
          it.node.td = $element('td', it.node.tr);
          it.node.check = $input('checkbox', it.node.td, { dataset: { action: 'calc', iid: it.info.iid } });
          it.node.count = $input('text', it.node.td, { dataset: { action: 'calc', iid: it.info.iid }, className: 'hvut-mm-count', placeholder: $t('mm.count'), pattern: '\\d+|\\d{1,3}(,\\d{3})*', max: it.data.stock });
          it.node.price = $input('text', it.node.td, { dataset: { action: 'calc', iid: it.info.iid }, className: 'hvut-mm-price', placeholder: $t('mm.unitPrice'), pattern: '(\\d+|\\d{1,3}(,\\d{3})*)(\\.\\d+)?[KMkm]?' });
          it.node.cod = $input('text', it.node.td, { className: 'hvut-mm-cod', placeholder: $t('mm.totalAmount'), readOnly: true });
          it.node.send = $input(['button', $t('mm.send')], it.node.td, { dataset: { action: 'send', iid: it.info.iid }, className: 'hvut-mm-send' });
        });

        if ($id('mmail_attachitem')) {
          $id('item').id += '_';
          _mm.write.node.tabBtns.item = $input(['button', $t('mm.addItem')], _mm.write.node.tabs, null, () => { _mm.write.toggle('item'); });
          _mm.write.node.right.appendChild(_mm.item.node.div);
        }
      },
      change: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, iid } = target.dataset;
        const it = iid && _mm.item.byId.get(String(iid));
        if (action === 'calc' && it) {
          it.data.count = parse_count(it.node.count.value);
          it.node.count.classList.toggle('hvut-mm-invalid', it.data.count > it.data.stock);
          it.data.price = parse_price(it.node.price.value, true);
          it.data.cod = Math.ceil(it.data.count * it.data.price);
          it.node.cod.value = it.data.cod ? it.data.cod.toLocaleString() : '';
          it.data.atext = _mm.attach_text(it);
          _mm.write.calc();
        }
      },
      click: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, iid } = target.dataset;
        const it = iid && _mm.item.byId.get(String(iid));
        if (action === 'send' && it) {
          _mm.write.pack(it);
        }
      },
      set: function (it, count, price) {
        count = parseInt(count);
        if (!isNaN(count)) {
          it.data.count = Math.min(it.data.stock, Math.max(0, count));
          it.node.count.value = it.data.count || '';
          if (it.data.count > it.data.stock) {
            it.node.count.classList.add('hvut-mm-invalid');
          } else {
            it.node.count.classList.remove('hvut-mm-invalid');
          }
        }
        price = parseFloat(price);
        if (!isNaN(price)) {
          it.data.price = Math.max(0, price);
          it.node.price.value = it.data.price || '';
        }
        it.data.cod = Math.ceil(it.data.count * it.data.price);
        it.node.cod.value = it.data.cod ? it.data.cod.toLocaleString() : '';
        it.data.atext = _mm.attach_text(it);
      },
      count: function (num) {
        if (num !== Infinity) {
          num = parseInt(num);
          if (!Number.isInteger(num)) {
            return;
          }
        }
        _mm.item.list.forEach((it) => {
          if (it.node.check.checked) {
            _mm.item.set(it, (num === Infinity) ? it.data.stock : num);
          }
        });
        _mm.write.calc();
      },
      all: function (checked) {
        _mm.item.list.forEach((it) => {
          if (it.visible) {
            it.node.check.checked = checked;
            it.data.atext = _mm.attach_text(it);
          }
        });
        _mm.write.calc();
      },
      search: function (value, set) {
        if (typeof value === 'string') {
          if (set) {
            _mm.item.node.search.value = value;
          } else {
            value = value.trim().toLowerCase().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',');
            if (value === _mm.item.search.value) {
              return;
            }
          }
          _mm.item.search.value = value;
        } else {
          _mm.item.search.value = null;
        }

        let results;
        if (!value) {
          results = _mm.item.list;
        } else if (typeof value === 'string') {
          value = value.split(',').map((v) => v.split(' '));
          results = _mm.item.list.filter((e) => {
            const lowercase = e.info.lowercase;
            return e.node.check.checked || value.some((v) => v.every((s) => s && lowercase.includes(s)));
          });
        } else { // array
          results = _mm.item.list.filter((e) => {
            if (value.includes(e.info.name)) {
              return true;
            } else if (e.node.check.checked) {
              return true;
            } else {
              return false;
            }
          });
        }
        _mm.item.list.forEach((e) => { e.visible = false; });
        results.forEach((e) => { e.visible = true; });
        _mm.item.list.forEach((e) => {
          if (e.visible) {
            e.node.tr.classList.remove('hvut-none');
          } else {
            e.node.tr.classList.add('hvut-none');
          }
        });
      },
      text: function (attach) {
        const text = _mm.write.node.body.value.split('\n');
        const textdata = {};
        text.forEach((t) => {
          if (t.includes('> Removed attachment:')) {
            return;
          }

          let exec;
          let name;
          let count;
          let price;
          if ((exec = /([A-Za-z][-A-Za-z0-9' ]*)(?:\s*@\s*([0-9,.]+[ckm]?))?(?:\s+[x*\uff0a]?\s*[[(]?([0-9,]+)[\])]?)/i.exec(t))) {
            name = exec[1];
            count = exec[3];
            price = exec[2];
          } else if ((exec = /(?:[[(]?([0-9,]+)[\])]?\s*[x*\uff0a]?\s*)([A-Za-z][-A-Za-z0-9' ]*)(?:\s*@\s*([0-9,.]+[ckm]?))?/i.exec(t))) {
            name = exec[2];
            count = exec[1];
            price = exec[3];
          } else {
            return;
          }
          name = name.trim();
          count = parse_count(count);
          price = parse_price(price, true);
          const lowercase = name.toLowerCase();
          textdata[lowercase] = { name, count, price };
        });

        if (attach) {
          _mm.item.list.forEach((it) => {
            const lowercase = it.info.lowercase;
            const textitem = textdata[lowercase];
            if (textitem) {
              _mm.item.set(it, textitem.count, textitem.price);
              it.visible = true;
              it.node.check.checked = true;
              it.node.tr.classList.remove('hvut-none');
            } else if (it.visible && !it.node.check.checked) {
              it.visible = false;
              it.node.tr.classList.add('hvut-none');
            }
          });
          _mm.write.calc();
        } else {
          let cod = 0;
          let atext = '';
          Object.values(textdata).forEach((textitem) => {
            textitem.cod = Math.ceil(textitem.count * textitem.price);
            cod += textitem.cod;
            atext += `${textitem.count.toLocaleString()} x ${textitem.name}`;
            if (textitem.cod) {
              atext += ` @ ${textitem.price.toLocaleString()}c = ${textitem.cod.toLocaleString()}c`;
            }
            atext += '\n';
          });
          if (cod) {
            atext += `\nTotal: ${cod.toLocaleString()} Credits`;
          }
          _mm.write.log(atext, true);
        }
      },
    };

    _mm.item.init();

    // MM equip
    _mm.equip = {
      node: {},
      list: [],
      byId: new Map(),

      init: function () {
        _mm.equip.node.div = $element('div', null, ['.hvut-none']);
        _mm.equip.node.menu = $element('div', _mm.equip.node.div, ['.hvut-mm-attach-menu']);
        _mm.equip.node.search = $input('text', _mm.equip.node.menu, { placeholder: $t('mm.equipSearchPlaceholder'), style: 'width: 310px;' }, { input: (e) => { _mm.equip.search(e.target.value); }, keyup: (e) => { if (e.key === 'Escape') { _mm.equip.search('', true); } } });
        $input(['button', $t('common.clear')], _mm.equip.node.menu, null, () => { _mm.equip.search('', true); });
        $input('checkbox', _mm.equip.node.menu, { style: 'margin-left: 20px;' }, (e) => { _mm.equip.all(e.target.checked); });

        _mm.equip.node.attach = $element('div', _mm.equip.node.div, ['#mm_equip', '.hvut-mm-attach'], { input: (e) => { _mm.equip.change(e); }, click: (e) => { _mm.equip.click(e); } });
        _mm.equip.node.list = $qs('.equiplist') || $element('div', null, ['.equiplist nosel']);
        _mm.equip.node.attach.appendChild(_mm.equip.node.list);

        _mm.equip.data = $config.get('equipdata', {});
        _mm.equip.list = $equip.list.div(_mm.equip.node.list);
        _mm.equip.byId.clear();
        _mm.equip.list.forEach((eq) => {
          _mm.equip.byId.set(String(eq.info.eid), eq);
          eq.visible = true;
          eq.info.lowercase = eq.info.name.toLowerCase();
          eq.data.pane = 'equip';
          eq.data.id = eq.info.eid;
          eq.data.name = eq.info.name;
          eq.data.count = 1;
          eq.node.elem.removeAttribute('onclick');
          eq.node.sub = $element('div', [eq.node.elem, 'beforebegin'], ['.hvut-mm-sub']);
          eq.node.eid = $element('span', eq.node.sub, [eq.info.eid, '.hvut-mm-eid']);
          eq.node.check = $input('checkbox', eq.node.sub, { dataset: { action: 'calc', eid: eq.info.eid } });
          eq.node.price = $input('text', eq.node.sub, { dataset: { action: 'calc', eid: eq.info.eid }, className: 'hvut-mm-price', placeholder: $t('mm.price'), pattern: '(\\d+|\\d{1,3}(,\\d{3})*)(\\.\\d+)?[KMkm]?' });
          eq.node.send = $input(['button', $t('mm.send')], eq.node.sub, { dataset: { action: 'send', eid: eq.info.eid }, className: 'hvut-mm-send' });

          const json = _mm.equip.data[eq.info.eid];
          if (json?.price) {
            eq.node.price.value = json.price;
            eq.data.cod = parse_price(json.price);
          }
        });

        if ($id('mmail_attachequip')) {
          $id('mm_equip').id += '_';
          _mm.write.node.tabBtns.equip = $input(['button', $t('mm.addEquip')], _mm.write.node.tabs, null, () => { _mm.write.toggle('equip'); });
          _mm.write.node.right.appendChild(_mm.equip.node.div);
        }
      },
      change: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, eid } = target.dataset;
        const eq = eid && _mm.equip.byId.get(String(eid));
        if (action === 'calc' && eq) {
          eq.data.cod = parse_price(eq.node.price.value);
          eq.data.atext = _mm.attach_text(eq);
          _mm.write.calc();
        }
      },
      click: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, eid } = target.dataset;
        const eq = eid && _mm.equip.byId.get(String(eid));
        if (action === 'send' && eq) {
          _mm.write.pack(eq);
        }
      },
      all: function (checked) {
        _mm.equip.list.forEach((eq) => {
          if (eq.visible) {
            eq.node.check.checked = checked;
            eq.data.atext = _mm.attach_text(eq);
          }
        });
        _mm.write.calc();
      },
      search: function (value, set) {
        if (set) {
          _mm.equip.node.search.value = value;
        }
        value = value.trim().toLowerCase().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',');
        if (value === _mm.equip.search.value) {
          return;
        }
        _mm.equip.search.value = value;

        let results;
        if (!value) {
          results = _mm.equip.list;
        } else {
          value = value.split(',').map((v) => v.split(' '));
          results = _mm.equip.list.filter((e) => {
            const lowercase = e.info.lowercase;
            const eid = e.info.eid ? e.info.eid.toString() : '';
            return e.node.check.checked || value.some((v) => v.every((s) => s && (lowercase.includes(s) || eid.includes(s))));
          });
        }
        _mm.equip.list.forEach((e) => { e.visible = false; });
        results.forEach((e) => { e.visible = true; });
        $equip.list.sort(results, _mm.equip.node.list);
      },
    };

    _mm.equip.init();

    // MM credits
    _mm.credits = {
      node: {},
      list: [],

      init: function () {
        const credits = { info: { name: 'Credits' }, data: { pane: 'credits', id: 0, name: 'Credits', stock: 0, count: 0, price: 0, cod: 0 }, node: {} };
        const hath = { info: { name: 'Hath' }, data: { pane: 'hath', id: 0, name: 'Hath', stock: 0, count: 0, price: 0, cod: 0 }, node: {} };
        if ($id('mmail_attachcredits')) {
          credits.data.stock = parse_count(/Current Funds: ([0-9,]+) Credits/.exec($id('mmail_attachcredits').textContent)[1]);
        }
        if ($id('mmail_attachhath')) {
          hath.data.stock = parse_count(/Current Funds: ([0-9,]+) Hath/.exec($id('mmail_attachhath').textContent)[1]);
        }

        _mm.credits.node.div = $element('div', null, ['.hvut-none']);
        _mm.credits.node.attach = $element('div', _mm.credits.node.div, ['.hvut-mm-attach'], { input: (e) => { _mm.credits.change(e); } });
        _mm.credits.node.list = $element('table', _mm.credits.node.attach, ['.itemlist itemlist-credits', '/<tbody></tbody>']);

        credits.node.tr = $element('tr', _mm.credits.node.list.tBodies[0]);
        $element('td', credits.node.tr, credits.info.name);
        $element('td', credits.node.tr, credits.data.stock.toLocaleString());
        credits.node.td = $element('td', credits.node.tr);
        credits.node.check = $input('checkbox', credits.node.td, { dataset: { action: 'calc', name: 'Credits' } });
        credits.node.count = $input('text', credits.node.td, { dataset: { action: 'calc', name: 'Credits' }, className: 'hvut-mm-count', placeholder: $t('mm.count'), pattern: '(\\d+|\\d{1,3}(,\\d{3})*)(\\.\\d+)?[KMkm]?' });
        credits.node.price = $input('text', credits.node.td, { dataset: { action: 'calc', name: 'Credits' }, className: 'hvut-mm-price', placeholder: $t('mm.unitPrice'), pattern: '(\\d+|\\d{1,3}(,\\d{3})*)(\\.\\d+)?[KMkm]?', style: 'visibility: hidden;' });
        credits.node.cod = $input('text', credits.node.td, { className: 'hvut-mm-cod', placeholder: $t('mm.totalAmount'), readOnly: true, style: 'visibility: hidden;' });

        hath.node.tr = $element('tr', _mm.credits.node.list.tBodies[0]);
        $element('td', hath.node.tr, hath.info.name);
        $element('td', hath.node.tr, hath.data.stock.toLocaleString());
        hath.node.td = $element('td', hath.node.tr);
        hath.node.check = $input('checkbox', hath.node.td, { dataset: { action: 'calc', name: 'Hath' } });
        hath.node.count = $input('text', hath.node.td, { dataset: { action: 'calc', name: 'Hath' }, className: 'hvut-mm-count', placeholder: $t('mm.count'), pattern: '\\d+|\\d{1,3}(,\\d{3})*' });
        hath.node.price = $input('text', hath.node.td, { dataset: { action: 'calc', name: 'Hath' }, className: 'hvut-mm-price', placeholder: $t('mm.unitPrice'), pattern: '(\\d+|\\d{1,3}(,\\d{3})*)(\\.\\d+)?[KMkm]?' });
        hath.node.cod = $input('text', hath.node.td, { className: 'hvut-mm-cod', placeholder: $t('mm.totalAmount'), readOnly: true });

        if ($id('mmail_attachcredits')) {
          _mm.credits.list.push(credits, hath);
          _mm.write.node.tabBtns.credits = $input(['button', $t('mm.addCreditsHath')], _mm.write.node.tabs, null, () => { _mm.write.toggle('credits'); });
          _mm.write.node.right.appendChild(_mm.credits.node.div);
        }

        const multi_div = $element('div', _mm.credits.node.attach, ['!margin-top: 50px;']);
        $input(['button', $t('mm.multiMail')], multi_div, { style: 'width: 150px; margin: 10px;' }, () => { _mm.credits.multi(); });
        $element('br', multi_div);
        _mm.credits.node.multi = $element('textarea', multi_div, { placeholder: 'user; credits; subject; text (| = new line)\nex)\nsssss2; 10m\nsssss3; 500k; WTB; hi|I want to buy...\nTenboro; 500c\nMoogleMail; 1000h; Thanks', style: 'width: 500px; height: 300px;', spellcheck: false });
      },
      change: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, name } = target.dataset;
        const it = name && _mm.credits.list.find((it) => it.info.name === name);
        if (action === 'calc') {
          if (name === 'Credits') {
            it.data.count = parse_price(it.node.count.value);
          } else {
            it.data.count = parse_count(it.node.count.value);
          }
          if (it.data.count > it.data.stock) {
            it.node.count.classList.add('hvut-mm-invalid');
          } else {
            it.node.count.classList.remove('hvut-mm-invalid');
          }
          it.data.price = parse_price(it.node.price.value, true);
          it.data.cod = Math.ceil(it.data.count * it.data.price);
          it.node.cod.value = it.data.cod ? it.data.cod.toLocaleString() : '';
          it.data.atext = _mm.attach_text(it);
          _mm.write.calc();
        }
      },
      multi: function () {
        if (_mm.credits.multi.current) {
          popup($t('mm.processing'));
          return;
        }

        const queue = [];
        const errors = [];
        let credits_funds = parse_count(/Current Funds: ([0-9,]+) Credits/.exec($id('mmail_attachcredits')?.textContent)?.[1]);
        let hath_funds = parse_count(/Current Funds: ([0-9,]+) Hath/.exec($id('mmail_attachhath')?.textContent)?.[1]);
        _mm.credits.node.multi.value.split('\n').forEach((t) => {
          if (!t.trim()) {
            return;
          }
          let [to_name = '', ctext = '', subject = '', ...body] = t.split(';');
          to_name = to_name.trim();
          ctext = ctext.trim();
          subject = subject.trim();
          body = body.join(';').replace(/\|/g, '\n');
          if (!to_name) {
            errors.push($t('mm.noRecipientLine') + t);
            return;
          }

          const attach = [];
          let m;
          if (!ctext) {
          } else if ((m = /^([0-9,.]+[ckm]?)$/i.exec(ctext))) {
            const it = { pane: 'credits', name: 'Credits', id: 0, count: parse_price(m[1]) };
            attach.push(it);
            credits_funds -= it.count;
          } else if ((m = /^([0-9,]+)h$/i.exec(ctext))) {
            const it = { pane: 'hath', name: 'Hath', id: 0, count: parse_count(m[1]) };
            attach.push(it);
            hath_funds -= it.count;
          } else {
            errors.push($t('mm.invalidAttachLine') + t);
            return;
          }

          const mail = {
            to_name,
            subject: subject || _mm.write.node.subject.value,
            body: body || _mm.write.node.body.value,
            attach,
          };
          queue.push(mail);
        });
        if (errors.length) {
          alert(errors.join('\n'));
          return;
        }
        if (credits_funds < 0) {
          alert($t('mm.insufficientCredits'));
          return;
        }
        if (hath_funds < 0) {
          alert($t('mm.insufficientHath'));
          return;
        }
        if (!queue.length) {
          return;
        }

        _mm.credits.multi.current = true;
        _mm.write.node.field.disabled = true;
        queue.forEach((mail) => $mail.request(mail));
      },
    };

    _mm.credits.init();

    if (!['item', 'equip', 'credits'].some((panel) => { if (_mm[panel].node.div.parentNode) { _mm.write.toggle(panel); return true; } })) {
      $element('div', _mm.write.node.right, ['/' + $id('mmail_right').innerHTML, '.hvut-mm-disabled']);
      _mm.write.node.cod_deduction.disabled = true;
      if (_server.isekai) {
        _mm.write.node.cod_persistent.disabled = true;
        _mm.write.node.cod_persistent.checked = false;
      }
    }

    // MM LIST
  } else if ($id('mmail_list')) {
    _mm.db = {
      version: 1,
      season: 'mm',
      node: {},

      init: function () {
        if (_server.isekai) {
          _mm.db.season = _server.season;
          const exec = /(\d+) Season (\d+)/.exec(_server.season);
          if (exec) {
            const year = exec[1];
            const season = exec[2];
            const version = parseInt(year.slice(2)) * 100 + parseInt(season);
            _mm.db.version = version;
          } else {
            _mm.db.version = 1;
          }
        }
      },
      open: function (callback) {
        if (_mm.db.database) {
          callback?.();
          return;
        }
        const request = indexedDB.open($config.ns, _mm.db.version);
        request.onsuccess = function (e) {
          _mm.db.database = e.target.result;
          callback?.();
        };
        request.onupgradeneeded = function (e) {
          const db = e.target.result;
          const stores = [_mm.db.season];
          stores.forEach((store) => {
            if (!db.objectStoreNames.contains(store)) {
              db.createObjectStore(store, { keyPath: 'mid' });
            }
          });
        };
      },
      conn: function (mode = 'readonly', store = _mm.db.season) {
        const db = _mm.db.database;
        const tx = db.transaction(store, mode);
        const os = tx.objectStore(store);
        return { db, tx, os };
      },
      search: function (param) {
        const { season, filter, name, subject, text, attach, eid, cod, cod_min, cod_max } = param;
        const results = [];
        return new Promise((resolve) => {
          const conn = _mm.db.conn('readonly', season);
          conn.os.openCursor().onsuccess = function (e) {
            const cursor = e.target.result;
            if (cursor) {
              const db = cursor.value;
              const mail = _mm.mail.get(db.mid, season);
              mail.db = db;

              const exclude = filter && filter !== db.filter
                  || name && !db.user.toLowerCase().includes(name)
                  || subject && !db.subject.toLowerCase().includes(subject)
                  || text && !db.text.toLowerCase().includes(text)
                  || cod && cod !== db.cod || cod_min && (!db.cod || cod_min > db.cod) || cod_max && cod_max < db.cod
                  || attach && !(db.attach?.some((e) => { if (eid) { return e.t === 'e' && e.e === eid; } else { const n = e.n.toLowerCase(); return attach.every((a) => n.includes(a)); } }));
              if (!exclude) {
                results.push(mail);
              }
              cursor.continue();
            } else {
              resolve(results);
            }
          };
        });
      },
      export: function () {
        if (_mm.db.node.export) {
          _mm.db.node.export.disabled = true;
        }
        const json = [];
        const database = _mm.db.database.name;
        const stores = Array.from(_mm.db.database.objectStoreNames);
        let completed = stores.length;
        stores.forEach((store) => {
          const values = [];
          const conn = _mm.db.conn('readonly', store);
          conn.os.openCursor().onsuccess = function (e) {
            const cursor = e.target.result;
            if (cursor) {
              values.push(cursor.value);
              cursor.continue();
            } else {
              json.push({ database, store, values });
              completed--;
              if (completed === 0) {
                const date = new Date();
                const download = $config.ns.toUpperCase() + '_MoogleMail_' + (date.getFullYear() + ('0' + (date.getMonth() + 1)).slice(-2) + ('0' + date.getDate()).slice(-2)) + '.json';
                const url = window.URL.createObjectURL(new Blob([JSON.stringify(json)], { type: 'application/json' }));
                const link = $element('a', document.body, { download, href: url, style: 'display: none;' });
                link.click();
                link.remove();
                setTimeout(() => { window.URL.revokeObjectURL(url); }, 1000);
                if (_mm.db.node.export) {
                  _mm.db.node.export.value = $t('common.completed');
                }
                popup($t('mm.fileSaved', { file: download }));
              }
            }
          };
        });
      },
      import: function () {
        if (_mm.db.node.import) {
          _mm.db.node.import.disabled = true;
        }
        const input = $input('file', null, { accept: '.json' }, { change: () => {
          const file = input.files[0];
          if (!file) {
            return;
          }
          const reader = new FileReader();
          reader.onload = function (e) {
            db_import(e.target.result);
          };
          reader.onerror = function () {
            alert($t('mm.readFail'));
          };
          reader.readAsText(file);
        } });
        input.click();

        function db_import(text) {
          try {
            const dbname = _mm.db.database.name;
            const stores = Array.from(_mm.db.database.objectStoreNames);
            const json = JSON.parse(text);
            let completed = json.length;

            function complete() {
              completed--;
              if (completed === 0) {
                if (_mm.db.node.import) {
                  _mm.db.node.import.value = $t('common.completed');
                }
              }
            }

            json.forEach((obj) => {
              const { database, store, values } = obj;
              if (database !== dbname) {
                console.log('Invalid Database');
                complete();
                return;
              }
              if (!stores.includes(store)) {
                complete();
                console.log('Invalid objectStore');
                return;
              }
              const conn = _mm.db.conn('readwrite', store);
              conn.tx.oncomplete = function () {
                complete();
              };
              values.forEach((data) => {
                conn.os.put(data);
              });
            });
          } catch (e) {
            alert($t('mm.parseFail'));
            return;
          }
        }
      },
      clear: function () {
        if (confirm($t('mm.clearCacheConfirm'))) {
          const season = _mm.search.node.season?.value || _mm.db.season;
          const conn = _mm.db.conn('readwrite', season);
          conn.os.clear();
        }
      },
      toggle: function () {
        if (_mm.db.node.div) {
          _mm.db.node.div.classList.toggle('hvut-none');
          return;
        }
        _mm.db.node.div = $element('div', _mm.page.node.bottom);
        $input(['button', $t('common.close')], _mm.db.node.div, null, () => { _mm.db.toggle(); });
        $input(['button', $t('mm.resetDb')], _mm.db.node.div, null, () => { _mm.db.clear(); });
        _mm.db.node.export = $input(['button', $t('mm.exportJson')], _mm.db.node.div, null, () => { _mm.db.export(); });
        _mm.db.node.import = $input(['button', $t('mm.importJson')], _mm.db.node.div, null, () => { _mm.db.import(); });
      },
    };

    _mm.page = {
      node: { table: [] },
      filter: _query.filter || 'inbox',
      current: parseInt(_query.page) || 0,

      init: function () {
        _mm.page.node.table[_mm.page.current] = $element('table', $id('mmail_outerlist'), ['.hvut-mm-list']);

        _mm.page.node.bottom = $element('div', $id('mmail_outer'), ['.hvut-mm-bottom']);
        $input(['button', $t('mm.manageData')], _mm.page.node.bottom, null, () => { _mm.db.toggle(); });
        $input(['button', $t('mm.searchMail')], _mm.page.node.bottom, null, () => { _mm.search.toggle(); });

        _mm.page.node.go = $input('text', _mm.page.node.bottom, { value: _mm.page.current, style: 'width: 30px; margin-left: auto; text-align: center;' });
        $input(['button', $t('mm.go')], _mm.page.node.bottom, null, () => { _mm.page.go(_mm.page.node.go.value); });
        _mm.page.node.prev = $input(['button', $t('mm.prevPage')], _mm.page.node.bottom, { disabled: true }, () => { _mm.page.load('prev'); });
        _mm.page.node.next = $input(['button', $t('mm.nextPage')], _mm.page.node.bottom, { disabled: true }, () => { _mm.page.load('next'); });

        _mm.search.node.div = $element('div', $id('mmail_outer'), ['.hvut-mm-search hvut-none'], (e) => { _mm.page.click(e); });
        _mm.mail.node.view = $element('div', $id('mmail_outer'), ['.hvut-mm-view hvut-none'], (e) => { _mm.mail.click(e); });
        _mm.mail.node.log = $element('div', $id('mmail_outer'), ['.hvut-mm-log hvut-none']).appendChild($element('textarea', null, { readOnly: true, spellcheck: false, style: 'width: 300px; height: 300px;' }));
        $mail.log = _mm.mail.log;

        $id('mmail_outerlist').addEventListener('click', _mm.page.click);
      },
      conn: function () {
        _mm.page.create($id('mmail_list'), _mm.page.current);
        $id('mmail_list').remove();
        _mm.page.prev = _mm.page.current;
        _mm.page.next = _mm.page.current;
        _mm.page.pager($id('mmail_pager'), _mm.page.current);
      },
      click: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, mid, season } = target.dataset;
        if (action === 'read') {
          e.preventDefault();
          _mm.mail.read(mid, null, season);
        }
      },
      load: async function (p) {
        if (p === 'prev') {
          if (_mm.page.prev === null) {
            return;
          }
          p = _mm.page.prev;
        } else if (p === 'next') {
          if (_mm.page.next === null) {
            return;
          }
          p = _mm.page.next;
        }
        if (_mm.page.node.table[p]) {
          return;
        }
        _mm.page.node.table[p] = $element('table', [$id('mmail_outerlist'), _mm.page.node.table[p + 1]], ['.hvut-mm-list']);
        const table = _mm.page.node.table[p];
        $element('tr', table, [`/<td>${$t('mm.pageLoading', { page: p })}</td>`]);
        scrollIntoView(table);
        _mm.page.node.prev.disabled = true;
        _mm.page.node.next.disabled = true;

        const html = await $ajax.fetch(`?s=Bazaar&ss=mm&filter=${_mm.page.filter}&page=${p}`);
        const doc = $doc(html);
        const list = $id('mmail_list', doc);
        _mm.page.create(list, p);
        scrollIntoView(table);
        _mm.page.pager($id('mmail_pager', doc), p);
        return doc;
      },
      pager: function (pager, p) {
        const prev = parseInt(pager.children[0].firstElementChild.href?.match(/&page=(\d+)/)[1]) || null;
        const next = parseInt(pager.children[1].firstElementChild.href?.match(/&page=(\d+)/)[1]) || null;
        if (_mm.page.prev !== null && p <= _mm.page.prev) {
          _mm.page.prev = prev;
        }
        if (_mm.page.next !== null && p >= _mm.page.next) {
          _mm.page.next = next;
        }
        _mm.page.node.prev.disabled = _mm.page.prev === null;
        _mm.page.node.next.disabled = _mm.page.next === null;
      },
      create: function (list, p) {
        const table = _mm.page.node.table[p];
        const tbody = $element('tbody');
        const type = $tMap('mm.filterType', _mm.page.filter);
        $element('tr', tbody, [`/<td>${type}</td><td>${$t('mm.pageNum', { page: p })}</td><td>${$t('mm.attachment')}</td><td>${$t('mm.cod')}</td><td>${$t('mm.sentTime')}</td><td>${$t('mm.readTime')}</td>`]);

        const conn = _mm.db.conn();
        let count = list.rows.length - 1;
        Array.from(list.rows).slice(1).forEach((tr) => {
          if (tr.cells[0].id === 'mmail_nnm') {
            $element('tr', tbody, [`/<td colspan="6">${$t('mm.noNewMail')}</td>`]);
            return;
          }
          const mid = parseInt(/mid=(\d+)/.exec(tr.getAttribute('onclick'))[1]);
          const user = tr.cells[0].textContent;
          const returned = user === 'MoogleMail';
          const subject = tr.cells[1].textContent;
          let sent = tr.cells[2].textContent;
          sent = Date.parse(sent + ':00.000Z') / 1000;
          let read = tr.cells[3].textContent;
          read = (read === 'Never') ? null : Date.parse(read + ':00.000Z') / 1000;

          const mail = _mm.mail.get(mid);
          if (mail.page) {
            return;
          }
          mail.page = { filter: _mm.page.filter, user, returned, subject, sent, read };
          const page = mail.page;
          mail.node.page = $element('tr', tbody, ['/<td></td><td></td><td></td><td></td><td></td><td></td>']);
          $element('a', mail.node.page.cells[1], { dataset: { action: 'read', mid: mid }, href: `?s=Bazaar&ss=mm&filter=${page.filter}&mid=${mid}&page=${p}` });

          conn.os.get(mid).onsuccess = function (e) {
            mail.db = e.target.result || null;
            const db = mail.db;
            if (!db || db.filter !== page.filter || !page.returned && !db.user.startsWith(page.user) || db.sent !== page.sent || db.read !== page.read) {
              if (page.filter !== 'inbox') {
                _mm.mail.load(mid);
              }
            }
            _mm.page.modify(mail);
            if (!--count) {
              scrollIntoView(table);
            }
          };
        });
        table.innerHTML = '';
        table.appendChild(tbody);
      },
      modify: function (mail) {
        const page = mail.page;
        const db = mail.db;
        const tr = mail.node.page;
        tr.cells[0].textContent = (db || page).user;
        tr.cells[1].firstElementChild.textContent = (db || page).subject;
        tr.cells[2].innerHTML = '';
        tr.cells[3].innerHTML = '';

        $util.renderMailAttachments(tr.cells[2], db?.attach);
        if (db?.cod) {
          tr.cells[3].innerHTML = `<span>${db.cod.toLocaleString()}</span>`;
        }
        tr.cells[4].textContent = date_format(page.sent);
        tr.cells[5].textContent = page.read ? date_format(page.read) : '';

        tr.classList[page.read ? 'remove' : 'add']('hvut-mm-unread');
        tr.classList[(db || page).returned ? 'add' : 'remove']('hvut-mm-returned');
        tr.classList[(db || page).filter !== page.filter ? 'add' : 'remove']('hvut-mm-removed');
        tr.classList[db ? 'remove' : 'add']('hvut-mm-nodb');
      },
      go: function (p) {
        p = parseInt(p);
        if (isNaN(p) || p < 0) {
          return;
        }
        location.href = location.href.replace(/&page=\d+/, '') + `&page=${p}`;
      },
    };

    _mm.mail = {
      node: {},
      data: {},

      click: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, mid, value } = target.dataset;
        if (action === 'close') {
          _mm.mail.close();
        } else if (action === 'reply') {
          location.href = `?s=Bazaar&ss=mm&filter=new&reply=${mid}`;
        } else if (action === 'take') {
          if (value && !confirm($t('mm.takeConfirm', { cod: parseInt(value).toLocaleString() }))) {
            return;
          }
          _mm.mail.read(mid, `action=attach_remove&mmtoken=${_mm.mmtoken}`);
        } else if (action === 'return') {
          if (!confirm($t('mm.returnConfirm'))) {
            return;
          }
          _mm.mail.read(mid, `action=return_message&mmtoken=${_mm.mmtoken}`);
        } else if (action === 'recall') {
          if (!confirm($t('mm.recallConfirm'))) {
            return;
          }
          _mm.mail.read(mid, `action=return_message&mmtoken=${_mm.mmtoken}`);
        }
      },
      get: function (mid, season = _mm.db.season) {
        if (!_mm.mail.data[season]) {
          _mm.mail.data[season] = {};
        }
        if (!_mm.mail.data[season][mid]) {
          _mm.mail.data[season][mid] = { mid, node: {} };
        }
        return _mm.mail.data[season][mid];
      },
      read: async function (mid, post, season = _mm.db.season) {
        const mail = _mm.mail.get(mid, season);
        if (_mm.mail.current === mail && !post) {
          _mm.mail.close();
          return;
        }
        _mm.mail.close();
        _mm.mail.current = mail;
        _mm.mail.node.view.classList.remove('hvut-none');
        $element('p', _mm.mail.node.view, [$t('common.loading'), '.hvut-mm-loading']);

        mail.node.page?.classList.add('hvut-mm-current');
        mail.node.search?.classList.add('hvut-mm-current');

        if (season === _mm.db.season) {
          await _mm.mail.load(mid, post);
        }
        _mm.mail.view(mail);
      },
      load: async function (mid, post) {
        const mail = _mm.mail.get(mid);
        const html = await $ajax.fetch(`?s=Bazaar&ss=mm&mid=${mid}`, post);
        mail.view = _mm.mail.parse(html);
        _mm.mail.update(mail);
        return true;
      },
      parse: function (html) {
        const doc = $doc(html);
        const view = {};
        const form = $id('mailform', doc);
        if (form) {
          _mm.mmtoken = form.elements.mmtoken.value;
          view.to = form.elements[3].value;
          view.from = form.elements[4].value;
          view.subject = form.elements[5].value;
          view.text = form.elements[6].value;
          view.attach = [];
          view.return = $qs('#mmail_showbuttons > img[src*="returnmail.png"]', doc) ? true : false;
          view.recall = $qs('#mmail_showbuttons > img[src*="recallmail.png"]', doc) ? true : false;
          view.reply = $qs('#mmail_showbuttons > img[src*="reply.png"]', doc) ? true : false;
          view.take = $qs('#mmail_attachremove > img[src*="attach_takeall.png"]', doc) ? true : false;

          if (view.from === 'MoogleMail') {
            const retMatch = /This message was returned from (.+), kupo!|This mail was sent to (.+), but was returned, kupo!/.exec(view.text.split('\n').reverse().join('\n'));
            view.from = retMatch ? (retMatch[1] || retMatch[2]) : false;
            view.returned = true;
          }
          if (view.take) {
            view.filter = 'inbox';
            view.user = view.from;
          } else if (view.reply) {
            view.filter = 'read';
            view.user = view.from;
          } else if (view.returned) {
            view.filter = 'read';
            view.user = view.from;
          } else {
            view.filter = 'sent';
            view.user = view.to;
          }
          view.read = view.filter === 'read' || view.filter === 'sent' && !view.recall;

          if ($id('mmail_attachlist', doc)) {
            Object.assign($equip.dynjs_eqstore, $util.extractInlineJson(html, 'dynjs_eqstore', {}));
            Array.from($id('mmail_attachlist', doc).children).forEach((div) => {
              let exec;
              const onmouseover = div.firstElementChild.firstElementChild?.getAttribute('onmouseover');
              if (onmouseover && (exec = /equips\.set\((\d+)/.exec(onmouseover))) {
                const eid = parseInt(exec[1]);
                const key = $equip.dynjs_eqstore[eid].k;
                const name = $equip.dynjs_eqstore[eid].t;
                const type = 'e';
                view.attach.push({ t: type, n: name, e: eid, k: key });
              } else if ((exec = /^([0-9,]+)x? (.+)$/.exec(div.textContent))) {
                const count = parse_count(exec[1]);
                const name = exec[2];
                const type = (name === 'Hath') ? 'h' : (name === 'Credits') ? 'c' : 'i';
                view.attach.push({ t: type, n: name, c: count });
              } else {
                console.log(div.textContent.trim());
              }
            });
            if ($id('mmail_currentcod', doc)) {
              view.cod = parse_count(/Requested Payment on Delivery: ([0-9,]+) credits/.exec($id('mmail_currentcod', doc).textContent)[1]);
            }
          } else {
            const split = view.text.split('\n\n').reverse();
            const attach = split[0].split('\n').every((e) => {
              const exec = /^Removed attachment: (?:([0-9,]+)x? (.+)|(.+))$/.exec(e);
              if (!exec) {
                return false;
              }
              if (exec[3]) {
                const name = exec[3];
                const type = 'e';
                view.attach.unshift({ t: type, n: name });
              } else {
                const name = exec[2];
                const type = (name === 'Hath') ? 'h' : (name === 'Credits') ? 'c' : 'i';
                const count = parse_count(exec[1]);
                view.attach.unshift({ t: type, n: name, c: count });
              }
              return true;
            });
            if (attach) {
              view.cod = parse_count(/^CoD Paid: ([0-9,]+) Credits$/.exec(split[1])?.[1]);
            }

            // pre 0.85
            const exec = /^Attached item removed: (?:([0-9,]+)x? (.+)|(.+)) \(type=([chie]) id=(\d+), CoD was ([0-9]+)C\)$/.exec(split[0]);
            if (exec) {
              const type = exec[4];
              if (type === 'e') {
                const name = exec[3];
                const eid = exec[5];
                view.attach.push({ t: type, n: name, e: eid });
              } else {
                const name = exec[2];
                const count = parse_count(exec[1]);
                view.attach.push({ t: type, n: name, c: count });
              }
              view.cod = parse_count(exec[6]);
            }
          }
        } else {
          view.error = get_message(doc) || 'UNKNOWN ERROR';
        }

        return view;
      },
      update: function (mail) {
        const mid = mail.mid;
        const page = mail.page;
        const view = mail.view;

        if (view.error) {
        } else if (mail.db) {
          const db = mail.db;
          const sent = page?.sent || db.sent;
          let read = page?.read || db.read;
          if (read === null && view.read) {
            read = -1;
          }
          if (db.filter !== view.filter || db.user !== view.user || db.subject !== view.subject || db.text !== view.text || db.sent !== sent || db.read !== read) {
            db.filter = view.filter;
            db.user = view.user;
            db.subject = view.subject;
            db.text = view.text;
            db.sent = sent;
            db.read = read;
            if (view.returned) {
              db.returned = 1;
              delete db.cod;
            }
            const conn = _mm.db.conn('readwrite');
            conn.os.put(db);
          }
        } else if (page) {
          mail.db = { mid: mid, filter: view.filter, user: view.user, subject: view.subject, text: view.text, sent: page.sent, read: page.read };
          const db = mail.db;
          if (view.returned) {
            db.returned = 1;
          }
          if (view.attach.length) {
            db.attach = view.attach;
          }
          if (view.cod) {
            db.cod = view.cod;
          }
          const conn = _mm.db.conn('readwrite');
          conn.os.add(db);
        }

        _mm.mail.modify(mail);
      },
      modify: function (mail) {
        if (mail.node.page) {
          _mm.page.modify(mail);
        }
        if (mail.node.search) {
          _mm.search.modify(mail);
        }
      },
      view: function (mail) {
        if (_mm.mail.current !== mail) {
          return;
        }
        const mid = mail.mid;
        const view = mail.view || {};
        const db = mail.db;
        const div = _mm.mail.node.view;
        div.innerHTML = '';
        if (!db) {
          $element('p', div, [`ERROR: ${view.error}`, '.hvut-mm-loading']);
          return;
        }
        div.classList[db.returned ? 'add' : 'remove']('hvut-mm-rts');

        const type = (db.filter === 'sent') ? 'To' : 'From';
        const read = (db.read === null) ? '-' : (db.read === -1) ? '????-??-??' : date_format(db.read);
        $element('dl', div, [`/<dt>${type}</dt><dd>${db.user}</dd><dt>Sent</dt><dd>${date_format(db.sent)}</dd><dt>Subject</dt><dd>${db.subject}</dd><dt>Read</dt><dd>${read}</dd>`]);

        _mm.mail.node.body = $element('textarea', div, { value: db.text, spellcheck: false, readOnly: true });
        const buttons = $element('div', div);
        $input(['button', $t('common.close')], buttons, { dataset: { action: 'close', mid } });
        if (view.reply) {
          $input(['button', $t('mm.reply')], buttons, { dataset: { action: 'reply', mid } });
        }
        if (view.take) {
          $input(['button', $t('mm.takeAll')], buttons, { dataset: { action: 'take', mid, value: view.cod || '' } });
        }
        if (view.return) {
          $input(['button', $t('mm.returnMail')], buttons, { dataset: { action: 'return', mid } });
        }
        if (view.recall) {
          $input(['button', $t('mm.recallMail')], buttons, { dataset: { action: 'recall', mid } });
        }
        if (view.error) {
          $input(['button', view.error], buttons);
        }
        if (db.returned) {
          $input(['button', $t('mm.returnedBy', { user: db.user })], buttons);
        }

        mail.attach = [];
        if (db.attach) {
          const ul = $element('ul', div, null, { input: (e) => { _mm.mail.cod(e); } });
          const li = $element('li', ul);
          const wtx = (db.filter === 'sent') ? 'WTS' : 'WTB';

          let cod_text;
          if (db.cod) {
            if (db.read) {
              cod_text = $t('mm.codPaid', { cod: db.cod.toLocaleString() });
            } else {
              cod_text = $t('mm.codDue', { cod: db.cod.toLocaleString() });
            }
          } else {
            cod_text = $t('mm.noCod');
          }
          $element('span', li, cod_text);
          mail.node.price = $input('text', li, { className: 'hvut-mm-price', readOnly: true, value: wtx });
          mail.node.cod = $input('text', li, { className: 'hvut-mm-cod', readOnly: true });
          mail.attach = structuredClone(db.attach);
          mail.attach.forEach((e) => {
            const li = $element('li', ul);
            const span = $element('span', li, [`.hvut-mm-attach-${e.t}`]);
            if (e.t === 'e') {
              if (e.e && e.k) {
                $element('a', span, { textContent: e.n, href: `equip/${e.e}/${e.k}`, target: '_blank' });
              } else {
                span.textContent = e.n;
              }
            } else {
              span.textContent = `${e.c.toLocaleString()} x ${e.n}`;
            }
            e.node = {};
            if (e.n === 'Credits') {
              return;
            }
            e.node.price = $input('text', li, { className: 'hvut-mm-price' });
            e.node.cod = $input('text', li, { className: 'hvut-mm-cod', readOnly: true });
          });
        }
      },
      close: function () {
        if (_mm.mail.current) {
          const mail = _mm.mail.current;
          mail.node.page?.classList.remove('hvut-mm-current');
          mail.node.search?.classList.remove('hvut-mm-current');
        }
        _mm.mail.current = null;
        _mm.mail.node.view.classList.add('hvut-none');
        _mm.mail.node.view.innerHTML = '';
        _mm.mail.log('', true);
        _mm.mail.node.log.parentNode.classList.add('hvut-none');
      },
      cod: function () {
        const mail = _mm.mail.current;
        if (!mail) {
          return;
        }
        const db = mail.db;
        const wtx = (db.filter === 'sent') ? 'WTS' : 'WTB';
        const attach = mail.attach;
        let sum = 0;

        attach.forEach((e) => {
          if (e.n === 'Credits') {
            return;
          }
          const p = parse_price(e.node.price.value, true);
          const cod = p * (e.c || 1);
          e.node.cod.value = cod ? cod.toLocaleString() : '';
          sum += cod;
        });
        mail.node.cod.value = sum ? sum.toLocaleString() : '';
        if (db?.cod) {
          mail.node.price.value = !sum ? wtx : (db.cod === sum) ? 'CoD =' : (db.cod > sum) ? 'CoD >' : 'CoD <';
          mail.node.price.dataset.codMatch = (db.cod === sum) ? '1' : '0';
          mail.node.cod.dataset.codMatch = (db.cod === sum) ? '1' : '0';
        }
      },
      log: function (text, clear) {
        _mm.mail.node.log.parentNode.classList.remove('hvut-none');
        if (clear) {
          _mm.mail.node.log.value = '';
        }
        _mm.mail.node.log.value += text + '\n';
        _mm.mail.node.log.scrollTop = _mm.mail.node.log.scrollHeight;
      },
    };

    _mm.search = {
      node: {},

      keydown: function (e) {
        if (e.key === 'Enter') {
          _mm.search.submit();
        }
      },
      submit: function () {
        const season = _mm.search.node.season?.value || _mm.db.season;
        const filter = _mm.search.node.filter.value;
        const name = _mm.search.node.name.value.trim().toLowerCase();
        const subject = _mm.search.node.subject.value.trim().toLowerCase();
        const text = _mm.search.node.text.value.trim().toLowerCase();
        let attach = _mm.search.node.attach.value.trim();
        let eid = null;
        let cod = _mm.search.node.cod.value.replace(/\s/g, '').toLowerCase();
        let cod_min = 0;
        let cod_max = 0;
        if (attach) {
          if (isNaN(attach)) {
            attach = attach.toLowerCase().replace(/\s+/g, ' ').split(' ');
          } else {
            eid = parseInt(attach);
          }
        }
        let codMatch;
        if ((codMatch = /^([0-9.]+[ckm]?)$/i.exec(cod))) {
          cod = parse_price(codMatch[1]);
        } else if ((codMatch = /^([0-9.]+[ckm]?)?[-~]([0-9.]+[ckm]?)?$/i.exec(cod))) {
          cod = false;
          cod_min = parse_price(codMatch[1]);
          cod_max = parse_price(codMatch[2]);
        } else {
          cod = false;
        }
        const param = { season, filter, name, subject, text, attach, eid, cod, cod_min, cod_max };
        _mm.search.query(param);
      },
      query: function (param) {
        _mm.mail.close();
        _mm.search.node.div.innerHTML = '';
        _mm.search.node.div.classList.remove('hvut-none');
        $element('div', _mm.search.node.div, [$t('mm.searching'), '.hvut-mm-searching']);

        _mm.db.search(param).then((results) => {
          const table = $element('table', null, ['.hvut-mm-list']);
          const tbody = $element('tbody', table);
          $element('tr', tbody, [`/<td>${$t('mm.searchTitle')}</td><td>${$t('mm.searchResults', { count: results.length })}</td><td>${$t('mm.attachment')}</td><td>${$t('mm.cod')}</td><td>${$t('mm.sentTime')}</td><td>${$t('mm.readTime')}</td>`]);

          results.sort((a, b) => b.db.mid - a.db.mid);
          results.forEach((mail) => {
            const db = mail.db;
            if (!mail.node.search) {
              mail.node.search = $element('tr', tbody, ['/<td></td><td></td><td></td><td></td><td></td><td></td>']);
              if (param.season === _mm.db.season) {
                $element('a', mail.node.search.cells[1], { dataset: { action: 'read', mid: db.mid }, href: `?s=Bazaar&ss=mm&filter=${db.filter}&mid=${db.mid}` });
              } else {
                $element('a', mail.node.search.cells[1], { dataset: { action: 'read', mid: db.mid, season: param.season } });
              }
            }
            tbody.appendChild(mail.node.search);
            _mm.search.modify(mail);
          });

          _mm.search.node.div.innerHTML = '';
          _mm.search.node.div.appendChild(table);
        });
      },
      modify: function (mail) {
        const db = mail.db;
        const tr = mail.node.search;
        const type = { 'inbox': 'Inbox', 'read': 'From', 'sent': 'To' }[db.filter];
        tr.cells[0].innerHTML = `<span>${type}</span> ${db.user}`;
        tr.cells[1].firstElementChild.textContent = db.subject;
        tr.cells[2].innerHTML = '';
        tr.cells[3].innerHTML = '';

        $util.renderMailAttachments(tr.cells[2], db.attach);
        if (db.cod) {
          tr.cells[3].innerHTML = `<span>${db.cod.toLocaleString()}</span>`;
        }
        tr.cells[4].textContent = date_format(db.sent);
        tr.cells[5].textContent = db.read ? date_format(db.read) : '';

        tr.classList[db.read ? 'remove' : 'add']('hvut-mm-unread');
        tr.classList[db.returned ? 'add' : 'remove']('hvut-mm-returned');
      },
      close: function () {
        _mm.search.node.div.classList.add('hvut-none');
        _mm.search.node.div.innerHTML = '';
      },
      toggle: function () {
        if (_mm.search.node.form) {
          _mm.search.node.form.classList.toggle('hvut-none');
          return;
        }
        _mm.search.node.form = $element('div', _mm.page.node.bottom, null, { keydown: (e) => { _mm.search.keydown(e); } });
        $input(['button', $t('common.close')], _mm.search.node.form, null, () => { _mm.search.toggle(); });

        if (_server.isekai) {
          const seasons = Array.from(_mm.db.database.objectStoreNames);
          _mm.search.node.season = $input(['select', seasons], _mm.search.node.form);
          _mm.search.node.season.value = _server.season;
        }
        _mm.search.node.filter = $input(['select', [`:${$t('mm.searchAll')}`, `inbox:${$t('mm.filterType.inbox')}`, `read:${$t('mm.filterType.read')}`, `sent:${$t('mm.filterType.sent')}`]], _mm.search.node.form);
        _mm.search.node.name = $input('text', _mm.search.node.form, { placeholder: $t('mm.searchUser'), style: 'width: 120px;' });
        _mm.search.node.subject = $input('text', _mm.search.node.form, { placeholder: $t('mm.searchSubject'), style: 'width: 120px;' });
        _mm.search.node.text = $input('text', _mm.search.node.form, { placeholder: $t('mm.searchText'), style: 'width: 120px;' });
        _mm.search.node.attach = $input('text', _mm.search.node.form, { placeholder: $t('mm.searchAttach'), style: 'width: 120px;' });
        _mm.search.node.cod = $input('text', _mm.search.node.form, { placeholder: $t('mm.searchCod'), style: 'width: 100px;' });
        $input(['button', $t('mm.searchBtn')], _mm.search.node.form, null, () => { _mm.search.submit(); });
        $input(['button', $t('mm.closeList')], _mm.search.node.form, null, () => { _mm.search.close(); });
      },
    };

    GM_addStyle(/*css*/`
      #mmail_outerlist { margin: 10px 12px; max-height: 540px; padding: 0; border: 1px solid var(--color-border-alpha); border-radius: 8px; background-color: #FAF9F4; box-shadow: 0 2px 8px rgba(92, 13, 17, 0.08); overflow-y: auto; }
      #mmail_list { display: none; }
      #mmail_pager { display: none; }

      .hvut-mm-list { table-layout: fixed; border-collapse: collapse; margin: 0 0 8px 0; width: 100%; font-size: 9.5pt; line-height: 24px; text-align: left; white-space: nowrap; }
      .hvut-mm-list tr { transition: background-color 0.1s; }
      .hvut-mm-list tr:hover { background-color: var(--color-bg-h1); }
      .hvut-mm-list tr:first-child { background-color: var(--color-bg-h1); }
      .hvut-mm-list tr:first-child > td { padding: 6px 8px; border-bottom: 2px solid var(--color-border-default); background-color: var(--color-bg-h1); color: var(--color-font-default); font-weight: bold; text-align: center; }
      .hvut-mm-list td { padding: 4px 8px; border-bottom: 1px solid rgba(92, 13, 17, 0.14); }
      .hvut-mm-list td:nth-child(1) { width: 148px; font-weight: bold; }
      .hvut-mm-list td:nth-child(1) > span { display: inline-block; padding: 0 6px; margin-right: 4px; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: var(--color-bg-h2); font-size: 8.5pt; font-weight: bold; }
      .hvut-mm-list td:nth-child(3) { width: 300px; }
      .hvut-mm-list td:nth-child(4) { width: 104px; text-align: right; font-weight: bold; }
      .hvut-mm-list td:nth-child(4) > span { color: var(--color-mm-credits); }
      .hvut-mm-list td:nth-child(5) { width: 124px; text-align: center; font-size: 9pt; color: var(--color-font-invalid); }
      .hvut-mm-list td:nth-child(6) { width: 124px; text-align: center; font-size: 9pt; color: var(--color-font-invalid); }

      .hvut-mm-list td, .hvut-mm-list td > * { overflow: hidden; text-overflow: ellipsis; }
      .hvut-mm-list td:nth-child(2) > a { display: block; text-decoration: none; cursor: pointer; font-weight: 500; }
      .hvut-mm-list tr:hover > td:nth-child(2) > a { text-decoration: underline; }
      .hvut-mm-list td:nth-child(3) > span { display: inline-block; max-width: 100%; margin: 1px 4px 1px 0; padding: 0 6px; border-radius: 4px; background-color: rgba(237, 235, 223, 0.75); font-size: 9pt; line-height: 20px; }
      .hvut-mm-attach-e { color: var(--color-mm-equip); }
      .hvut-mm-attach-e > a { color: inherit; }
      .hvut-mm-attach-i { color: var(--color-mm-item); }
      .hvut-mm-attach-c { color: var(--color-mm-credits); }
      .hvut-mm-attach-h { color: var(--color-mm-hath); }

      .hvut-mm-current { background-color: var(--color-bg-h1) !important; box-shadow: inset 3px 0 0 var(--color-border-default); }
      .hvut-mm-loading { margin: 20px; font-weight: bold; color: var(--color-font-highlight); }
      .hvut-mm-returned { background-color: var(--color-bg-invalid); }
      .hvut-mm-returned * { color: var(--color-font-invalid) !important; }
      .hvut-mm-unread { background-color: var(--color-warn-unread); box-shadow: inset 3px 0 0 var(--color-font-highlight); }
      .hvut-mm-nodb { background-color: var(--color-warn-unread); }
      .hvut-mm-removed { background-color: var(--color-bg-invalid); text-decoration: line-through; }

      .hvut-mm-bottom { position: absolute; left: 0; bottom: 0; width: 100%; height: 38px; padding: 0 12px; display: flex; align-items: center; gap: 6px; border-top: 1px solid var(--color-border-alpha); background-color: var(--color-bg-back); box-sizing: border-box; text-align: left; }
      .hvut-mm-bottom input[type='button'] { height: 26px; margin: 0 !important; padding: 2px 10px !important; border: 1px solid var(--color-border-light); border-radius: 4px; background-color: var(--color-bg-h1); color: var(--color-font-default); cursor: pointer; box-sizing: border-box; }
      .hvut-mm-bottom input[type='button']:hover:not(:disabled) { background-color: var(--color-bg-light); border-color: var(--color-border-default); }
      .hvut-mm-bottom input[type='text'], .hvut-mm-bottom select { height: 26px; margin: 0 !important; padding: 2px 6px !important; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: #FAF9F4; box-sizing: border-box; }
      .hvut-mm-bottom > div { position: absolute; left: 0; bottom: 0; width: 100%; height: 38px; padding: 0 12px; display: flex; align-items: center; gap: 6px; background-color: var(--color-bg-back); box-sizing: border-box; }
      .hvut-mm-bottom > div > *:first-child { margin-right: 16px !important; }

      .hvut-mm-search { position: absolute; top: 76px; left: 16px; width: 1204px; height: 536px; border: 1px solid var(--color-border-default); border-radius: 8px; background-color: #FAF9F4; box-shadow: 0 8px 24px rgba(92, 13, 17, 0.2); overflow-y: auto; z-index: 1; }
      .hvut-mm-searching { position: absolute; top: 50%; transform: translateY(-50%); width: 100%; font-size: 10pt; font-weight: bold; color: var(--color-font-highlight); text-align: center; }

      .hvut-mm-view { position: absolute; top: 76px; right: 16px; display: flex; flex-direction: column; gap: 8px; width: 628px; height: 536px; padding: 12px; border: 1px solid var(--color-border-default); border-radius: 8px; background-color: var(--color-bg-default); box-shadow: 0 8px 24px rgba(92, 13, 17, 0.24); font-size: 10pt; line-height: 22px; text-align: left; box-sizing: border-box; z-index: 2; }
      .hvut-mm-view > dl { display: grid; grid-template-columns: 76px 1fr 76px 124px; gap: 6px; margin: 0; padding: 8px; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: var(--color-bg-back); text-align: center; align-items: center; }
      .hvut-mm-view dt { margin: 0; padding: 1px 4px; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: var(--color-bg-h1); font-size: 9pt; font-weight: bold; }
      .hvut-mm-view dd { margin: 0; padding: 1px 6px; border-bottom: 1px solid var(--color-border-alpha); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .hvut-mm-view dd:nth-of-type(2n+1) { text-align: left; font-weight: bold; }
      .hvut-mm-rts dd:nth-of-type(1)::before { content: '[MoogleMail] '; color: var(--color-font-invalid); }
      .hvut-mm-view > textarea { flex: 1; min-height: 160px; margin: 0 !important; padding: 8px 10px !important; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: #FAF9F4; resize: none; box-sizing: border-box; }
      .hvut-mm-view > div { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; }
      .hvut-mm-view > div input[type='button'] { height: 26px; margin: 0 !important; padding: 2px 10px !important; border: 1px solid var(--color-border-light); border-radius: 4px; background-color: var(--color-bg-h1); color: var(--color-font-default); cursor: pointer; }
      .hvut-mm-view > div input[type='button']:hover { background-color: var(--color-bg-light); border-color: var(--color-border-default); }
      .hvut-mm-view > ul { margin: 0; padding: 6px; border: 1px solid var(--color-border-alpha); border-radius: 6px; background-color: #FAF9F4; list-style: none; max-height: 224px; overflow-y: auto; flex-shrink: 0; }
      .hvut-mm-view li:first-child { margin-top: 0; margin-bottom: 4px; padding: 4px 6px; border: 1px solid var(--color-border-alpha); border-radius: 4px; background-color: var(--color-bg-h1); font-weight: bold; }
      .hvut-mm-view li:first-child > .hvut-mm-price { text-align: center; }
      .hvut-mm-view li { display: flex; align-items: center; gap: 4px; margin-top: 2px; padding: 2px 6px; border-radius: 4px; }
      .hvut-mm-view li:not(:first-child):hover { background-color: var(--color-bg-default); }
      .hvut-mm-view li span:first-child { margin-right: auto; }
      .hvut-mm-view li input { height: 24px; margin: 0 !important; padding: 2px 6px !important; border: 1px solid var(--color-border-alpha); border-radius: 4px; text-align: right; box-sizing: border-box; }
      .hvut-mm-price { width: 64px; }
      .hvut-mm-cod { width: 92px; }
      .hvut-mm-view input[data-cod-match='1'] { color: var(--color-font-bonus); border-color: var(--color-font-bonus); }
      .hvut-mm-view input[data-cod-match='0'] { color: var(--color-font-warn); border-color: var(--color-font-warn); }
      .hvut-mm-rts > ul input { display: none; }

      .hvut-mm-log { position: absolute; top: 76px; right: 656px; padding: 8px; border: 1px solid var(--color-border-default); border-radius: 8px; background-color: var(--color-bg-default); box-shadow: 0 8px 24px rgba(92, 13, 17, 0.2); z-index: 2; }
    `);

    _mm.page.init();
    _mm.db.init();
    _mm.db.open(_mm.page.conn);
  }
});
// [END 12] Bazaar - MoogleMail */


//* [13] Bazaar - Lottery
$router.register('lottery', () => _query.s === 'Bazaar' && (_query.ss === 'lt' || _query.ss === 'la'), () => {
  const _lt = {};
  if ($config.settings.lotteryNotification && $qs('img[src$="lottery_next_d.png"]')) {
    _lt.toggle = function (show) {
      _lt.json[_query.ss].hide = !show;
      $config.set('lt_notif', _lt.json, 'hvut_');
    };
    _lt.json = $config.get('lt_notif', { lt: {}, la: {} }, 'hvut_');

    const div = $element('div', $id('rightpane'), ['.hvut-warn', '!margin-top: 10px;']);
    $input(['checkbox', null, $t('lt.showInBottom')], div, { checked: !_lt.json[_query.ss].hide }, { change: (e) => { _lt.toggle(e.target.checked); } });
  }

  confirm_event($qs('img[src$="/lottery_golden_a.png"]'), 'click', $t('lt.confirmGolden'));
});
// [END 13] Bazaar - Lottery */


// Battle
$router.register('battle', () => _query.s === 'Battle', () => {
  const _ar = {};
  GM_addStyle(/*css*/`
    #arena_list { white-space: nowrap; }
    .hvut-bt-outer #arena_list th:nth-child(2) { width: 120px; }
    .hvut-bt-outer #arena_list th:nth-child(1) { width: 474px; }
    .hvut-bt-outer #arena_list th:nth-child(3) { width: 90px; }
    .hvut-bt-outer #arena_list th:nth-child(4) { width: 90px; }
    .hvut-bt-outer #arena_list th:nth-child(5) { width: 90px; }
    .hvut-bt-outer #arena_list th:nth-child(6) { width: 90px; }
    .hvut-bt-outer #arena_list th:nth-child(7) { width: 120px; }
    .hvut-bt-outer #arena_list th:nth-child(8) { width: 90px; }
    #arena_list th:nth-child(8) > input { width: 80px; }
    #arena_list td > div { width: 100% !important; left: 0; }

    .hvut-bt-on #arena_list tr > th:nth-child(1) { width: 302px; }
    .hvut-bt-on#arena_outer #arena_list tr > *:nth-child(2),
    .hvut-bt-on#arena_outer #arena_list tr > *:nth-child(5),
    .hvut-bt-on#arena_outer #arena_list tr > *:nth-child(6),
    .hvut-bt-on#arena_outer #arena_list tr > *:nth-child(7) { display: none; }
    .hvut-bt-on#rob_outer #arena_list tr > *:nth-child(2),
    .hvut-bt-on#rob_outer #arena_list tr > *:nth-child(4),
    .hvut-bt-on#rob_outer #arena_list tr > *:nth-child(5),
    .hvut-bt-on#rob_outer #arena_list tr > *:nth-child(7) { display: none; }

    #equipselect_outer { width: 100% !important; margin: 0 !important; }
    #equipselect_right { width: 600px; }
    .hvut-bt-left #equipselect_right { order: -1; }

    #equipinfo { visibility: hidden; background-color: var(--color-bg-default); order: 1; display: flex; flex-flow: column; justify-content: center; align-items: center; }
    #equipinfo > div { width: 420px; border: 1px solid var(--color-border-default); background-color: var(--color-bg-back); }
    #equipselect_left:hover ~ #equipselect_right #equipinfo { visibility: visible; }
    #equipselect_left:hover ~ #hvut-bt-div { visibility: hidden; }
    #csp[data-ss='iw'] #itemlist { min-height: 40px; padding: 20px; overflow: auto; }
  `);

  _ar.split_colspan = function (table) {
    $qsa('td[colspan="2"]', table).forEach((td) => {
      td.removeAttribute('colspan');
      $element('td', [td, 'beforebegin'], '-');
    });
  };

  //* [14] Battle - Arena
  if (_query.ss === 'ar') {
    _ar.split_colspan($id('arena_list'));
    $element('div', [$id('mainpane'), 'afterbegin'], ['#arena_outer']).append($id('arena_list'));
    $battle.init($qs('#arena_outer'));
    toggle_button($input('button', $id('arena_list').rows[0].cells[7]), $t('battlePage.details'), $t('battlePage.collapse'), $battle.node.outer, 'hvut-bt-on');
  } else
  // [END 14] Battle - Arena */


  //* [15] Battle - Ring of Blood
  if (_query.ss === 'rb') {
    _ar.split_colspan($id('arena_list'));
    $element('div', [$id('mainpane'), 'afterbegin'], ['#rob_outer']).append($id('arena_list'), $id('arena_tokens'));
    $battle.init($qs('#rob_outer'));
    toggle_button($input('button', $id('arena_list').rows[0].cells[7]), $t('battlePage.details'), $t('battlePage.collapse'), $battle.node.outer, 'hvut-bt-on');
  } else
  // [END 15] Battle - Ring of Blood */


  //* [16] Battle - Tower
  if (_query.ss === 'tw') {
    $battle.init($qs('#towerstart'));
  } else
  // [END 16] Battle - Tower */


  //* [17] Battle - GrindFest
  if (_query.ss === 'gr') {
    $battle.init($qs('#grindfest'));
  } else
  // [END 17] Battle - GrindFest */


  //* [18] Battle - Item World
  if (_query.ss === 'iw') {
    $equip.list.table($qs('#equiplist > table'));
    $id('equipaction').prepend($id('equipblurb').lastElementChild);
    $id('equipselect_outer').appendChild($id('confirm_outer'));
    $battle.init($qs('#equipselect_outer'));
  } else
  // [END 18] Battle - Item World */

  // eslint-disable-next-line brace-style
  {} // END OF [else if]; DO NOT REMOVE THIS LINE!
});
// Battle


//* [10] Armory - Equiplist
$router.register('armory', () => _query.s === 'Bazaar' && _query.ss === 'am' && !!$id('equiplist'), () => {
  const $armory = {
    filters: ['weapon_1handed', 'weapon_2handed', 'weapon_staff', 'shield', 'armor_cloth', 'armor_light', 'armor_heavy'],
    categories: ['One-handed Weapon', 'Two-handed Weapon', 'Staff', 'Shield', 'Cloth Armor', 'Light Armor', 'Heavy Armor'],
    type_labels: {
      'armor_cloth': ['Surtr', 'Niflheim', 'Mjolnir', 'Freyr', 'Heimdall', 'Fenrir', 'the Elementalist', 'the Heaven-sent', 'the Demon-fiend'],
    },
    quality_grade: { 'Crude': 1, 'Fair': 2, 'Average': 3, 'Superior': 4, 'Exquisite': 5, 'Magnificent': 6, 'Legendary': 7, 'Peerless': 8, 'Ultimate': 9 },
    material_type: { 'One-handed Weapon': 'Metal', 'Two-handed Weapon': 'Metal', 'Staff': 'Wood', 'Shield': 'Wood', 'Force Shield': 'Metal', 'Cloth Armor': 'Cloth', 'Light Armor': 'Leather', 'Heavy Armor': 'Metal' },
    core_type: { 'One-handed Weapon': 'Weapon', 'Two-handed Weapon': 'Weapon', 'Staff': 'Staff', 'Shield': 'Armor', 'Cloth Armor': 'Armor', 'Light Armor': 'Armor', 'Heavy Armor': 'Armor' },
    equiplist: [],
    equipById: new Map(),
    equipdata: $config.get('equipdata', { version: 1 }),
    eqitems: {},
    itemdata: {},
    prices: $price.get('Materials'),
    node: { submit: {} },
    ready: Promise.resolve(),

    indexEquips: function (list) {
      list.forEach((eq) => { $armory.equipById.set(String(eq.info.eid), eq); });
    },
    init: function () {
      $armory.node.table = $qs('#equiplist > table');
      $armory.node.table.addEventListener('click', $armory.click, true);
      $armory.page.init(null, _query.screen);
      $armory.side.init();
      $armory.equiplist = $equip.list.table($armory.node.table);
      $armory.indexEquips($armory.equiplist);
      $armory.submit.button();
      $armory.scroll.init();
      $armory.hover.init();
      //search
    },
    update_token: async function (doc) {
      if (!$armory.postoken) {
        $armory.postoken = $id('equipform', doc).elements.postoken?.value;
        $armory.postoken_date = Date.now();
        if ($armory.postoken) {
          return;
        }
      } else if ((Date.now() - $armory.postoken_date) < 600000) {
        return;
      }
      const html = await $ajax.fetch('?s=Bazaar&ss=am&screen=organize');
      doc = $doc(html);
      $armory.postoken = $id('equipform', doc).elements.postoken?.value;
      $armory.postoken_date = Date.now();
    },
    click: function (e) {
      const target = e.target.closest('[data-action]');
      if (!target) {
        return;
      }
      const { action } = target.dataset;
      if (action === 'stop') {
        e.stopPropagation();
      }
    },
    hover: {
      init: function () {
        $armory.node.table.addEventListener('mouseover', $armory.hover.mouseover);
        $armory.node.table.addEventListener('mouseout', $armory.hover.mouseout);
      },
      mouseover: function (e) {
        const table = $armory.node.table;
        const target = e.target;
        let to = target.closest('tr'); // #equiplist > table tr
        if (!table.contains(to)) {
          to = null;
        }
        const relatedTarget = e.relatedTarget;
        let from = relatedTarget?.closest('tr');
        if (!table.contains(from)) {
          from = null;
        }
        if (from === to || to === null) {
          return;
        }
        const options = {
          detail: { target, relatedTarget, from, to },
        };
        const event = new CustomEvent('hoverover', options);
        $armory.node.table.dispatchEvent(event);
      },
      mouseout: function (e) {
        const table = $armory.node.table;
        const target = e.target;
        let from = target.closest('tr'); // #equiplist > table tr
        if (!table.contains(from)) {
          from = null;
        }
        const relatedTarget = e.relatedTarget;
        let to = relatedTarget?.closest('tr');
        if (!table.contains(to)) {
          to = null;
        }
        if (from === to || from === null) {
          return;
        }
        const options = {
          detail: { target, relatedTarget, from, to },
        };
        const event = new CustomEvent('hoverout', options);
        $armory.node.table.dispatchEvent(event);
      },
    },
    scroll: {
      init: function () {
        let labels = $armory.type_labels[_query.filter];
        if (labels) {
          labels = labels.filter((type) => !!$qs(`.hvut-eqp-type[data-scroll="${type}"]`, $armory.node.table));
        } else if ($armory.filters.includes(_query.filter)) {
          labels = $qsa('.hvut-eqp-type', $armory.node.table).map((e) => e.dataset.scroll);
          labels = [...new Set(labels)];
        } else if (_query.filter === 'all') {
          labels = $armory.categories;
        } else {
          return;
        }
        const div = $element('div', [$id('equiplist'), 'beforebegin'], ['.hvut-eqp-scroll'], $armory.scroll.click);
        labels.forEach((value) => {
          const text = $tMap('armory.categoryShorthand', value);
          $input(['button', text], div, { dataset: { action: 'scroll', scroll: value } });
        });
      },
      click: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, scroll } = target.dataset;
        if (action === 'scroll') {
          $armory.scroll.move(scroll);
        }
      },
      move: function (value) {
        const parent = $id('equiplist');
        const to = $qs(`[data-scroll="${value}"]`, $armory.node.table);
        scrollIntoView(to, parent);
      },
    },

    page: {
      init: function (doc, screen, assign) {
        $armory.update_token(doc);
        $armory.node.submit[screen] = $id('equipsubmit', doc);
        $armory.script.parse(doc, screen, assign);
      },
      load: async function (screen, filter, assign) {
        const html = await $ajax.fetch(`?s=Bazaar&ss=am&screen=${screen}&filter=${filter || ''}`);
        const doc = $doc(html);
        $armory.page.init(doc, screen, assign);
        const table = $qs('#equiplist > table', doc);
        return table;
      },
    },

    side: {
      data: {
        'select_all': { text: $t('armory.side.select_all'), click: () => { $armory.select.all(); } },
        'select_tradeables': { text: $t('armory.side.select_tradeables'), click: () => { $armory.select.call('tradeables'); } },
        'select_pinned': { text: $t('armory.side.select_pinned'), click: () => { $armory.select.call('pinned'); } },
        'code_popup': { text: $t('armory.side.code_popup'), click: () => { $armory.equipcode.list(); } },
        'code_edit': { text: $t('armory.side.code_edit'), click: () => { $config.open('equipCode'); } },
        'code_save': { text: $t('armory.side.code_save'), click: () => { $armory.equipcode.save(); } },
        'code_revert': { text: $t('armory.side.code_revert'), click: () => { $armory.equipcode.load(); } },

        'select_purchase': {},
        'submit_purchase': { text: $t('armory.side.submit_purchase'), click: () => { $armory.submit.confirm('purchase'); } },
        'select_purchase_salvage': { text: $t('armory.side.select_purchase_salvage'), click: () => { $armory.select.call('purchase_salvage'); } },
        'submit_purchase_salvage': { text: $t('armory.side.submit_purchase_salvage'), click: () => { $armory.submit.confirm('purchase_salvage'); } },
        'select_sell': { text: $t('armory.side.select_sell'), click: () => { $armory.select.call('sell'); } },
        'submit_sell': { text: $t('armory.side.submit_sell'), click: () => { $armory.submit.confirm('sell'); } },
        'select_salvage': { text: $t('armory.side.select_salvage'), click: () => { $armory.select.call('salvage'); } },
        'submit_salvage': { text: $t('armory.side.submit_salvage'), click: () => { $armory.submit.confirm('salvage'); } },

        'filter_toggle': {},
        'filter_bazaar': { text: $t('armory.side.filter_bazaar'), click: () => { $config.open('equipmentShopBazaarFilters'); } },
        'filter_protect': { text: $t('armory.side.filter_protect'), click: () => { $config.open('equipmentShopProtectFilters'); } },
        'price_edit': { text: $t('armory.side.price_edit'), click: () => { $price.edit('Materials', 'ma', $armory.calc.edit); } },
      },
      init: function () {
        $armory.node.side = $element('div', $id('armory_left').lastElementChild, ['.hvut-side hvut-am-side']);
      },
      list: function (...items) {
        items.forEach((item) => {
          if (typeof item === 'string') {
            $armory.side.add(item);
          } else if (Array.isArray(item)) {
            if (item.length === 1) {
              $armory.side.add(item[0], ['.hvut-side-margin']);
            } else {
              $armory.side.add(item[0], ['.hvut-side-top']);
              item.slice(1, -1).forEach((item) => $armory.side.add(item, ['.hvut-side-mid']));
              $armory.side.add(item.at(-1), ['.hvut-side-bottom']);
            }
          }
        });
      },
      add: function (item, attr) {
        const data = $armory.side.data[item];
        const button = $input(['button', data.text], $armory.node.side, attr, data.click);
        if (item === 'filter_toggle') {
          toggle_button(button, $t('armory.filterOn'), $t('armory.filterOff'), $armory.node.table, 'hvut-eqp-filter-on', '', () => { $armory.filter.toggle(); });
        }
      },
    },

    script: {
      parse: function (doc, screen, assign) {
        let json;
        if (!doc) {
          json = {
            dynjs_eqstore: typeof dynjs_eqstore !== 'undefined' && dynjs_eqstore,
            eqitems: typeof eqitems !== 'undefined' && eqitems,
            itemdata: typeof itemdata !== 'undefined' && itemdata,
          };
        } else {
          const script = $qs('#equipform ~ script:last-child', doc);
          if (!script) {
            return;
          }
          const html = script.innerHTML;
          json = {
            dynjs_eqstore: $util.extractInlineJson(html, 'dynjs_eqstore'),
            eqitems: $util.extractInlineJson(html, 'eqitems'),
            itemdata: $util.extractInlineJson(html, 'itemdata'),
          };
        }
        if (!$armory.eqitems[screen]) {
          $armory.eqitems[screen] = {};
        }
        Object.assign($equip.dynjs_eqstore, json.dynjs_eqstore); // purchase
        Object.assign($armory.eqitems[screen], json.eqitems); // c:purchase price, c:sell price, m:salvage materials, c:remains price
        Object.assign($armory.itemdata, json.itemdata); // salvage (item inventory)

        if (assign) {
          $armory.script.assign(json);
        }
      },
      assign: function (json) { // cannot access const/let using unsafeWindow[]
        if (json.dynjs_eqstore) {
          if (typeof dynjs_eqstore === 'undefined') { dynjs_eqstore = {}; }
          Object.assign(dynjs_eqstore, json.dynjs_eqstore);
        }
        if (json.eqitems) {
          if (typeof eqitems === 'undefined') { eqitems = {}; }
          Object.assign(eqitems, json.eqitems);
        }
        if (json.itemdata) {
          if (typeof itemdata === 'undefined') { itemdata = {}; }
          Object.assign(itemdata, json.itemdata);
        }
      },
    },

    calc: {
      materials: function (eq) {
        const materials = {};
        const q = $armory.quality_grade[eq.info.quality];
        const t = $armory.material_type[eq.info.type] || $armory.material_type[eq.info.category];
        const c = $armory.core_type[eq.info.category];
        const r = eq.info.rarity;
        const p = eq.data.sell_price || eq.data.purchase_price / 5;

        if (!q) { // obsolete or unknown
        } else if (q < 4) {
          const scrap = 'Scrap ' + t;
          materials[scrap] = Math.min(10, Math.ceil(p / 100));
        } else {
          const item = ((q === 4) ? 'Low-Grade ' : (q === 5) ? 'Mid-Grade ' : 'High-Grade ') + (t === 'Metal' ? 'Metals' : t);
          materials[item] = _server.persistent ? 1 : (q === 4) ? 3 : (q === 5) ? 2 : 1;
        }
        if (q >= 7) {
          const core = `${eq.info.quality} ${c} Core`;
          materials[core] = r ? 5 : 1;
        }
        if (r) {
          const cell = 'Energy Cell';
          materials[cell] = 1;
        }

        return materials;
      },
      value: function (materials) {
        let value = 0;
        Object.entries(materials).forEach(([id, count]) => {
          const name = $armory.itemdata[id]?.n || id;
          let price = $armory.prices[name] || 0;
          if ($config.settings.equipmentShopPriceDeductFee) {
            price = Math.floor(price * 0.99);
          }
          value += price * count;
        });
        return value;
      },
      update: function (equiplist = $armory.equiplist) {
        $armory.prices = $price.get('Materials');
        equiplist.forEach((eq) => {
          const eqitems_sell = $armory.eqitems.sell?.[eq.info.eid];
          if (eqitems_sell) {
            eq.data.sell_price = eqitems_sell.c;
          } else {
            eq.data.sell_price = undefined;
          }
          if (eq.node.sell_price && eq.data.sell_price !== undefined) {
            eq.node.sell_price.textContent = eq.data.sell_price.toLocaleString() + ' C';
          }

          const eqitems_salvage = $armory.eqitems.salvage?.[eq.info.eid];
          if (eqitems_salvage) {
            eq.data.salvage_value = $armory.calc.value(eqitems_salvage.m) + eqitems_salvage.c;
          } else {
            const materials = $armory.calc.materials(eq);
            eq.data.salvage_value = $armory.calc.value(materials);
          }
          if (eq.node.salvage_value) {
            eq.node.salvage_value.textContent = eq.data.salvage_value.toLocaleString() + ' V';
          }

          if (eq.node.salvage_value && eq.node.sell_price) {
            if (eq.data.salvage_value > eq.data.sell_price) {
              eq.node.salvage_value.classList.add('hvut-eqp-profit');
            } else {
              eq.node.salvage_value.classList.remove('hvut-eqp-profit');
            }
          }
          if (eq.node.salvage_value && eq.node.purchase_price) {
            if (eq.data.salvage_value > eq.data.purchase_price) {
              eq.node.salvage_value.classList.add('hvut-eqp-profit');
            } else {
              eq.node.salvage_value.classList.remove('hvut-eqp-profit');
            }
          }
        });
      },
      edit: function () {
        $armory.calc.update();
        if (_query.screen === 'purchase') {
          $armory.filter.bazaar($armory.equiplist, $armory.node.table);
        }
      },
    },

    integrate: {
      init: function (screen) {
        $armory.node.table.tBodies[0].remove();
        $armory.equiplist = [];
        $armory.equipById.clear();
        return Promise.all($armory.filters.map((filter) => $armory.integrate.load(screen, filter)));
      },
      load: async function (screen, filter) {
        const holder = $element('tbody', $armory.node.table, [`/<tr class="hvut-eqp-category"><td colspan="10">${$t('armory.loadingFilter', { filter })}</td></tr>`]);
        const table = await $armory.page.load(screen, filter, true);
        const equiplist = $equip.list.table(table);
        if (equiplist.length) {
          $armory.equiplist = $armory.equiplist.concat(equiplist);
          $armory.indexEquips(equiplist);
          $armory.modify[screen]?.(equiplist, table, filter);
          if (!$id('equipcount')) {
            $qs('.eqselall').replaceWith($qs('.eqselall', table));
          }
          holder.replaceWith(table.tBodies[0]);
        } else {
          holder.remove();
        }
        $armory.filter.update();
      },
      tab: function () {
        const a = $element('a', [$id('filterbar'), 1], { href: `?s=Bazaar&ss=am&screen=${_query.screen}&filter=all` });
        const div = $element('div', a, $t('armory.allTab'));
        if (_query.filter === 'all') {
          const cfbs = $qs('#filterbar .cfbs');
          cfbs.classList.remove('cfbs');
          cfbs.classList.add('cfb');
          div.classList.add('cfbs');
        } else {
          div.classList.add('cfb');
        }
      },
    },

    modify: {
      organize: function (equiplist = $armory.equiplist) {
        $armory.modify.info(equiplist);
        equiplist.forEach((eq) => {
          const td = $element('td', eq.node.elem, { className: 'hvut-eqp-note', dataset: { action: 'stop' } });
          eq.node.note = $input('text', td, { placeholder: '@price, $note' });
          const data = $armory.equipdata[eq.info.eid];
          eq.node.note.value = $armory.equipcode.stringify(data);
        });
      },
      modify: function (equiplist = $armory.equiplist) {
        $armory.modify.info(equiplist);
      },
      info: function (equiplist = $armory.equiplist) {
        equiplist.forEach((eq) => {
          eq.node.upgrade = eq.node.elem.lastElementChild;
          eq.node.upgrade.classList.add('hvut-eqp-upgrade');
          if (eq.info.upgrade_cap && eq.node.level) {
            eq.node.upgrade.textContent = '';
            eq.node.level.textContent = `${eq.info.upgrade} / ${eq.info.iw}`;
            eq.node.level.classList.add('hvut-eqp-upgrade');
          }
        });
      },
      purchase: function (equiplist = $armory.equiplist, table = $armory.node.table, filter = _query.filter) {
        if (filter === 'salvaged') {
          return;
        }
        equiplist.forEach((eq) => {
          const eqitems_purchase = $armory.eqitems.purchase[eq.info.eid];
          eq.data.purchase_price = eqitems_purchase.c;
          const tr = eq.node.wrapper;
          eq.node.salvage_value = $element('td', [tr.lastElementChild, 'beforebegin']);
          eq.node.purchase_price = tr.lastElementChild;
        });
        $armory.calc.update(equiplist);
        $armory.filter.bazaar(equiplist, table);
      },
      sell: async function (equiplist = $armory.equiplist, table = $armory.node.table, filter = _query.filter) {
        if (filter === 'salvaged') {
          return;
        }
        equiplist.forEach((eq) => {
          const eqitems_sell = $armory.eqitems.sell[eq.info.eid];
          eq.data.sell_price = eqitems_sell.c;
          const tr = eq.node.wrapper;
          eq.node.salvage_value = $element('td', [tr.lastElementChild, 'beforebegin'], '...');
          eq.node.sell_price = tr.lastElementChild;
        });
        $armory.filter.protect(equiplist, table);
        await $armory.page.load('salvage', filter);
        $armory.calc.update(equiplist);
      },
      salvage: async function (equiplist = $armory.equiplist, table = $armory.node.table, filter = _query.filter) {
        $armory.modify.info(equiplist);
        equiplist.forEach((eq) => {
          const tr = eq.node.wrapper;
          eq.node.salvage_value = $element('td', tr, '...');
          eq.node.sell_price = $element('td', tr, '...');
        });
        $armory.calc.update(equiplist);
        $armory.filter.protect(equiplist, table);
        await $armory.page.load('sell', filter);
        $armory.calc.update(equiplist);
      },
    },

    filter: {
      status: true,
      on: function (equiplist = $armory.equiplist) {
        $armory.filter.status = true;
        $armory.node.table.classList.add('hvut-eqp-filter-on');
        equiplist.forEach((eq) => {
          eq.node.check.name = eq.data.filtered ? 'eqids[]' : '';
        });
        $armory.filter.update();
      },
      off: function (equiplist = $armory.equiplist) {
        $armory.filter.status = false;
        $armory.node.table.classList.remove('hvut-eqp-filter-on');
        equiplist.forEach((eq) => {
          eq.node.check.name = 'eqids[]';
        });
        $armory.filter.update();
      },
      toggle: function () {
        if ($armory.filter.status) {
          $armory.filter.off();
        } else {
          $armory.filter.on();
        }
      },
      update: function () {
        $armory.select.update();
      },
      protect: function (equiplist, table) {
        if (!$armory.node.protected) {
          $armory.node.protected = $element('tbody', [$armory.node.table, 1], [`/<tr class="hvut-eqp-category"><td colspan="10">${$t('armory.protectedEquip')}</td></tr>`]);
        }
        equiplist.forEach((eq) => {
          eq.data.protected = eq.info.protected || eq.info.pinned || $equip.filter.equip($config.settings.equipmentShopProtectFilters, eq);
          if (eq.data.protected) {
            $armory.node.protected.appendChild(eq.node.wrapper);
          }
        });
        $armory.filter.category(table, 'remove');
        $armory.node.table.classList.add('hvut-eqp-filter-on');
        if ($config.settings.equipmentShopAutoProtect) {
          const equips = equiplist.filter((eq) => eq.data.protected && !eq.info.protected);
          $armory.organize.submit(equips, 'protected');
        }
      },
      bazaar: function (equiplist, table) {
        const all = $config.settings.equipmentShopBazaarFilters.length === 0;
        equiplist.forEach((eq) => {
          eq.data.filtered = all || eq.info.tradeable && $equip.filter.equip($config.settings.equipmentShopBazaarFilters, eq) || eq.data.salvage_value > eq.data.purchase_price;
          if (eq.data.filtered) {
            eq.node.wrapper.classList.remove('hvut-eqp-hidden');
          } else {
            eq.node.wrapper.classList.add('hvut-eqp-hidden');
          }
        });
        $armory.filter.category(table);
        if ($armory.filter.status) {
          $armory.filter.on(equiplist);
        }
      },
      category: function (table) {
        function find(selector) {
          $qsa(selector, table).forEach((tr) => {
            let next = tr;
            let visible = false;
            while ((next = next.nextElementSibling)) {
              if (next.matches(selector)) {
                break;
              }
              if (!next.dataset.eid) {
                continue;
              }
              if (next.classList.contains('hvut-eqp-hidden')) {
                continue;
              }
              visible = true;
              break;
            }
            if (visible) {
              tr.classList.remove('hvut-eqp-hidden');
            } else {
              tr.classList.add('hvut-eqp-hidden');
            }
          });
        }
        find('.hvut-eqp-category');
        find('.hvut-eqp-type');
      },
    },

    select: {
      all: function () {
        const eqselall = $qs('.eqselall input[type="checkbox"]');
        if (!eqselall) {
          return;
        }
        const checked = !eqselall.checked;
        //eqselall.checked = checked;
        $armory.equiplist.forEach((eq) => {
          if (!eq.node.check.name || eq.node.wrapper.dataset.eqprotect) {
            eq.node.check.checked = false;
          } else {
            eq.node.check.checked = checked;
          }
        });
        $armory.select.update();
      },
      call: async function (type) {
        const func = $armory.select[type];
        if (!func) return;
        await $armory.ready;
        $armory.equiplist.forEach((eq) => {
          eq.node.check.checked = func(eq);
        });
        $armory.select.update();
      },
      tradeables: function (eq) {
        return eq.info.tradeable;
      },
      pinned: function (eq) {
        return eq.info.pinned;
      },
      purchase_salvage: function (eq) {
        return eq.data.salvage_value > eq.data.purchase_price && eq.node.check.name === 'eqids[]';
      },
      sell: function (eq) {
        return eq.data.sell_price >= (eq.data.salvage_value || 0) && !eq.data.protected && !eq.info.protected && !eq.info.locked && !eq.info.stored;
      },
      salvage: function (eq) {
        return eq.data.salvage_value > (eq.data.sell_price || 0) && !eq.data.protected && !eq.info.protected && !eq.info.locked && !eq.info.stored;
      },
      update: function () {
        const dummy = $id('equipcount') ? null : $element('label', $id('equipform'), ['#equipcount', '.hvut-none']);
        // _window.curr_hover_eqid
        curr_hover_eqid = 0; // prevent an error at update_iteminfo() / hveqc.js
        selectable_count = $armory.equiplist.filter((eq) => eq.node.check.name === 'eqids[]' && !eq.node.wrapper.dataset.eqprotect).length;
        _window.update_selected_count();
        dummy?.remove();
      },
    },

    submit: {
      confirm: function (action, ...param) {
        if ($id('equipsubmit').disabled) {
          return;
        }
        const screen = (action === 'purchase_salvage') ? 'purchase' : action;
        const submit_button = $armory.node.submit[screen]?.cloneNode(true);
        if (!submit_button || $config.settings.equipmentShopConfirm === 2) {
          const equips = $armory.submit.selected();
          $armory.submit[action](equips, ...param);
          return;
        }
        submit_button.disabled = false;
        submit_button.style.display = 'none';
        $id('equipform').appendChild(submit_button);
        submit_button.click();
        submit_button.remove();
        const confirm_button = $id('confirm_button');
        if ($config.settings.equipmentShopConfirm === 1) {
          $qsa('#confirm_body input[type="checkbox"]').forEach((c) => { c.click(); });
        }
        confirm_button.addEventListener('click', (e) => {
          e.preventDefault();
          $id('confirm_close')?.click();
          const equips = $armory.submit.selected();
          $armory.submit[action](equips, ...param);
        });
        confirm_button.focus();
      },
      button: function () {
        const equipsubmit = $id('equipsubmit');
        if (!equipsubmit) {
          return;
        }
        equipsubmit.addEventListener('click', () => {
          const confirm_button = $id('confirm_button');
          if (!confirm_button) {
            return;
          }
          if ($config.settings.equipmentShopConfirm === 2) {
            confirm_button.disabled = false;
            confirm_button.click();
          } else if ($config.settings.equipmentShopConfirm === 1) {
            $qsa('#confirm_body input[type="checkbox"]').forEach((c) => { c.click(); });
          }
        });
      },
      purchase: async function (equips) {
        const data = await $armory.submit.data(equips);
        if (!data) {
          return;
        }
        const html = await $ajax.fetch('?s=Bazaar&ss=am&screen=purchase', data);
        const doc = $doc(html);
        $armory.submit.message(doc);
        $armory.submit.remove(equips);
      },
      sell: async function (equips) {
        const data = await $armory.submit.data(equips);
        if (!data) {
          return;
        }
        const html = await $ajax.fetch('?s=Bazaar&ss=am&screen=sell', data);
        const doc = $doc(html);
        $armory.submit.message(doc);
        $armory.submit.remove(equips);
      },
      salvage: async function (equips) {
        const data = await $armory.submit.data(equips);
        if (!data) {
          return;
        }
        const html = await $ajax.fetch('?s=Bazaar&ss=am&screen=salvage', data + '&sell_salvage=on');
        const doc = $doc(html);
        $armory.submit.message(doc);
        $armory.submit.remove(equips);
      },
      purchase_salvage: async function (equips) {
        await $armory.submit.purchase(equips);
        await $armory.submit.salvage(equips);
      },
      selected: function (equips) {
        if (!equips) {
          equips = $armory.equiplist;
        }
        equips = equips.filter((eq) => eq.node.check.checked && eq.node.check.name === 'eqids[]');
        return equips;
      },
      data: async function (equips) {
        if (!equips.length) {
          return null;
        }
        await $armory.update_token();
        const eqids = equips.map((eq) => `eqids[]=${eq.info.eid}`).join('&');
        const data = `postoken=${$armory.postoken}&${eqids}`;
        return data;
      },
      message: function (doc) {
        const outer = $id('messagebox_outer', doc);
        if (!outer) {
          return;
        }
        outer.addEventListener('click', () => { outer.remove(); });
        $id('mainpane').prepend(outer);
      },
      remove: function (equips) {
        equips.forEach((eq) => {
          eq.node.check.name = '';
          eq.node.wrapper.remove();
        });
        $armory.filter.update();
        $armory.organize.hide();
      },
    },

    organize: {
      init: function () {
        $armory.update_token();
        $armory.organize.side();
        $armory.organize.float();
      },
      click: function (e) {
        const target = e.target.closest('[data-action]');
        if (!target) {
          return;
        }
        const { action, value } = target.dataset;
        const { eid } = target.closest('[data-eid]').dataset;
        $armory.organize.submit(eid, action, value);
      },
      side: function () {
        const div = $element('div', $armory.node.side, ['.hvut-am-organize', { dataset: { eid: 'selected' } }], $armory.organize.click);
        $element('button', div, { type: 'button', innerHTML: $icons.svg('stored', 'hvut-ico-bazaar'), dataset: { action: 'stored', value: '1' } });
        $element('button', div, { type: 'button', innerHTML: $icons.svg('protected', 'hvut-ico-armory'), dataset: { action: 'protected', value: '1' } });
        $element('button', div, { type: 'button', innerHTML: $icons.svg('locked', 'hvut-ico-battle'), dataset: { action: 'locked', value: '1' } });
        $element('button', div, { type: 'button', innerHTML: $icons.svg('stored'), dataset: { action: 'stored', value: '' } });
        $element('button', div, ['.hvut-am-unlock', { type: 'button', innerHTML: $icons.svg('unlock'), dataset: { action: 'locked', value: '' } }]);
      },
      float: function () {
        const table = $armory.node.table;
        table.addEventListener('hoverover', $armory.organize.hoverover);
        table.addEventListener('hoverout', $armory.organize.hoverout);
        const div = $element('div', $id('equiplist'), ['.hvut-am-organize hvut-none', { dataset: { eid: '' } }], $armory.organize.click);
        const stored = $element('button', div, { type: 'button', innerHTML: $icons.svg('stored', 'hvut-ico-bazaar'), dataset: { action: 'stored', value: '' } });
        const pinned = $element('button', div, { type: 'button', innerHTML: $icons.svg('pinned', 'hvut-ico-char'), dataset: { action: 'pinned', value: '' } });
        const protectedBtn = $element('button', div, { type: 'button', innerHTML: $icons.svg('protected', 'hvut-ico-armory'), dataset: { action: 'protected', value: '' } });
        const locked = $element('button', div, { type: 'button', innerHTML: $icons.svg('locked', 'hvut-ico-battle'), dataset: { action: 'locked', value: '' } });
        $armory.node.organize = { div, stored, pinned, protected: protectedBtn, locked };
      },
      hoverover: function (e) {
        const tr = e.detail.to;
        if (tr?.dataset.eid) {
          $armory.organize.show(tr);
        } else {
          $armory.organize.hide();
        }
      },
      hoverout: function (e) {
        const tr = e.detail.from;
        const div = $armory.node.organize.div;
        if (div.contains(e.detail.relatedTarget) && div.dataset.eid === tr.dataset.eid) {
          return;
        }
        $armory.organize.hide();
      },
      show: function (tr) {
        const div = $armory.node.organize.div;
        if (tr.dataset.eid === div.dataset.eid) {
          return;
        }
        const parent = $id('equiplist');
        const table = $armory.node.table;
        const td = tr.cells[0];
        const eid = tr.dataset.eid;
        div.style.top = (table.offsetTop + table.clientTop + td.offsetTop + td.clientTop + 1) + 'px';
        div.style.right = (parent.clientWidth - (table.offsetLeft + table.clientLeft + td.offsetLeft + td.clientLeft + td.offsetWidth) + 2) + 'px';
        div.dataset.eid = eid;
        div.classList.remove('hvut-none');

        const eq = $armory.equipById.get(String(eid)) || $armory.equiplist.find((eq) => eq.info.eid == eid);
        if (eq) {
          $armory.organize.update(eq);
        }
      },
      hide: function () {
        const div = $armory.node.organize?.div;
        if (!div) {
          return;
        }
        if (div.dataset.eid === '') {
          return;
        }
        div.dataset.eid = '';
        div.classList.add('hvut-none');
      },
      submit: async function (eid, name, value = true) {
        value = !!value;
        let equips;
        if (eid === 'selected') {
          equips = $armory.submit.selected();
        } else if (Array.isArray(eid)) {
          equips = eid;
        } else if (eid) {
          const found = $armory.equipById.get(String(eid)) || $armory.equiplist.find((eq) => eq.info.eid == eid);
          equips = found ? [found] : [];
        } else {
          return;
        }
        const data = await $armory.submit.data(equips);
        if (!data) {
          return;
        }
        let param_name = name;
        if (name === 'protected') {
          param_name = 'locked';
        }
        let param_value = value ? 1 : -1;
        if (name === 'locked' && value) {
          param_value = 2;
        }
        const html = await $ajax.fetch('?s=Bazaar&ss=am&screen=organize', data + `&set_${param_name}=${param_value}`);
        const doc = $doc(html);
        $armory.submit.message(doc);
        equips.forEach((eq) => {
          $armory.organize.status(eq, name, value);
        });
      },
      status: function (eq, name, value) {
        const status = ['damaged', 'unusable', 'equipped', 'stored', 'pinned', 'protected', 'locked', 'highlevel'];
        eq.info[name] = value;
        if (name === 'stored') {
          eq.info.stored = !eq.info.equipped && value;
        }
        if (name === 'protected') {
          eq.info.locked = false;
        }
        if (name === 'locked') {
          eq.info.protected = false;
        }
        const text = status.filter((s) => eq.info[s]).map((s) => $equip.icon[s]).join('');
        if (!eq.node.status) {
          const label = eq.node.check.parentNode;
          label.lastChild.remove();
          eq.node.status = $element('a', label);
          $element('', label, eq.info.customname || eq.info.name);
        }
        eq.node.status.textContent = ` ${text} `;
        $armory.organize.update(eq);
      },
      update: function (eq) {
        if (eq.info.eid == $armory.node.organize?.div.dataset.eid) {
          const { stored, pinned, protected: protectedBtn, locked } = $armory.node.organize;
          if (eq.info.equipped) {
            stored.disabled = true;
            stored.innerHTML = $icons.svg('equipped', 'hvut-ico-char');
            stored.dataset.value = '';
          } else {
            stored.disabled = false;
            stored.innerHTML = $icons.svg('stored', 'hvut-ico-bazaar');
            stored.dataset.value = eq.info.stored ? '' : '1';
          }
          pinned.dataset.value = eq.info.pinned ? '' : '1';
          protectedBtn.dataset.value = eq.info.protected ? '' : '1';
          locked.dataset.value = eq.info.locked ? '' : '1';
        }
      },
    },

    equipcode: {
      save: function () {
        if (_query.filter === 'all') {
          $armory.equipdata = { version: $armory.equipdata.version };
        }
        $armory.equiplist.forEach((eq) => {
          const data = $armory.equipcode.parse(eq.node.note.value);
          $armory.equipdata[eq.info.eid] = { checked: eq.node.check.checked, ...data };
        });
        $config.set('equipdata', $armory.equipdata);
      },
      load: function () {
        $armory.equiplist.forEach((eq) => {
          const data = $armory.equipdata[eq.info.eid] || {};
          eq.node.check.checked = data.checked;
          eq.node.note.value = $armory.equipcode.stringify(data);
        });
      },
      parse: function (text) {
        const exec = /^(?:@([^,;]+)(?:\s*[,;])?)?\s*(?:(\$featured)(?:\s*[,;])?)?(.*)/.exec(text);
        const data = {
          price: exec[1]?.trim() || '',
          featured: !!exec[2],
          note: exec[3]?.trim() || '',
        };
        return data;
      },
      stringify: function (data = {}) {
        const array = [];
        if (data.price) {
          array.push(`@${data.price}`);
        }
        if (data.featured) {
          array.push('$featured');
        }
        if (data.note) {
          array.push(data.note);
        }
        const text = array.join(', ');
        return text;
      },
      equip: function (eq, eid_max) {
        eq.data._eid = eq.info.eid.toString();
        const eid_len = eq.data._eid.length;
        if (eid_max > eid_len) {
          const _ = '_'.repeat(eid_max - eid_len);
          eq.data._eid = `[color=transparent]${_}[/color]${eq.data._eid}`;
        }
        if (!eq.data.url) {
          eq.data.url = $util.buildEquipUrl(eq.info.eid, eq.info.key, true);
        }
        //if (!eq.data.namecode) {
        $equip.namecode(eq);
        //}
        const data = $armory.equipcode.parse(eq.node.note.value);
        Object.assign(eq.data, data);

        const template = $config.settings.equipCode.EQUIP;
        const code = template.replace(/\{\$(\w+)(\s*\?(.*?)(?::(.*?))?)?\}/g, (s, k, e, t, f) => {
          const v = eq.data[k] ?? eq.info[k] ?? '';
          if (!e) {
            return v;
          } else {
            const r = v ? t : f || '';
            return r.replace(/\$(\w+)/g, (s, k) => (eq.data[k] ?? eq.info[k] ?? ''));
          }
        }).trim();
        return code;
      },
      category: function (category) {
        const template = '\n\n\n' + $config.settings.equipCode.CATEGORY + '\n';
        const code = template.replace('{$category}', category);
        return code;
      },
      type: function (type) {
        const template = '\n\n' + $config.settings.equipCode.TYPE + '\n\n';
        const code = template.replace('{$type}', type);
        return code;
      },
      list: function () {
        const equiplist = $armory.equiplist.filter((e) => e.node.check.checked);
        const eid_max = Math.max(...equiplist.map((e) => e.info.eid.toString().length));
        let code_list = '';
        let code_featured = '';

        $equip.sort(equiplist);
        equiplist.forEach((eq, i, a) => {
          const p = a[i - 1] || { info: {} };
          if (eq.info.category !== p.info.category) {
            const category = eq.info.category;
            code_list += $armory.equipcode.category(category);
          }

          switch (eq.info.category) {
            case 'One-handed Weapon':
            case 'Two-handed Weapon':
              if (eq.info.type !== p.info.type) {
                const type = eq.info.type || 'Unknown';
                code_list += $armory.equipcode.type(type);
              } else if (eq.info.suffix !== p.info.suffix) {
                code_list += '\n';
              }
              break;
            case 'Staff':
              if (eq.info.type !== p.info.type) {
                const type = eq.info.type || 'Unknown';
                code_list += $armory.equipcode.type(type);
              } else if (eq.info.prefix !== p.info.prefix) {
                code_list += '\n';
              }
              break;
            case 'Shield':
              if (eq.info.type !== p.info.type) {
                const type = eq.info.type || 'Unknown';
                code_list += $armory.equipcode.type(type);
              }
              break;
            case 'Cloth Armor':
              if (eq.info.suffix !== p.info.suffix) {
                const type = eq.info.type ? (eq.info.suffix || 'suffixless') : 'Unknown';
                code_list += $armory.equipcode.type(type);
              } else if (eq.info.slot !== p.info.slot) {
                //code_list += '\n';
              }
              break;
            case 'Light Armor':
            case 'Heavy Armor':
              if (eq.info.type !== p.info.type) {
                const type = eq.info.type || 'Unknown';
                code_list += $armory.equipcode.type(type);
              } else if (eq.info.slot !== p.info.slot) {
                code_list += '\n';
              }
              break;
          }

          const equipcode = $armory.equipcode.equip(eq, eid_max);
          code_list += equipcode + '\n';
          if (eq.data['featured']) {
            code_featured += equipcode + '\n';
          }
        });

        if (code_featured) {
          code_list = $armory.equipcode.category('Featured') + '\n' + code_featured + code_list;
        }
        popup_text(code_list.trim() || $t('armory.noEquipSelected'), 900, 500);
      },
    },
  };

  GM_addStyle(/*css*/`
    .armory_tab { padding: 12px 5px; }
    .hvut-am-side { width: 86px; margin-top: 20px; margin-left: -6px; padding-top: 10px; border-top: 1px solid var(--color-border-default); }
    .hvut-am-organize { display: grid; gap: 2px; }
    #equiplist > .hvut-am-organize { position: absolute; grid-template-columns: repeat(4, 26px); grid-template-rows: repeat(1, 26px); }
    .hvut-am-side .hvut-am-organize { margin: 0 auto 10px; grid-template-columns: repeat(3, 26px); grid-template-rows: repeat(2, 26px); }
    .hvut-am-organize button { display: inline-flex; align-items: center; justify-content: center; margin: 0; padding: 0; border: 1px solid var(--color-border-light); border-radius: 4px; background-color: var(--color-bg-h1); color: var(--color-font-default); cursor: pointer; box-sizing: border-box; }
    .hvut-am-organize button:hover:not(:disabled) { background-color: var(--color-bg-light); border-color: var(--color-border-default); }
    .hvut-am-organize button:disabled { cursor: default; opacity: 0.7; }
    #equiplist > .hvut-am-organize button[data-value='1'] { filter: grayscale(100%); opacity: 0.55; }
    .hvut-am-side > .hvut-am-organize button[data-value=''] { filter: grayscale(100%); opacity: 0.65; }
    .hvut-am-organize .hvut-am-unlock { grid-column: span 2; }
  `);

  $armory.init();

  if (_query.screen !== 'purchase' && _query.filter !== 'salvaged') {
    $armory.organize.init();
  }

  if (_query.screen === 'organize') {
    $armory.integrate.tab();
    if (_query.filter === 'all' && $config.settings.equipmentIntegration) {
      $armory.integrate.init('organize');
    } else {
      $armory.modify.organize();
    }
    $armory.side.list(['select_all', 'select_tradeables', 'select_pinned'], 'code_popup', 'code_edit', 'code_save', 'code_revert');
  }

  if (_query.screen === 'modify') {
    $armory.modify.modify();
  }

  if (_query.screen === 'purchase') {
    $armory.integrate.tab();
    if (_query.filter === 'all' && $config.settings.equipmentIntegration) {
      $armory.integrate.init('purchase');
    } else {
      $armory.modify.purchase();
    }
    $armory.side.list(['select_all'], ['submit_purchase'], ['select_purchase_salvage', 'submit_purchase_salvage'], 'filter_toggle', 'filter_bazaar', 'price_edit');
  }

  if (_query.screen === 'sell') {
    $armory.integrate.tab();
    if (_query.filter === 'all' && $config.settings.equipmentIntegration) {
      $armory.integrate.init('sell');
    } else {
      $armory.modify.sell();
    }
    $armory.side.list(['select_all'], ['select_sell', 'submit_sell'], ['select_salvage', 'submit_salvage'], 'filter_protect', 'price_edit');
  }

  if (_query.screen === 'salvage') {
    $armory.integrate.tab();
    if (_query.filter === 'all' && $config.settings.equipmentIntegration) {
      $armory.integrate.init('salvage');
    } else {
      $armory.modify.salvage();
    }
    $armory.side.list(['select_all'], ['select_sell', 'submit_sell'], ['select_salvage', 'submit_salvage'], 'filter_protect', 'price_edit');
  }
});
// [END 10] Armory - Equiplist */


//* [11] Modify
$router.register('modify', () => _query.s === 'Bazaar' && _query.ss === 'am' && _query.screen === 'modify', () => {
  const _mo = {};
  _mo.upgrade = {
    mats: {},
    node: {},

    init: function () {
      if (!$id('upgrmats')) {
        return;
      }
      const table = $id('upgrmats');
      const mats = _mo.upgrade.mats;
      Array.from(table.rows).forEach((tr) => {
        if (tr.cells[0].colSpan !== 1) {
          const credits = parseInt(tr.cells[0].textContent.match(/([0-9,]+) Credits/)?.[1].replace(/,/g, '') || 0);
          mats['Credits'] = credits;
          return;
        }
        const count = parseInt(tr.cells[0].textContent);
        const name = tr.cells[1].textContent;
        mats[name] = count;
      });
      const p = $element('p', [table, 'afterend']);
      _mo.upgrade.node.cost = $input('button', p, null, () => { $price.edit('Materials', 'ma', _mo.upgrade.calc); });
      _mo.upgrade.calc();
    },
    calc: function () {
      const mats = _mo.upgrade.mats;
      const cost = $price.value(mats) + mats['Credits'];
      _mo.upgrade.node.cost.value = $t('mo.totalCost', { cost: cost.toLocaleString() });
    },
  };

  _mo.upgrade.init();
});
// [END 11] Modify */

$router.run();

/* END */