/* ===== 行動不能（拘束・麻痺など）の決まり =====
   効く確率：通常の敵70%／強敵・レア50%／守護者35%／味方（敵の技）50%
   同じ相手に効くたび半分（70→35→17…）。守護者は最大1ターン、ほかは最大2ターン。
   切れた直後の1ターンはかからない。状態は〔状態：名前=種類:残り:回数、…〕で foes の st に残す */
var CC_TYPES = /^(拘束|麻痺|凍結|眠り|スタン|石化)/;
function stParse(s) {
  var o = {}; String(s || '').split('、').forEach(function (e) {
    var m = e.match(/^(.+?)=([^:]*):(-?\d+):(\d+)$/); if (m) o[m[1]] = { s: m[2], t: +m[3], n: +m[4] };
  }); return o;
}
function stText(o) {
  var a = []; for (var k in o) { var v = o[k]; if (v.t !== 0 || v.n > 0) a.push(k + '=' + (v.s || 'なし') + ':' + v.t + ':' + v.n); }
  return a.join('、');
}
function resolve() {
  var as = actors(), fl = foeList().map(function (f) { var info = monOf(f.name); return { name: f.name, hp: num(f.hp), max: num(f.maxHp) || (info ? info.m.hp * (info.strong ? 2 : 1) : NaN), info: info }; });
  fl.forEach(function (f) { if (!isFinite(f.hp)) f.hp = f.max; });
  var hp = {}, mp = {}, guard = {}, turn = TURN + 1, key = SEED + ':' + turn, parts = [], heals = {}, beat = [];
  var ST = stParse(FOES && FOES.st), fresh = {};
  as.forEach(function (a) { hp[a.key] = num(a.o.hp); mp[a.key] = num(a.o.mp); });
  var run = as.some(function (a) { return ORD[a.key] && ORD[a.key].kind === 'run'; });
  function ccNow(name) { var v = ST[name]; return v && v.t > 0 && CC_TYPES.test(v.s) ? v : null; }
  function skipTurn(name) { var v = ST[name]; v.t--; if (v.t <= 0) { v.t = -1; fresh[name] = 1; } }
  function tryCC(name, eff, turns, base, boss, k) {
    var type = (String(eff).match(CC_TYPES) || [])[1]; if (!type) return '';
    var v = ST[name] || { s: '', t: 0, n: 0 };
    if (v.t > 0) return '（すでに' + v.s + '）';
    if (v.t < 0) return '（' + type + 'は効かない：立て直し中）';
    var ch = Math.floor(base / Math.pow(2, v.n));
    if (roll(k) < ch) {
      var t = Math.min(turns || 1, boss ? 1 : 2);
      ST[name] = { s: type, t: t, n: v.n + 1 };
      return '＋' + type + '（' + t + 'ターン）';
    }
    ST[name] = v; return '（' + type + 'は効かなかった）';
  }
  function foeBase(f) { var r = f.info && f.info.m.role; return r === 'boss' ? 35 : (r === 'elite' || r === 'rare' || (f.info && f.info.strong)) ? 50 : 70; }
  function hitFoe(f, power, elem, who, s) {
    if (!f || f.hp <= 0) return '';
    var d = Math.max(1, Math.floor(dmgOf(power, f.info && f.info.m, elem) * (1 + (hash(key + who + f.name) % 21 - 10) / 100)));
    f.hp = Math.max(0, f.hp - d); if (f.hp === 0) beat.push(f);
    var eff = (s && s.effect && f.hp > 0) ? tryCC(f.name, s.effect, s.turns, foeBase(f), f.info && f.info.m.role === 'boss', key + ':cc:' + who + f.name) : '';
    return f.name + 'に' + d + (f.hp === 0 ? '（撃破）' : '') + eff;
  }
  function firstAlive(i) { if (fl[i] && fl[i].hp > 0) return fl[i]; return fl.filter(function (f) { return f.hp > 0; })[0]; }
  if (!run) as.forEach(function (a) {
    var o = ORD[a.key]; if (isFinite(hp[a.key]) && hp[a.key] <= 0) return;
    var cc = ccNow(a.name); if (cc) { parts.push(a.name + '：' + cc.s + 'で動けない'); skipTurn(a.name); return; }
    if (!o) return;
    var lv = lvOf(a), txt = a.name + '：';
    if (o.kind === 'guard') { guard[a.key] = true; txt += '防御'; }
    else if (o.kind === 'attack') txt += '通常攻撃→' + hitFoe(firstAlive(o.target), Math.round(lv + 5), null, a.key);
    else if (o.kind === 'item') { var h = ITEMS_HEAL[o.item], t = as[o.target]; txt += o.item + '→' + t.name + (h[0] ? ' HP＋' + h[0] : '') + (h[1] ? ' MP＋' + h[1] : ''); heals[t.key] = (heals[t.key] || [0, 0]); heals[t.key][0] += h[0]; heals[t.key][1] += h[1]; }
    else {
      var s = o.skill; if (isFinite(mp[a.key])) mp[a.key] = Math.max(0, mp[a.key] - s.mp);
      if (o.c === 'ult') ULT_USED[a.key] = true;
      txt += s.name;
      if (s.target === 'enemy') txt += '→' + hitFoe(firstAlive(o.target), s.power, s.elem, a.key, s);
      else if (s.target === 'allEnemies') txt += '→' + fl.filter(function (f) { return f.hp > 0; }).map(function (f) { return hitFoe(f, s.power, s.elem, a.key, s); }).join('、');
      else { var ts = s.target === 'ally' ? [as[o.target]] : as; txt += '→' + ts.map(function (t) { heals[t.key] = (heals[t.key] || [0, 0]); heals[t.key][0] += s.power; return t.name; }).join('、') + ' HP＋' + s.power; }
    }
    parts.push(txt);
  });
  if (run) parts.push('全員：逃走');
  /* 回復を反映 */
  as.forEach(function (a) { var h = heals[a.key]; if (!h) return; if (isFinite(hp[a.key])) hp[a.key] = Math.min(num(a.o.maxHp) || 9999, hp[a.key] + h[0]); if (isFinite(mp[a.key])) mp[a.key] = Math.min(num(a.o.maxMp) || 9999, mp[a.key] + h[1]); });

  var tags = [], over = '';
  var bossy = fl.some(function (f) { return f.info && (f.info.m.role !== 'normal' || f.info.strong); });
  if (run) {
    if (!bossy && roll(key + ':run') < RUN_RATE) { tags.push('〔逃走成功〕〔戦闘終了：逃走〕'); over = '逃走'; }
    else tags.push('〔逃走失敗〕');
  }
  var alive = fl.filter(function (f) { return f.hp > 0; });
  if (!over && !alive.length) {
    var got = [];
    beat.concat(fl.filter(function (f) { return beat.indexOf(f) < 0; })).forEach(function (f) { if (!f.info) return; f.info.m.drops.forEach(function (d) { if (roll(SEED + ':' + f.name + ':drop:' + d.item) < d.rate) got.push(d.item); }); });
    tags.push('〔戦闘終了：勝利〕〔ドロップ：' + (got.join('、') || 'なし') + '〕'); over = '勝利';
  }
  /* 敵の行動 */
  if (!over) {
    var acts = [];
    alive.forEach(function (f, fi) {
      var m = f.info && f.info.m, k = key + ':' + f.name, sk;
      var cc = ccNow(f.name); if (cc) { acts.push(f.name + '→' + cc.s + 'で動けない'); skipTurn(f.name); return; }
      if (m && m.big && m.big.warn && turn % (m.big.every || 3) === (m.big.every || 3) - 1) { acts.push(f.name + '→' + m.big.name + 'の予兆（力を溜めている。次のターンに' + (m.big.target || '全体') + '攻撃）'); return; }
      if (!m) sk = { name: '攻撃', target: '単体', power: 25 };
      else if (m.big && (turn % (m.big.every || 3) === 0 || (m.big.hpBelow && f.hp / f.max * 100 < m.big.hpBelow && roll(k + ':big') < 50))) sk = m.big;
      else sk = roll(k + ':skill') < 60 ? m.skills[0] : (m.skills[1] || m.skills[0]);
      var pw = sk.power * (f.info && f.info.strong ? 1.3 : 1);
      var live = as.filter(function (a) { return !isFinite(hp[a.key]) || hp[a.key] > 0; }); if (!live.length) return;
      var ts = sk.target === '全体' ? live : [live[hash(k + ':t') % live.length]];
      acts.push(f.name + '→' + sk.name + '・' + sk.target + '→' + ts.map(function (a) {
        var d = Math.floor(pw * (1 + (hash(k + a.key) % 21 - 10) / 100) * (guard[a.key] ? 0.5 : 1));
        if (isFinite(hp[a.key])) hp[a.key] = Math.max(0, hp[a.key] - d);
        var eff = '';
        if (sk.effect && hp[a.key] > 0) {
          if (CC_TYPES.test(sk.effect)) eff = tryCC(a.name, sk.effect, sk.turns, 50, false, k + ':cc:' + a.key);
          else if (roll(k + ':eff:' + a.key) < 50) eff = '＋' + sk.effect;
        }
        return a.name + d + (guard[a.key] ? '（防御）' : '') + eff;
      }).join('、'));
    });
    if (acts.length) tags.push('〔敵の行動：' + acts.join('／') + '〕');
    if (as.every(function (a) { return isFinite(hp[a.key]) && hp[a.key] <= 0; })) { tags.push('〔戦闘終了：全滅〕'); over = '全滅'; }
  }
  /* 立て直し（切れた直後の1ターン）を進める */
  for (var nm in ST) if (ST[nm].t < 0 && !fresh[nm]) ST[nm].t = 0;
  tags.push('〔敵HP：' + fl.map(function (f) { return f.name + ' ' + f.hp + '/' + f.max; }).join('、') + '〕');
  tags.push('〔HP：' + as.map(function (a) { return a.name + ' ' + (isFinite(hp[a.key]) ? hp[a.key] : '?') + '/' + (a.o.maxHp == null ? '?' : a.o.maxHp) + ' MP' + (isFinite(mp[a.key]) ? mp[a.key] : '?'); }).join('、') + '〕');
  var stt = over ? '' : stText(ST); if (stt) tags.push('〔状態：' + stt + '〕');
  var text = '【行動】ターン' + turn + '｜' + parts.join('／') + (NOTE ? '（' + NOTE + '）' : '') + '〔ターン' + turn + '〕' + tags.join('');
  return { text: text, fl: fl, hp: hp, mp: mp, turn: turn, over: over };
}

