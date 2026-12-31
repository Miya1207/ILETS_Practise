// 背单词：间隔重复；新词数量随剩余天数和练习量变化
const GAP=[0,1,2,4,8,16,35];
let ALLW=null;const words=()=>ALLW||(ALLW=[...Object.entries(VOC).flatMap(([g,t])=>t.trim().split('\n').map(l=>{const[w,c,x]=l.split('|');return{w,c,x,g}})),...S.mywords.map(l=>({...l,g:'我的生词'}))]);
function vocQueue(){const all=words(),t=day(),due=all.filter(w=>S.voc[w.w]&&S.voc[w.w].b<7&&S.voc[w.w].due<=t),nw=all.filter(w=>!S.voc[w.w]),left=Math.max(1,diffDays(t,S.set.date)-21);
  const td=S.log.filter(l=>l.d===t&&l.act==='voc').length;let f=Math.max(8,Math.min(30,Math.ceil(nw.length/Math.max(1,left*.6)))),why=`按现在的节奏，考前三周能把 ${all.length} 个词过完。`;
  if(due.length>60){f=0;why=`积压了 ${due.length} 个复习，今天不加新词，先还旧账。`}else if(due.length>30){f=5;why='复习量偏大，新词减到 5 个。'}else if(S.log.length&&minsSince(7)<90){f=Math.min(f,8);why='最近练得少，新词减量，先保证不忘。'}
  if(phase()===4&&f>5){f=5;why='冲刺期以复习为主，每天最多 5 个新词。'}if(td)f=0;return{due,fresh:Math.min(f,nw.length),nw,left:nw.length,why}}
