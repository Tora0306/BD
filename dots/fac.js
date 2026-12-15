/* ===== 仲間のドット：パーティにいるキャラをこの場面に出す（BD/chars） ===== */
/* 立ち位置 [左端%, 下端%]（#scene に対して）。人数ごと。高さは PD_H% */
var PD_SLOTS=__SLOTS__, PD_H=__H__, PD_PLACE='__PLACE__', PD_SKIP=__SKIP__;
__COMMON__(function(){var st=document.createElement('style');st.textContent='#pdl{position:absolute;inset:0;z-index:__Z__;pointer-events:none}#pdl .pd{position:absolute;height:'+PD_H+'%;pointer-events:auto;cursor:pointer;transform-origin:50% 100%;animation:pdb 3.8s ease-in-out infinite;filter:drop-shadow(0 4px 4px #000a)}#pdl .pd img{height:100%;width:auto;display:block}#pdl .pd:hover{filter:drop-shadow(0 0 6px #ffe9a8) drop-shadow(0 4px 4px #000a)}@keyframes pdb{50%{transform:translateY(-1.5px)}}';document.head.appendChild(st)})();
function pdNames(){var P=typeof S!=='undefined'&&S&&Array.isArray(S.party)?S.party:[];return P.map(function(m){return m&&typeof m==='object'?String(m.name||''):String(m||'')}).filter(function(n){return n&&!PD_SKIP.some(function(s){return n.indexOf(s)>=0})&&dotUrl(n,PD_PLACE)}).slice(0,3)}
function pdDraw(){var sc=document.getElementById('scene');if(!sc)return;var L=document.getElementById('pdl');if(!L){L=document.createElement('div');L.id='pdl';sc.appendChild(L)}
  var ns=pdNames(),k=ns.join('|');if(L.dataset.k===k)return;L.dataset.k=k;L.innerHTML='';var sl=PD_SLOTS[ns.length]||[];
  ns.forEach(function(n,i){var d=document.createElement('div');d.className='pd';d.title=n;d.style.left=sl[i][0]+'%';d.style.bottom=sl[i][1]+'%';d.style.zIndex=i===1?1:2;d.style.animationDelay=(-i*1.3)+'s';
    d.innerHTML='<img alt="" src="'+dotUrl(n,PD_PLACE)+'" onerror="this.parentNode.remove()">';
    d.onclick=function(){if(typeof put==='function')put('（'+n+'に話しかける）')};L.appendChild(d)})}
setTimeout(pdDraw,0);
