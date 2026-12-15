/* ===== キャラのドット（BD/chars・全ビュー共通） ===== */
var DOT_BASE='https://tora0306.github.io/BD/chars/';
var DOT_KEYS={"アステリア":"asteria","アヤメ":"ayame","アルシェ":"arshe","イグニス":"ignis","イザヨイ":"izayoi","イリーナス":"irinas","ウサリア":"usaria","エアリー":"airy","エリィ":"elly","エルナリア":"elnaria","オルディス":"ordis","コハク":"kohaku","サリナ":"salina","シェリス":"sheris","シルヴィー":"sylvie","ステラリエ":"stellarie","セリカ":"serika","セレノア":"serenoa","ディア":"dia","ナディ":"nadi","ネイディ":"neidy","ノノミ":"nonomi","ハク":"haku","ファリナ":"farina","ファルゼ":"falze","フィオル":"fiol","フィー":"fee","フィーナ":"fina","フリーヤ":"freya","ヘイ":"hei","ミルシェ":"milshe","ミレア":"mirea","ヤヨイ":"yayoi","ライゼナ":"raizena","リシテア":"lysithea","リニャ":"rinya","リーシャ":"lisha","リーナ":"lina","ルティア":"lutia","ルヴェリア":"luveria","レーナ":"lena","ヴァルネ":"valne","ヴェルミナ":"vermina","ルクレシア":"lucrecia"};
var DOT_MISS={"nonomi":"shop","mirea":"appraise","lena":"smith"};
function dotKey(n){n=String(n||'').replace(/\s/g,'');if(DOT_KEYS[n])return DOT_KEYS[n];var b='';for(var k in DOT_KEYS)if(n.indexOf(k)>=0&&k.length>b.length)b=k;return b?DOT_KEYS[b]:''}
function dotUrl(n,p){var k=dotKey(n);return k&&(','+(DOT_MISS[k]||'')+',').indexOf(','+p+',')<0?DOT_BASE+k+'/'+p+'.webp':''}
