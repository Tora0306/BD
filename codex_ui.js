/* ===== 図鑑（階層・モンスター）：CODEX の表から描く ===== */
function cxEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function cxStyle(){if(document.getElementById('cx-style'))return;var s=document.createElement('style');s.id='cx-style';s.textContent=
'.cx-sum{margin:4px 0 8px;font-size:12px;color:#d9c79f}.cx-fl{display:flex;align-items:center;gap:8px;margin:4px 0;padding:5px 6px;border:1px solid #e2bd7333;border-radius:4px;background:#14131b}'+
'.cx-fl img,.cx-fl .cx-ph{width:44px;height:64px;flex:none;object-fit:cover;border-radius:3px;background:#0b0b10}.cx-fl .cx-ph{display:grid;place-items:center;color:#5d5a66;font-size:18px}'+
'.cx-fl b{font-size:13px;color:#f3e3c0}.cx-fl small{display:block;font-size:11px;color:#a99f8c}.cx-fl.off b{color:#8f8a80}'+
'.cx-h{margin:12px 0 4px;padding-bottom:3px;border-bottom:1px solid #e2bd7340;font-size:12px;font-weight:700;color:#e5bf7b}'+
'.cx-m{display:flex;gap:8px;margin:4px 0;padding:6px;border:1px solid #e2bd7333;border-radius:4px;background:#14131b}'+
'.cx-m .cx-sp{width:56px;height:56px;flex:none;display:grid;place-items:center;background:#0b0b10;border-radius:3px;font-size:22px;color:#5d5a66}.cx-m .cx-sp img{max-width:100%;max-height:100%;object-fit:contain}'+
'.cx-m b{font-size:13px;color:#f3e3c0}.cx-m span{display:block;font-size:11px;line-height:1.5;color:#c9bfa9}.cx-tag{display:inline-block;margin-left:5px;padding:0 5px;border-radius:3px;font-size:10px;background:#3a2f22;color:#f0cf8a}'+
'.cx-un{display:inline-block;margin:2px 3px 2px 0;padding:3px 8px;border:1px dashed #5d5a66;border-radius:3px;font-size:11px;color:#6f6b76}';
document.head.appendChild(s)}
function cxRecs(disc,page){var r=disc&&Array.isArray(disc[page])?disc[page]:[];return r.map(function(x){return typeof x==='string'?x:[x&&x.id,x&&x.name].filter(function(v){return v!=null}).join(' ')})}
function codexDraw(entry,page,disc){cxStyle();var recs=cxRecs(disc,page),BG='https://tora0306.github.io/BD/9/',DOT='https://tora0306.github.io/BD/mon/dot/';
 if(page==='floors'){var hit={},seen=0;CODEX.floors.forEach(function(f){var re=new RegExp('(^|[^0-9])'+f[0]+'(層|F|[^0-9]|$)');hit[f[0]]=recs.some(function(r){return r.indexOf(f[1])>=0||re.test(r)});if(hit[f[0]])seen++});
  entry.append(cxEl('p','cx-sum','到達 '+seen+' / '+CODEX.floors.length+' 層'));
  var band={21:'C帯（21〜30層）',31:'B帯（31〜40層）',41:'A帯（41〜50層）'};
  CODEX.floors.forEach(function(f){if(band[f[0]])entry.append(cxEl('div','cx-h',band[f[0]]));var on=hit[f[0]],row=cxEl('div','cx-fl'+(on?'':' off'));
   if(on){var im=document.createElement('img');im.src=BG+f[2]+'.webp';im.alt='';im.loading='lazy';im.onerror=function(){this.replaceWith(cxEl('div','cx-ph','▤'))};row.append(im)}else row.append(cxEl('div','cx-ph','?'));
   var tx=cxEl('div');tx.append(cxEl('b',null,f[0]+'層　'+f[1]),cxEl('small',null,on?'到達済み':'未踏'));row.append(tx);entry.append(row)});return}
 /* モンスター：記録の名前 → 表の魔物（完全一致、なければ名前に含まれるいちばん長い魔物名） */
 var M=CODEX.mon,found={},n=0;recs.forEach(function(r){r=String(r).replace(/（強個体）|[ABC]$/g,'');var best=-1,bl=0;M.forEach(function(m,i){[m[0],m[9]].forEach(function(nm){if(!nm)return;if(r===nm||r.split(' ').indexOf(nm)>=0){if(nm.length+100>bl){best=i;bl=nm.length+100}}else if(r.indexOf(nm)>=0&&nm.length>bl){best=i;bl=nm.length}})});if(best>=0&&!found[best]){found[best]=1;n++}});
 entry.append(cxEl('p','cx-sum','発見 '+n+' / '+M.length+' 種'));
 var RL={n:'',s:'小型',e:'強敵',b:'守護者',r:'レア'},byF={};M.forEach(function(m,i){var f=m[1][0];(byF[f]=byF[f]||[]).push(i)});
 CODEX.floors.forEach(function(f){var ids=byF[f[0]]||[];if(!ids.length)return;var k=ids.filter(function(i){return found[i]}).length;entry.append(cxEl('div','cx-h',f[0]+'層　'+f[1]+'（'+k+' / '+ids.length+'）'));var un=cxEl('div');
  ids.forEach(function(i){var m=M[i];if(!found[i]){un.append(cxEl('span','cx-un','？？？'+(RL[m[2]]?'（'+RL[m[2]]+'）':'')));return}
   var c=cxEl('div','cx-m'),sp=cxEl('div','cx-sp');if(m[8]){var im=document.createElement('img');im.src=DOT+encodeURIComponent(m[0])+'.webp';im.alt='';im.loading='lazy';im.onerror=function(){this.replaceWith('❔')};sp.append(im)}else sp.textContent='❔';
   var tx=cxEl('div'),b=cxEl('b',null,m[9]||m[0]);if(RL[m[2]])b.append(cxEl('em','cx-tag',RL[m[2]]));tx.append(b,cxEl('span',null,'ランク '+m[3]+'　HP '+m[4]+'　出現 '+m[1].join('・')+'層'),cxEl('span',null,'弱点 '+(m[5]||'—')+'　耐性 '+(m[6]||'—')),cxEl('span',null,'落とす物 '+(m[7]||'—')));c.append(sp,tx);entry.append(c)});
  if(un.childNodes.length)entry.append(un)})}
