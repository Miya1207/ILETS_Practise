// 口语：课程、故事本、录音、考场
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
// iPhone 和 iPad 上录音与语音识别会抢麦克风，优先保证录音
const SR=IOS?null:window.SpeechRecognition||window.webkitSpeechRecognition;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let MIC=null;
// 一次录音：返回 stop()，结果含音频地址、文字、时长、停顿
async function startRec(onText){
  const st=await navigator.mediaDevices.getUserMedia({audio:true});const ctx=new (window.AudioContext||window.webkitAudioContext)(),an=ctx.createAnalyser();an.fftSize=1024;if(ctx.state==='suspended')ctx.resume().catch(()=>{});ctx.createMediaStreamSource(st).connect(an);
  const mr=new MediaRecorder(st),ch=[];mr.ondataavailable=e=>ch.push(e.data);mr.start();const t0=Date.now(),lv=[],buf=new Float32Array(1024);
  const iv=setInterval(()=>{an.getFloatTimeDomainData(buf);let s=0;for(const v of buf)s+=v*v;lv.push(Math.sqrt(s/1024))},50);
  let txt='',live=true,rc=null;if(SR){rc=new SR();rc.lang='en-GB';rc.continuous=true;rc.interimResults=true;rc.onresult=e=>{let i='';for(let k=e.resultIndex;k<e.results.length;k++){const r=e.results[k];if(r.isFinal)txt+=r[0].transcript.trim()+'. ';else i+=r[0].transcript}onText&&onText(txt+i)};rc.onerror=()=>{};rc.onend=()=>{if(live)try{rc.start()}catch(e){}};try{rc.start()}catch(e){}}
  const o={stop(){return MIC===o?(MIC=null,new Promise(res=>{live=false;try{rc&&rc.stop()}catch(e){}clearInterval(iv);mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());ctx.close();const sec=(Date.now()-t0)/1000,sorted=lv.slice().sort((a,b)=>a-b),th=Math.max(.006,(sorted[Math.floor(sorted.length*.9)]||0)*.12);
    let run=0,pauses=0,longest=0,begun=false,sil=0;lv.forEach(v=>{if(v<th){run++;if(begun)sil++}else{if(begun&&run>=40)pauses++;if(begun)longest=Math.max(longest,run);run=0;begun=true}});
    setTimeout(()=>{const w=(txt.match(/[a-z']+/gi)||[]).length;res({url:URL.createObjectURL(new Blob(ch,{type:mr.mimeType})),text:txt.trim(),sec,words:w,wpm:w?Math.round(w/sec*60):0,pauses,longest:longest*.05,silence:lv.length?sil/lv.length:0,um:(txt.match(/\b(um|uh|er|erm|hmm)\b/gi)||[]).length})},500)};mr.stop()})):Promise.resolve(null)}};
  MIC=o;return o}
const micErr=e=>toast(e.name==='NotAllowedError'?'麦克风没有授权：点地址栏左边的图标，允许麦克风':'没有找到可用的麦克风');
const stats=r=>`<p>说了 <b>${Math.round(r.sec)}</b> 秒${r.words?`，约 ${r.words} 词，每分钟 ${r.wpm} 词`:''}；超过 2 秒的停顿 <b class="${r.pauses>2?'hotc':'okc'}">${r.pauses}</b> 次，最长 ${r.longest.toFixed(1)} 秒${r.um?`；um / er ${r.um} 次`:''}。</p>`;
// 单题录音框
function recorder(el,{act,q,limit,onDone}){el.innerHTML=`<h2>录音</h2>${q?`<p>${esc(q)}</p>`:''}<div class="row"><button class="b">开始录音</button><span class="s"></span></div><p class="live mute"></p><div class="o"></div>`;let r=null,iv,t=0;const b=$('.b',el),s=$('.s',el);
  const stop=async()=>{clearInterval(iv);b.disabled=true;const x=await r.stop();r=null;b.disabled=false;b.textContent='再录一次';s.textContent='';if(!x)return;$('.o',el).insertAdjacentHTML('afterbegin',`<div class="note">${stats(x)}<audio controls src="${x.url}"></audio>${x.text?`<p>${esc(x.text)}</p>`:''}</div>`);onDone&&onDone(x)};
  b.onclick=async()=>{if(r)return stop();try{r=await startRec(x=>$('.live',el).textContent=x)}catch(e){return micErr(e)}t=0;b.textContent='停止';s.innerHTML='<i class="rec"></i> <b>00:00</b>';iv=setInterval(()=>{t++;const c=$('b',s);if(c)c.textContent=fmt(t);if(limit&&t>=limit)stop();if(!el.isConnected){clearInterval(iv);r&&r.stop()}},1000)}}
const STN=['一个影响过你的人','一次失败后成功','一趟旅行','一件用了很久的东西','一个常去的地方','一次和别人合作','一次做实验或做项目','一本书、片子或网站'];
const storyHTML=()=>`<h2>故事本</h2><p>每个故事只写关键词，不写句子。写完后，下面会告诉你每张题卡能用哪个故事。</p>${STN.map((n,i)=>`<label for="sy${i}"><b>${n}</b></label><textarea id="sy${i}" rows="2" placeholder="时间、地点、人物、发生了什么、一个细节、感受">${esc(S.stories[i]||'')}</textarea>`).join('')}`;
const bindStory=el=>STN.forEach((_,i)=>{const t=$('#sy'+i,el);if(t)t.oninput=()=>{S.stories[i]=t.value;save()}});
const fitStory=c=>({人物:[0],经历:[1,2,5,6],地点:[4,2],物品:[3],媒体:[7,0],计划:[1,6]}[c]||[]).map(i=>i+1);
PAGES.speaking=(el,a)=>{const cur=SP.steps.find(s=>s.id===a[0]);if(cur)return stepPage(el,cur,SP.steps,'speaking','S');
  el.innerHTML=`<h1>口语：先开口，再说好</h1><p>八级课程先解决卡顿和没话说，再练展开和发音。录音只留在这个页面，刷新就清除，想保留请点播放器的下载。</p>${stepBar(SP.steps,'speaking')}
  <div class="row"><a class="btn" href="#talk">和 AI 对话</a><a class="btn" href="#speak/p1">Part 1 随机</a><a class="btn" href="#speak/p2">Part 2 题卡</a><a class="btn" href="#speak/p3">Part 3 讨论</a><a class="btn alt" href="#speak/mock">完整模拟</a><a class="btn alt" href="#fluency">同题三遍</a><a class="btn alt" href="#sound">辨音训练</a><a class="btn alt" href="#aloud">朗读检测</a></div>
  <div class="note"><p>手机适合练 Part 1、辨音和听自己的录音；要自动转文字，建议用电脑上的 <b>Edge</b> 浏览器：自带自然的英式朗读，也能把你说的话转成文字。Chrome 的语音转文字在部分网络下用不了，但录音、计时和停顿统计不受影响。</p></div>
  <details><summary>我的八个故事</summary>${storyHTML()}</details>
  <h2>Part 2 题卡，${SP.p2.length} 张</h2><p class="small mute">这些是按常见方向写的原创题卡。当季回忆题请在六月初查，然后用同样的方法套故事。</p>${[...new Set(SP.p2.map(c=>c[0]))].map(k=>`<details><summary>${k}类<span class="mute">　优先用第 ${fitStory(k).join('、')} 个故事</span></summary><ul class="list">${SP.p2.map((c,i)=>c[0]===k?`<li><span>${esc(c[1])}</span><a class="btn alt" href="#speak/p2/${i}">练</a></li>`:'').join('')}</ul></details>`).join('')}
  <h2>Part 1 话题，${SP.p1.length} 个</h2><ul class="list">${SP.p1.map((c,i)=>`<li><details style="border:0;flex:1"><summary style="padding:4px 0">${c[0]}</summary><ul>${c[1].map(q=>`<li>${esc(q)}</li>`).join('')}</ul></details><a class="btn alt" href="#speak/p1/${i}">练</a></li>`).join('')}</ul>
  <h2>批改记录</h2>${S.grades.filter(g=>g.sk==='S').slice().reverse().map(g=>`<details><summary>${g.d}　${esc(g.title)}　${g.band||''}</summary><pre>${esc(g.text)}</pre></details>`).join('')||'<p class="mute">还没有。完成一次练习并保存批改后会出现在这里。</p>'}`;bindStory(el)};
const cardHTML=c=>`<div class="card"><p><b>${esc(c[1])}</b></p><p>You should say:</p><ul>${c[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p style="margin:0">${esc(c[3])}</p></div>`;
PAGES.speak=(el,a)=>{const m=a[0]||'mock',i=a[1]!=null?+a[1]:null;const t1=i!=null&&m==='p1'?[SP.p1[i]]:shuffle(SP.p1.slice(3)).slice(0,2),card=SP.p2[i!=null&&m==='p2'?i:Math.floor(Math.random()*SP.p2.length)];
  let Q=[];const P1=()=>(i==null?[SP.p1[Math.floor(Math.random()*3)],...t1]:t1).flatMap(t=>t[1].map(q=>({p:1,q})));
  if(m==='p1')Q=P1();if(m==='p2')Q=[{p:2,c:card,q:card[1]}];if(m==='p3')Q=card[4].map(q=>({p:3,q}));if(m==='mock')Q=[...P1().filter((_,k)=>k%4!==3),{p:2,c:card,q:card[1]},...card[4].map(q=>({p:3,q}))];
  const name={p1:'Part 1',p2:'Part 2',p3:'Part 3',mock:'口语完整模拟'}[m];
  el.innerHTML=`<h1>${name}</h1><p>${{p1:'考官逐题提问，每题答三句左右，说完点“下一题”。',p2:'一分钟准备，可以写关键词，然后说满两分钟，到时间自动停。',p3:'围绕“'+esc(card[1])+'”的讨论，每题至少四句。',mock:'从 Part 1 到 Part 3 连续进行，约 12 分钟。中途不重来，听不清可以点“再听一遍”。'}[m]}</p><div class="row"><button id="go">开始，允许麦克风</button></div><div id="bx"></div>`;
  $('#go').onclick=()=>sit(el,Q,name,m)};
async function sit(el,Q,name,m){let k=-1,rec=null,t0=Date.now(),used=0,iv,busy=false;const R=[];el.innerHTML=`<div class="row" style="justify-content:space-between"><b>${name}</b><span id="pp" class="mute"></span></div><div id="bx" style="margin-top:20px"></div>`;const bx=$('#bx');
  const live=()=>bx.isConnected;
  const answer=async(lim)=>{try{rec=await startRec(x=>{const l=$('#lv');if(l)l.textContent=x})}catch(e){micErr(e);rec=null}let t=0;clearInterval(iv);iv=setInterval(()=>{if(!live()){clearInterval(iv);rec&&rec.stop();speechSynthesis?.cancel();return}t++;const c=$('#ct');if(c)c.textContent=fmt(t);if(lim&&t>=lim)next()},1000)};
  const next=async()=>{if(busy)return;busy=true;clearInterval(iv);if(rec){const r=await rec.stop();if(r){R.push({...Q[k],...r});used+=r.sec}rec=null}busy=false;if(++k>=Q.length)return end();ask()};
  const ask=async()=>{const q=Q[k];$('#pp').textContent=`Part ${q.p}，第 ${k+1} / ${Q.length} 题`;
    if(q.p===2){bx.innerHTML=`${cardHTML(q.c)}<h2>准备 <span id="ct">01:00</span></h2><p class="mute">可以用第 ${fitStory(q.c[0]).join('、')} 个故事${fitStory(q.c[0]).map(n=>S.stories[n-1]?`：${esc(S.stories[n-1])}`:'').join('')}</p><textarea id="nt" rows="4" placeholder="只写关键词" aria-label="笔记"></textarea><button id="sk">提前开始说</button>`;let t=60;const go=()=>{clearInterval(iv);const n=$('#nt').value;bx.innerHTML=`${cardHTML(q.c)}<pre>${esc(n)}</pre><h2><i class="rec"></i> <span id="ct">00:00</span> / 02:00</h2><p id="lv" class="mute"></p><button id="nx">说完了</button>`;$('#nx').onclick=next;answer(120)};
      clearInterval(iv);iv=setInterval(()=>{if(!live())return clearInterval(iv);t--;$('#ct').textContent=fmt(t);if(t<=0)go()},1000);$('#sk').onclick=go;return}
    bx.innerHTML=`<div class="card"><p style="font-size:24px;margin:0;line-height:1.4">${esc(q.q)}</p></div><h2 id="hh">请听题</h2><p id="lv" class="mute"></p><div class="row"><button id="nx" disabled>下一题</button><button class="alt" id="ag">再听一遍</button></div>`;
    $('#nx').onclick=next;const my=k;$('#ag').onclick=async()=>{rec&&(await rec.stop(),rec=null);clearInterval(iv);await say(q.q);if(my===k)begin()};
    const begin=()=>{if(!live()||my!==k)return;$('#hh').innerHTML='<i class="rec"></i> <span id="ct">00:00</span>';$('#nx').disabled=false;answer(q.p===1?45:90)};await say(q.q);begin()};
  const end=()=>{logIt('S',Math.max(3,(Date.now()-t0)/6e4),m==='mock'?'mockS':m,name);const ci=Q.findIndex(q=>q.c),cx=ci>=0?SP.p2.indexOf(Q[ci].c):-1;if(cx>=0)markCard(cx);const tot=R.reduce((a,r)=>a+r.sec,0),pa=R.reduce((a,r)=>a+r.pauses,0),has=R.some(r=>r.text);
    $('#pp').textContent='完成';bx.innerHTML=`<h1>说了 ${fmt(tot)}，长停顿 ${pa} 次</h1>${cx>=0?`<p><a class="btn" href="#fluency/${cx}">趁热同题再说三遍</a>　同一题重复说，比马上换新题更能练出流利度。</p>`:''}<p>先自己听一遍，再看批改。重点听：哪一题只说了一句？哪里停住了？</p>${R.map((r,i)=>`<div class="note"><b>Part ${r.p}　${esc(r.q)}</b>${stats(r)}<audio controls src="${r.url}"></audio><textarea rows="3" data-i="${i}" aria-label="文字稿" placeholder="${has?'':IOS?'点这里，用键盘右下角的麦克风把刚才的话再说一遍，再去批改':'这个浏览器没有转出文字。可以边听边打出来，再去批改'}">${esc(r.text)}</textarea></div>`).join('')}<div id="gp"></div><p style="margin-top:20px"><a class="btn alt" href="#speaking">返回口语</a></p>`;
    $$('textarea[data-i]',bx).forEach(t=>t.oninput=()=>R[t.dataset.i].text=t.value);
    gradePanel($('#gp'),{sk:'S',id:m+Date.now(),title:name+(Q[0].c?'：'+Q[0].q:''),prompt:()=>`你是严格的雅思口语考官和老师。下面是语音转写的回答，标点和个别词可能转错，请不要因为标点扣分。学生背景：六级 620，弱项是没话说、开口卡顿、发音没把握，目标 6.5 分。\n\n${R.map(r=>`[Part ${r.p}] 问：${r.q}\n答（${Math.round(r.sec)} 秒${r.wpm?'，每分钟 '+r.wpm+' 词':''}，超过 2 秒的停顿 ${r.pauses} 次）：${r.text}`).join('\n\n')}\n\n请用中文回答：\n1. 流利与连贯、词汇、语法分别给分并说明依据（发音无法从文字判断，请注明）。\n2. 语法和搭配错误：原句 → 改正 → 为什么。\n3. 哪几题内容太短或跑题，教我怎样再展开两句，给出具体例子，保留我自己的内容。\n4. 三个可以马上用上的地道说法。\n5. 选一题写一个 7 分示范，用口语，不用书面大词。\n最后单独一行写：BAND: 总分数字`})};
  next()}
PAGES.fluency=(el,a)=>{const ci=a&&a[0]!=null?+a[0]:Math.floor(Math.random()*SP.p2.length),c=SP.p2[ci],L=[120,90,60];let n=0;const R=[],t0=Date.now();el.innerHTML=`<h1>同一个故事说三遍</h1><p>2 分钟、1 分 30 秒、1 分钟。内容不变，时间越来越短，说到后面会越来越顺。</p>${cardHTML(c)}<div id="rx"></div><div id="cmp"></div>`;
  const go=()=>{recorder($('#rx'),{q:`第 ${n+1} 遍，${fmt(L[n])}`,limit:L[n],onDone:r=>{R.push(r);n++;$('#cmp').innerHTML=`<table><tr><th>遍数</th><th>时长</th><th>每分钟词数</th><th>长停顿</th></tr>${R.map((r,i)=>`<tr><td>${i+1}</td><td>${Math.round(r.sec)} 秒</td><td>${r.wpm||'—'}</td><td>${r.pauses}</td></tr>`).join('')}</table><div class="row" style="margin-top:14px">${n<3?'<button id="n2">下一遍</button>':'<a class="btn" href="#today">完成</a>'}</div>`;if(n<3)$('#n2').onclick=go;else{logIt('S',(Date.now()-t0)/6e4,'flu','同题三遍');markCard(ci)}}})};go()};

// 同一张题卡隔天、隔周再说：记录每张卡练过的日期
function markCard(i){const a=S.sp2[i]=S.sp2[i]||[];if(!a.includes(day()))a.push(day());save()}
function cardDue(){return Object.entries(S.sp2).filter(([i,a])=>a.length<3&&diffDays(a[a.length-1],day())>=(a.length===1?1:6)).sort((x,y)=>x[1][x[1].length-1]<y[1][y[1].length-1]?-1:1).map(([i,a])=>[+i,a.length])}
