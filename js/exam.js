// 听读考场：整套模拟与单篇练习
const setById=id=>LISTEN.find(x=>x.id===id)||READ.find(x=>x.id===id)||S.custom.find(x=>x.id===id);
const isL=s=>s.kind?s.kind==='L':s.id[0]==='L';
const partNums=p=>p.groups.flatMap(g=>g.t==='gap'?[...g.html.matchAll(/\{\{(\d+)\}\}/g)].map(m=>+m[1]):g.t==='mc2'?g.n:g.q.map(q=>q.n));
const norm=x=>String(x||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[£$,]/g,'').replace(/[.。]+$/,'').replace(/\s+/g,' ').trim();
function isRight(p,n,v){const g=p.groups.find(g=>g.t==='mc2'&&g.n.includes(n));if(g)return !!v&&g.n.map(k=>p.ans[k]).includes(v);return p.ans[n].split('|').some(a=>norm(a)===norm(v))}
const qType=(p,n)=>{const g=p.groups.find(g=>g.t==='gap'?g.html.includes('{{'+n+'}}'):g.t==='mc2'?g.n.includes(n):g.q.some(q=>q.n===n));return g.map?'地图':g.t==='gap'?'填空':g.t==='mc'?'单选':g.t==='mc2'?'多选':g.t==='tf'?(g.k==='TFNG'?'事实判断':'观点判断'):/heading/i.test(g.ins)?'标题匹配':'匹配'};
const MAPS={
fen:`<svg class="chart" viewBox="0 0 520 380" role="img" aria-label="自然保护区地图"><rect x="1" y="1" width="518" height="378" fill="none" stroke="currentColor"/><path d="M0 42C120 20 260 62 520 34V8H0z" fill="#8fc7dc"/><text x="20" y="28" font-size="13" style="fill:#10323f">River</text><ellipse cx="260" cy="165" rx="78" ry="58" fill="#8fc7dc"/><text x="243" y="170" font-size="14" style="fill:#10323f">Lake</text><g fill="none" stroke="currentColor" stroke-dasharray="6 5"><path d="M260 330V278M60 278H462M170 278C150 210 165 120 215 92L262 62"/><path d="M350 278C375 220 365 130 300 92"/></g><path d="M262 60V12M274 60V12" stroke="currentColor" stroke-width="3"/><text x="284" y="30" font-size="12">Footbridge</text><rect x="205" y="255" width="110" height="26" fill="var(--main)"/><text x="215" y="273" font-size="13" style="fill:#fff">Visitor centre</text><rect x="210" y="330" width="100" height="34" fill="none" stroke="currentColor"/><text x="228" y="352" font-size="13">Car park</text>${[['A',240,82],['B',478,300],['C',44,300],['D',345,350],['E',440,75],['F',150,165],['G',390,165],['H',85,75]].map(([l,x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><text x="${x}" y="${y+5}" font-size="15" font-weight="700" text-anchor="middle">${l}</text>`).join('')}<text x="488" y="370" font-size="13">N ↑</text></svg>`,
park:`<svg class="chart" viewBox="0 0 520 400" role="img" aria-label="体育公园地图"><rect x="1" y="1" width="518" height="398" fill="none" stroke="currentColor"/><g fill="none" stroke="currentColor" stroke-width="10" opacity=".25"><path d="M260 385V70M40 215H480"/></g><circle cx="260" cy="215" r="24" fill="#8fc7dc" stroke="currentColor"/><text x="292" y="246" font-size="13">The Circle</text><text x="270" y="305" font-size="13">The Avenue</text><text x="222" y="395" font-size="12">Main entrance</text>${[['A',478,190],['B',260,42],['C',38,185],['D',195,130],['E',335,350],['F',345,185],['G',420,320],['H',185,350]].map(([l,x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><text x="${x}" y="${y+5}" font-size="15" font-weight="700" text-anchor="middle">${l}</text>`).join('')}<text x="480" y="390" font-size="13">N ↑</text></svg>`};
const optKeys=g=>Object.keys(g.opts);
const TF={TFNG:[['T','TRUE'],['F','FALSE'],['NG','NOT GIVEN']],YNNG:[['Y','YES'],['N','NO'],['NG','NOT GIVEN']]};
const selH=(g,n)=>`<select class="sel" data-n="${n}" aria-label="Question ${n}"><option value=""></option>${optKeys(g).map(k=>`<option>${k}</option>`).join('')}</select>`;
const ABC='ABCDEFG';
function groupHTML(g){const r=g.n||(g.q&&g.q.map(q=>q.n))||partNums({groups:[g]});let h=`<h3 style="margin-top:30px">Questions ${r[0]}–${r[r.length-1]}</h3><p class="ins">${esc(g.ins)}</p>`;
  const gap=(n,f)=>`<span class="gapw"><span class="num" id="q${n}">${n}</span>${f}</span>`;
  if(g.t==='gap')return h+`<div class="box">`+g.html.replace(/\{\{(\d+)\}\}/g,(_,n)=>gap(n,`<input class="gap" data-n="${n}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Question ${n}">`))+'</div>';
  if(g.t==='mc')return h+g.q.map(q=>`<div class="q" id="q${q.n}"><div class="s"><span class="num">${q.n}</span><b>${esc(q.s)}</b></div>${q.o.map((o,i)=>`<label class="opt"><input type="radio" name="r${q.n}" data-n="${q.n}" value="${ABC[i]}"><span><b>${ABC[i]}</b>　${esc(o)}</span></label>`).join('')}</div>`).join('');
  if(g.t==='mc2')return h+`<div class="q" id="q${g.n[0]}"><div class="s" id="q${g.n[1]}"><span class="num">${g.n.join('–')}</span><b>${esc(g.s)}</b></div>${g.o.map((o,i)=>`<label class="opt"><input type="checkbox" data-m="${g.n.join()}" value="${ABC[i]}"><span><b>${ABC[i]}</b>　${esc(o)}</span></label>`).join('')}</div>`;
  if(g.t==='tf')return h+`<p class="small mute">${g.k==='TFNG'?'TRUE：与文章信息一致　FALSE：与文章信息矛盾　NOT GIVEN：文章没有提到':'YES：与作者观点一致　NO：与作者观点矛盾　NOT GIVEN：无法判断作者看法'}</p>`+g.q.map(q=>`<div class="q" id="q${q.n}"><div class="s"><span class="num">${q.n}</span><b>${esc(q.s)}</b></div><div class="row">${TF[g.k].map(([v,t])=>`<label class="opt"><input type="radio" name="r${q.n}" data-n="${q.n}" value="${v}"><span>${t}</span></label>`).join('')}</div></div>`).join('');
  if(g.map)h+=MAPS[g.map]||'';
  const list=optKeys(g).some(k=>g.opts[k])?`<div class="box">${optKeys(g).map(k=>`<div><b>${k}</b>　${esc(g.opts[k])}</div>`).join('')}</div>`:'';
  if(g.html)return h+list+`<div class="box">`+g.html.replace(/\{\{(\d+)\}\}/g,(_,n)=>gap(n,selH(g,n)))+'</div>';
  return h+list+g.q.map(q=>`<div class="q s" id="q${q.n}" style="display:flex;gap:9px;align-items:center"><span class="num">${q.n}</span><span style="flex:1">${esc(q.s)}</span>${selH(g,q.n)}</div>`).join('');
}
const passHTML=p=>`<h2>${esc(p.title)}</h2>`+p.paras.map((t,i)=>`<p>${p.letters?`<span class="pl">${ABC[i]||'H'}</span>`:''}${esc(t)}</p>`).join('');
let X=null; // 当前考场
function stopExam(){if(!X)return;clearInterval(X.iv);X.au&&X.au.pause();window.speechSynthesis&&speechSynthesis.cancel();document.body.classList.remove('exam');$('#pop')?.remove();document.removeEventListener('selectionchange',onSel);X=null}
PAGES.exam=(el,a)=>{const s=setById(a[0]);if(!s)return el.innerHTML='<p>没有找到这套题。</p>';
  const one=a[1]!=null?+a[1]:null,mock=one==null,lis=isL(s);
  const parts=one==null?s.parts:[s.parts[one]];
  const mins=lis?(mock?32:null):(mock?60:20);
  el.innerHTML=`<h1>${esc(s.name)}${one==null?'':'　第 '+(one+1)+(lis?' 部分':' 篇')}</h1>
  <p>${lis?(mock?'四个部分连续播放，录音只放一遍，不能暂停，结束后有 2 分钟检查。请戴好耳机，留出 32 分钟。':'单独练习一个部分，可以暂停和重听。建议第一遍不暂停。'):(mock?'三篇文章共 40 题，60 分钟，时间到自动交卷。':'一篇文章，限时 20 分钟。')}</p>
  <ul>${lis&&!mock?'<li><b>先预测再听</b>：开始后花 30 秒看题，想好每个空是数字、人名还是名词，再按播放</li>':''}<li>选中文章或题目里的文字，可以高亮或加笔记</li><li>底部题号可以跳转，“标记”会把题号变黄，方便回头检查</li><li>答案实时保存在本机，中途刷新可以继续</li></ul>
  <div class="row">${lis?'<button class="alt" id="snd">试音</button>':''}<button id="go">开始</button>${S.sess[a.join('/')]?'<button class="alt" id="res">继续上次</button>':''}</div>`;
  if(lis)$('#snd').onclick=()=>{const u=new Audio(s.kind?'':'audio/d.mp3');u.play().catch(()=>say('This is a sound check.'));setTimeout(()=>u.pause(),4500)};
  $('#go').onclick=()=>runExam(el,s,parts,{mock,lis,mins,key:a.join('/'),one});
  if($('#res'))$('#res').onclick=()=>runExam(el,s,parts,{mock,lis,mins,key:a.join('/'),one,old:S.sess[a.join('/')]});
};
function runExam(el,s,parts,o){
  stopExam();document.body.classList.add('exam');
  X={s,parts,...o,A:o.old?.A||{},F:o.old?.F||{},cur:0,used:o.old?.used||0,left:o.old?.left??(o.mins?o.mins*60:null)};
  el.innerHTML=`<div class="xbar"><b>${esc(s.name)}</b><span id="xs" class="small"></span><span class="clock" id="clk"></span>${o.lis?'':'<button id="tg" class="only-m">看题目</button>'}<button id="fz">字号</button><button id="quit">退出</button><button class="go" id="sub">交卷</button></div>
  <div style="flex:1;min-height:0;display:flex;flex-direction:column">${parts.map((p,i)=>`<div class="xmain ${o.lis?'one':''}" data-p="${i}" ${i?'hidden':''} style="${i?'display:none':''}">${o.lis?'':`<div class="pane pass" tabindex="0">${passHTML(p)}</div>`}<div class="pane qs" tabindex="0">${o.lis?`<h2 style="margin-top:0">Part ${(o.one??i)+1}</h2>${o.mock?'':`<audio controls style="width:100%"></audio>`}`:''}${p.groups.map(groupHTML).join('')}</div></div>`).join('')}</div>
  <div class="xnav"><button id="flag" title="标记当前题" style="padding:0 12px">标记</button>${parts.map((p,i)=>`<span class="pt"><b data-go="${i}">${o.lis?'Part ':'Passage '}${(o.one??i)+1}</b>${partNums(p).map(n=>`<button data-q="${n}" data-pi="${i}">${n}</button>`).join('')}</span>`).join('')}</div>`;
  const pop=document.createElement('div');pop.id='pop';pop.innerHTML='<button data-h="1">高亮</button><button data-h="2">笔记</button><button data-h="0">清除</button>';document.body.append(pop);
  pop.onpointerdown=e=>{e.preventDefault();const h=e.target.dataset.h;if(h!=null)mark(+h)};document.addEventListener('selectionchange',onSel);
  // 恢复答案
  for(const n in X.A){const v=X.A[n];$$(`[data-n="${n}"]`,el).forEach(e=>e.type==='radio'?e.checked=e.value===v:e.value=v)}
  $$('[data-m]',el).forEach(e=>{e.checked=e.dataset.m.split(',').some(n=>X.A[n]===e.value)});
  el.oninput=e=>{const t=e.target;if(t.dataset.m){const ns=t.dataset.m.split(','),c=$$(`[data-m="${t.dataset.m}"]:checked`,el).map(x=>x.value);if(c.length>ns.length){t.checked=false;return toast('最多选 '+ns.length+' 个')}ns.forEach((n,i)=>X.A[n]=c[i]||'');focusQ(+ns[0])}else if(t.dataset.n){X.A[t.dataset.n]=t.value;focusQ(+t.dataset.n)}paint();persist()};
  el.onfocusin=e=>{const n=e.target.dataset?.n;if(n)focusQ(+n)};
  $$('[data-q]',el).forEach(b=>b.onclick=()=>{X.view(true);show(+b.dataset.pi);focusQ(+b.dataset.q);$('#q'+b.dataset.q)?.scrollIntoView({block:'center'})});
  $$('[data-go]',el).forEach(b=>b.onclick=()=>show(+b.dataset.go));
  $('#flag').onclick=()=>{if(X.q){X.F[X.q]=!X.F[X.q];paint();persist()}};
  const view=q=>{document.body.classList.toggle('vq',q);if($('#tg'))$('#tg').textContent=q?'看文章':'看题目'};X.view=view;view(false);if($('#tg'))$('#tg').onclick=()=>view(!document.body.classList.contains('vq'));
  $('#fz').onclick=()=>$$('.pane',el).forEach(p=>p.classList.toggle('big'));
  $('#sub').onclick=e=>{const empty=parts.flatMap(partNums).filter(n=>!X.A[n]).length;if(e.target.dataset.ok||!empty)return finish(el);e.target.dataset.ok=1;e.target.textContent=`还有 ${empty} 题没答，确认交卷`;setTimeout(()=>{e.target.textContent='交卷';delete e.target.dataset.ok},4000)};
  $('#quit').onclick=()=>{persist();const k=X.lis?'listen':'mock';stopExam();location.hash=k};
  show(0);focusQ(partNums(parts[0])[0]);paint();$('#clk').textContent=fmt(X.left??X.used);
  X.iv=setInterval(()=>{X.used++;if(X.left!=null&&(!X.lis||!X.mock)){X.left--;if(X.left<=0)return finish(el)}if(X.tail!=null){X.tail--;if(X.tail<=0)return finish(el)}
    const c=$('#clk');const v=X.tail??(X.lis&&X.mock?null:X.left);c.textContent=v!=null?fmt(v):fmt(X.used);c.classList.toggle('low',v!=null&&v<=300);if(X.used%5===0)persist()},1000);
  if(o.lis){if(o.mock)playMock(el,o.old);else{const au=$('audio',el);if(parts[0].f)au.src='audio/'+parts[0].f+'.mp3';else{au.outerHTML='<button id="tts">播放录音（浏览器朗读）</button>';$('#tts').onclick=()=>readScript(parts[0].script)}X.au=au}}
}
async function readScript(sc){const me=X;const v={};let k=0;for(const[w,t]of sc){if(X!==me||!X)return;if(!(w in v))v[w]=k++;await say(t,{voice:v[w]});await new Promise(r=>setTimeout(r,250))}}
function playMock(el,old){const au=X.au=new Audio();let i=old?.pi||0;const me=X;
  const load=(t=0)=>{show(i);X.pi=i;$('#xs').textContent='正在播放 Part '+(i+1);au.src='audio/'+X.parts[i].f+'.mp3';au.currentTime=t;au.play().catch(()=>{$('#xs').innerHTML='<button id="pl">点这里开始播放</button>';$('#pl').onclick=()=>{au.play();$('#xs').textContent='正在播放 Part '+(i+1)}})};
  au.onended=()=>{if(X!==me)return;if(++i<X.parts.length)load();else{$('#xs').textContent='检查时间';X.tail=120}};load(old?.at||0)}
function persist(){if(!X)return;S.sess[X.key]={A:X.A,F:X.F,used:X.used,left:X.left,pi:X.pi,at:X.mock&&X.au?X.au.currentTime:0};save()}
function show(i){X.cur=i;$$('.xnav .pt').forEach((p,k)=>p.classList.toggle('cur',k===i));$$('.xmain').forEach((m,k)=>{m.hidden=k!==i;m.style.display=k===i?'':'none'});const p=X.parts[i];if(!partNums(p).includes(X.q))X.q=partNums(p)[0];paint()}
function focusQ(n){X.q=n;paint()}
function paint(){$$('.xnav [data-q]').forEach(b=>{const n=b.dataset.q;b.className=(X.A[n]?'a ':'')+(X.F[n]?'f ':'')+(X.q==n?'c':'')});$('#flag').textContent=X.F[X.q]?`取消标记 ${X.q}`:`标记 ${X.q}`}
function onSel(){const p=$('#pop'),s=getSelection();if(!p)return;if(!s.rangeCount||s.isCollapsed||!s.anchorNode?.parentElement?.closest('.pane')||s.anchorNode.parentElement.closest('input,select'))return p.style.display='none';const r=s.getRangeAt(0).getBoundingClientRect();p.style.display='flex';p.style.left=Math.max(6,Math.min(innerWidth-210,r.left+r.width/2-95))+'px';p.style.top=(r.top>60?r.top-48:r.bottom+8)+'px'}
function mark(h){const s=getSelection();if(!s.rangeCount)return;const r=s.getRangeAt(0),root=s.anchorNode.parentElement.closest('.pane');
  if(h===0){$$('mark',root).forEach(m=>{if(r.intersectsNode(m)){m.replaceWith(...m.childNodes)}});root.normalize();s.removeAllRanges();return}
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())if(r.intersectsNode(w.currentNode)&&!w.currentNode.parentElement.closest('select,mark'))ns.push(w.currentNode);
  const ms=[];for(let n of ns){let a=n===r.startContainer?r.startOffset:0,b=n===r.endContainer?r.endOffset:n.length;if(a>=b)continue;const x=document.createRange();x.setStart(n,a);x.setEnd(n,b);const m=document.createElement('mark');x.surroundContents(m);ms.push(m)}
  s.removeAllRanges();$('#pop').style.display='none';
  if(h===2&&ms.length){const box=document.createElement('input');box.placeholder='写笔记，回车保存';box.style.cssText='position:fixed;z-index:70;width:260px;left:'+Math.min(innerWidth-270,ms[0].getBoundingClientRect().left)+'px;top:'+(ms[0].getBoundingClientRect().bottom+6)+'px';document.body.append(box);box.focus();const done=()=>{if(box.value)ms.forEach(m=>{m.classList.add('n');m.title=box.value;m.onclick=()=>toast('笔记：'+box.value)});box.remove()};box.onkeydown=e=>{if(e.key==='Enter')box.blur()};box.onblur=done}
}
function finish(el){const{s,parts,A,used,lis,mock,key,one}=X;let ok=0,tot=0;const ty={};const W=[];
  for(const p of parts)for(const n of partNums(p)){tot++;const g=isRight(p,n,A[n]);const t=qType(p,n);ty[t]=ty[t]||[0,0];ty[t][1]++;if(g){ok++;ty[t][0]++}else W.push(n)}
  const band=mock?band40(ok):null;const r={id:'x'+Date.now(),d:day(),set:s.id,name:s.name,one,sk:lis?'L':'R',ok,tot,band,ty,A,min:Math.round(used/60)};
  delete S.sess[key];S.res.push(r);const act=(lis?'L':'R')+':'+s.id+(one==null?'':':'+one);
  logIt(r.sk,Math.max(used/60,1),act,s.name+(one==null?'':' 第'+(one+1)+(lis?'部分':'篇')),band||band40(Math.round(ok/tot*40)));
  stopExam();location.hash='result/'+r.id;
}
PAGES.result=(el,a)=>{const full=v=>({T:'TRUE',F:'FALSE',NG:'NOT GIVEN',Y:'YES',N:'NO'}[v]);const r=S.res.find(x=>x.id===a[0]),s=r&&setById(r.set);if(!s)return el.innerHTML='<p>没有找到这次记录。</p>';
  const lis=r.sk==='L',parts=r.one==null?s.parts:[s.parts[r.one]];
  el.innerHTML=`<h1>${r.ok} / ${r.tot}${r.band?`，约 ${r.band} 分`:''}</h1><p>${esc(r.name)}，用时 ${r.min} 分钟。${r.band?'':`按比例折算约 ${band40(Math.round(r.ok/r.tot*40))} 分，题量小，仅供参考。`}</p>
  <h2>各题型正确率</h2><div class="bars">${Object.entries(r.ty).map(([k,[a,b]])=>`<div class="bar" style="grid-template-columns:76px minmax(0,1fr) 80px"><span>${k}</span><div class="t"><i style="width:${a/b*100}%"></i></div><span>${a} / ${b}</span></div>`).join('')}</div>
  <h2>逐题解析</h2><div class="note"><p>先回${lis?'听':'原文'}找依据，再看解析，然后给每道错题<b>标一个错因</b>。标完后，计划会针对最多的那一类安排练习。</p></div>
  ${parts.map((p,i)=>`<h3>${lis?'Part':'Passage'} ${(r.one??i)+1}　${esc(p.title)}</h3><div class="scroll"><table><tr><th>题</th><th>你的答案</th><th>正确答案</th><th>解析</th><th>错因</th></tr>${partNums(p).map(n=>{const g=isRight(p,n,r.A[n]);return`<tr><td>${n}</td><td class="${g?'right':'wrong'}">${esc((/判断/.test(qType(p,n))&&full(r.A[n]))||r.A[n]||'没答')}</td><td>${esc((/判断/.test(qType(p,n))&&full(p.ans[n]))||p.ans[n].split('|')[0])}</td><td>${esc(p.exp?.[n]||'')}${lis&&!g&&p.f&&evidLine(p,n)>=0?` <button class="alt" style="min-height:34px;padding:2px 10px" data-ev="${i},${n}">回放这句</button>`:''}</td><td>${g?'':`<select class="sel" data-cz="${n}" aria-label="第 ${n} 题错因"><option value="">选择</option>${CAUSE[r.sk].map(c=>`<option ${r.cause?.[n]===c?'selected':''}>${c}</option>`).join('')}</select>`}</td></tr>`}).join('')}</table></div>
  <details><summary>${lis?'录音原文，点句子可以回放':'文章原文'}</summary>${lis?transHTML(p):`<div class="pass">${passHTML(p)}</div>`}</details><details><summary>重新看题目</summary><div class="qs" inert>${p.groups.map(groupHTML).join('')}</div></details>`).join('')}
  <div class="row" style="margin-top:24px"><a class="btn" href="#today">回到今天</a><a class="btn alt" href="#${lis?'listen':'mock'}">继续练习</a></div>`;
  bindTrans(el);el.onchange=e=>{const n=e.target.dataset.cz;if(n){r.cause=r.cause||{};r.cause[n]=e.target.value;if(!e.target.value)delete r.cause[n];save();if(e.target.value)toast(FIX[e.target.value])}};
  const pa=new Audio();el.addEventListener('click',e=>{const v=e.target.dataset.ev;if(!v)return;const[i,n]=v.split(',').map(Number),p=parts[i],t=TR[p.f],k=evidLine(p,n),a=t.l[k][1],b=t.l[k+1]?t.l[k+1][1]:t.d;pa.src='audio/'+p.f+'.mp3';pa.currentTime=a;pa.play().catch(()=>{});pa.ontimeupdate=()=>{if(pa.currentTime>=b-.1||!el.isConnected)pa.pause()}});
};
const transHTML=(p,hide)=>{const t=window.TR?.[p.f];if(!t)return `<div class="tr">${(p.script||[]).map(([w,x])=>`<p><b>${esc(w)}</b>　<span>${esc(x)}</span></p>`).join('')}</div>`;return`<div class="tr ${hide?'hide':''}" data-f="${p.f}"><audio controls src="audio/${p.f}.mp3" preload="none" style="width:100%"></audio>${t.l.map(([w,st,x])=>`<p data-t="${st}"><b>${w==='N'?'旁白':w}</b>　<span>${esc(x)}</span></p>`).join('')}</div>`};
function bindTrans(el){$$('.tr[data-f]',el).forEach(b=>{const au=$('audio',b),ps=$$('p',b);ps.forEach((p,i)=>p.onclick=()=>{au.currentTime=+p.dataset.t;b.dataset.end=b.dataset.single&&ps[i+1]?ps[i+1].dataset.t:'';au.play()});au.ontimeupdate=()=>{const t=au.currentTime;let c=null;for(const p of ps)if(+p.dataset.t<=t+.05)c=p;ps.forEach(p=>p.classList.toggle('on',p===c));if(b.dataset.end&&t>=+b.dataset.end-.12){au.pause();b.dataset.end=''}}})}