PAGES.voc=el=>{const q=vocQueue(),all=words(),by=g=>all.filter(w=>w.g===g);
  el.innerHTML=`<h1>背单词</h1><p>${q.why}${q.due.length||q.fresh?'':' 今天的已经完成。'}</p><div class="row"><button id="go" ${q.due.length+q.fresh?'':'disabled'}>开始：复习 ${q.due.length}，新词 ${q.fresh}</button><button class="alt" id="mo">再加 10 个新词</button></div>
  <h2>进度</h2><div class="bars">${Object.keys(VOC).concat(S.mywords.length?['我的生词']:[]).map(g=>{const l=by(g),k=l.filter(w=>(S.voc[w.w]?.b||0)>=4).length,s=l.filter(w=>S.voc[w.w]).length;return`<div class="bar" style="grid-template-columns:80px minmax(0,1fr) 130px"><span>${g}</span><div class="t"><i style="width:${s/l.length*100}%;opacity:.35"></i><i style="width:${k/l.length*100}%"></i></div><span class="small">掌握 ${k} / ${l.length}</span></div>`}).join('')}</div>
  <p class="small mute">浅色是学过，深色是掌握（连续答对，间隔已到 8 天以上）。“听力拼写”类要把词打出来，其余先认再拼。</p>
  <h2>加自己的生词</h2><p>做题时遇到的生词加进来，会和其他词一起排复习。每行一个，格式：单词 空格 释义。</p><textarea id="my" rows="4" placeholder="resilient 有恢复力的&#10;take after 长得像"></textarea><div class="row"><button id="add">加入</button></div>
  <h2>词表</h2>${Object.keys(VOC).map(g=>`<details><summary>${g}，${by(g).length} 个</summary><div class="scroll"><table>${by(g).map(w=>`<tr><td><b>${esc(w.w)}</b></td><td>${esc(w.c)}</td><td>${esc(w.x)}</td></tr>`).join('')}</table></div></details>`).join('')}`;
  $('#go').onclick=()=>vocRun(el,[...q.due,...pickNew(q.nw,q.fresh)]);$('#mo').onclick=()=>q.nw.length?vocRun(el,pickNew(q.nw,10)):toast('新词已经全部学过');
  $('#add').onclick=()=>{let n=0;$('#my').value.split('\n').forEach(l=>{const m=l.trim().match(/^([A-Za-z][A-Za-z' -]*?)\s+([^\x00-\x7F].*)$/);if(m&&!words().some(w=>w.w===m[1])){S.mywords.push({w:m[1],c:m[2],x:''});ALLW=null;n++}});save();toast(n?`加入 ${n} 个`:'没有识别到新词，检查格式');if(n)PAGES.voc(el)}};
const pickNew=(nw,n)=>{const g={};nw.forEach(w=>(g[w.g]=g[w.g]||[]).push(w));const o=[],k=Object.values(g);for(let i=0;o.length<n&&k.some(a=>a.length);i++){const a=k[i%k.length];if(a.length)o.push(a.shift())}return o};
function vocRun(el,list){const t0=Date.now();let i=0,ok=0,again=[];list=list.slice();const total=list.length;
  const rate=(w,r)=>{const o=S.voc[w.w],b=o?o.b:0;let nb=r===2?(o?Math.min(7,b+1):4):r===1?Math.max(1,b):0;S.voc[w.w]={b:nb,due:addDays(day(),nb===0?0:nb>=7?120:GAP[nb]),n:(o?.n||0)+1};if(r===2)ok++;else if(r===0&&!w._r)again.push({...w,_r:1});save();i++;show()};
  const show=()=>{if(i>=list.length&&again.length){list=again;again=[];i=0}const w=list[i];if(!w){logIt('V',Math.max(1,(Date.now()-t0)/6e4),'voc','背单词 '+total+' 个');return el.innerHTML=`<h1>完成 ${total} 个</h1><p>一次答对 ${ok} 个。没记住的明天会再出现。</p><a class="btn" href="#today">回到今天</a>`}
    const spell=!w._r&&(w.g==='听力拼写'||(S.voc[w.w]?.b||0)>=3)&&S.voc[w.w];
    el.innerHTML=`<p class="mute">${Math.min(i+1,list.length)} / ${list.length}${w._r?'，再认一次':''}　${w.g}${S.voc[w.w]?'':'　新词'}</p><div class="vcard">${spell?`<div><p style="font-size:24px;margin:0">${esc(w.c)}</p><p>${esc(w.x.replace(new RegExp(w.w.replace(/[^a-z ]/gi,'.'),'ig'),'____'))}</p></div>`:`<div><b>${esc(w.w)}</b><p id="mn" style="visibility:hidden;margin:14px 0 0;font-size:20px">${esc(w.c)}<br><span style="font-size:16px">${esc(w.x)}</span></p></div>`}</div>
    <div class="row" style="margin-top:16px">${spell?'<input id="sp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="听发音，拼出来，按回车" style="width:300px" aria-label="拼写"><button id="ck">检查</button>':'<button id="sh">看释义（空格）</button>'}<button class="alt" id="au">再听发音</button></div><div class="row" id="rt" style="margin-top:14px"></div>`;
    say(w.w);$('#au').onclick=()=>say(w.w,{rate:.85});
    const rates=(d)=>{$('#rt').innerHTML=`<button class="alt" data-r="0">不认识（1）</button><button class="alt" data-r="1">模糊（2）</button><button data-r="2">认识（3）</button>`;$('#rt').onclick=e=>{const r=e.target.dataset.r;if(r!=null)rate(w,+r)}};
    if(spell){const c=()=>{const v=norm($('#sp').value),good=v===norm(w.w);$('#ck').disabled=true;if(good){toast('正确');rate(w,2)}else{$('#rt').innerHTML=`<p class="wrong">正确拼写：${esc(w.w)}</p><button id="nx">继续</button>`;$('#nx').onclick=()=>rate(w,0);$('#nx').focus()}};$('#ck').onclick=c;$('#sp').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();c()}};$('#sp').focus()}
    else $('#sh').onclick=()=>{$('#mn').style.visibility='visible';$('#sh').disabled=true;rates()};
  };
  document.onkeydown=e=>{if(!location.hash.startsWith('#voc'))return document.onkeydown=null;if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key===' '&&$('#sh')&&!$('#sh').disabled){e.preventDefault();$('#sh').click()}else if('123'.includes(e.key)&&$('#rt [data-r]'))$(`#rt [data-r="${e.key-1}"]`).click()};
  show()}
