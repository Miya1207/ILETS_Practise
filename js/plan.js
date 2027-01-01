// 自适应计划：根据每天实际练习量、各科得分和距考试的天数，重新安排任务
const SKS=['W','S','L','R','V'];
const INIT={L:7,R:7,W:6,S:5.5};
function est(k){ // 当前水平估计：最近三次整套或批改的平均，没有就用初始假设
  if(k==='V')return null;
  let a=k==='L'||k==='R'?S.res.filter(r=>r.sk===k).slice(-3).map(r=>r.band||band40(Math.round(r.ok/r.tot*40))):S.grades.filter(g=>g.sk===k&&g.band).slice(-3).map(g=>g.band);
  if(k==='L'||k==='R')a=a.concat(S.log.filter(l=>l.sk===k&&l.act?.startsWith('off')&&l.score).slice(-1).map(l=>l.score));
  return a.length?{v:a.reduce((x,y)=>x+y,0)/a.length,real:true}:{v:INIT[k],real:false};
}
const minsSince=(n,k,off=0)=>{const a=addDays(day(),-n-off+1),b=addDays(day(),-off);return S.log.filter(l=>l.d>=a&&l.d<=b&&(!k||l.sk===k)).reduce((x,l)=>x+l.min,0)};
const doneN=(k,re)=>S.log.filter(l=>l.sk===k&&re.test(l.act||'')).length;
function phase(){const left=diffDays(day(),S.set.date),found=WR.steps.slice(0,5).every(s=>S.steps[s.id])&&SP.steps.slice(0,5).every(s=>S.steps[s.id]);
  if(left<=14)return 4;if(left<=50)return 3;if(left<=110||found)return 2;return 1}
const PH={1:{n:'打基础',w:{W:.28,S:.28,V:.17,L:.15,R:.12},t:'写作和口语走完前五级，每天背单词，听读只保持手感'},2:{n:'强化',w:{W:.27,S:.27,L:.18,R:.15,V:.13},t:'整篇写作加重写，口语整段输出，听读按弱题型练'},3:{n:'模考',w:{W:.25,S:.27,L:.2,R:.18,V:.1},t:'每周一套完整模拟，六月补当季口语话题'},4:{n:'冲刺',w:{W:.24,S:.3,L:.2,R:.16,V:.1},t:'不学新东西，只复习错误，保持每天开口'}};
function volume(){const w=minsSince(7),p=minsSince(7,null,7),last=S.log.length?S.log.map(l=>l.d).sort().pop():null,gap=last?diffDays(last,day()):0;
  const act=new Set(S.log.filter(l=>l.d>addDays(day(),-14)).map(l=>l.d)).size,m14=minsSince(14);
  const typical=act?Math.round(m14/act/5)*5:45;
  let mode='normal',why='练习量正常，按标准强度安排。';
  if(!S.log.length){mode='start';why='第一次使用。先做短任务，把各科都碰一遍，系统才知道你的真实水平。'}
  else if(gap>=3){mode='back';why=`已经 ${gap} 天没练，今天先用短任务找回状态，不补以前欠下的。`}
  else if(w<90){mode='light';why=`最近 7 天练了 ${w} 分钟，偏少。任务改成 25 分钟以内的小块，优先写作和口语，听读先放一放。`}
  else if(w>=420){mode='high';why=`最近 7 天练了 ${w} 分钟，量很足。加入整篇写作、重写和整套模拟。`}
  else if(p&&w<p*.6){mode='light';why=`这一周比上一周少了 ${Math.round((1-w/p)*100)}%，先降低难度稳住，不停下来最重要。`}
  return{w,p,gap,typical:Math.max(20,Math.min(typical,240)),mode,why}}
function weights(){const w={...PH[phase()].w},v=volume();for(const k of['L','R','W','S']){const g=S.set.tgt[k]-est(k).v;w[k]*=1+.5*Math.max(0,g)}
  if(v.mode==='light'||v.mode==='back'){w.L*=.6;w.R*=.5}
  const t=SKS.reduce((a,k)=>a+w[k],0);for(const k of SKS)w[k]/=t;return w}
// 弱题型
function weakTypes(k){const m={};S.res.filter(r=>r.sk===k).slice(-6).forEach(r=>{for(const t in r.ty){m[t]=m[t]||[0,0];m[t][0]+=r.ty[t][0];m[t][1]+=r.ty[t][1]}});return Object.entries(m).filter(([,a])=>a[1]>=4).map(([t,a])=>[t,a[0]/a[1]]).sort((a,b)=>a[1]-b[1])}
const usedPart=(id,i)=>S.res.some(r=>r.set===id&&(r.one===i||r.one==null));
const SETS=k=>(k==='L'?LISTEN:READ).concat(S.custom.filter(c=>c.kind===k));
// 每科的候选任务，按推荐顺序
function cands(k,v){const o=[],ph=phase(),small=v.mode==='light'||v.mode==='back'||v.mode==='start';const pi=k=>S.log.filter(l=>l.sk===k).length;
  if(k==='V'){const q=vocQueue(),m=Math.max(5,Math.min(25,Math.round(q.due.length*.15+q.fresh*.4)));o.push({min:m,act:'voc',go:'voc',name:`背单词：复习 ${q.due.length} 个，新词 ${q.fresh} 个`,why:q.why});const u=unscr().length;if(u)o.push({min:5,act:'scr',go:'screen',name:'词库快筛：三页，90 个词',why:`还有 ${u} 个没筛。划掉认识的，只留不认识的来背。`});return o}
  if(k==='W'){const st=WR.steps.find(s=>!S.steps[s.id]);
    const n=pi('W'),g=S.grades.filter(g=>g.sk==='W'),re=g.find(x=>!S.log.some(l=>l.act==='rew:'+x.id)&&diffDays(x.d,day())>=2);
    if(re&&!small)o.push({min:35,act:'rew:'+re.id,go:'write/'+re.id+'/rewrite',name:'重写上次批改过的作文',why:'隔两天不看原文重写，把上次的错误真正改一遍。'});
    if(st)o.push({min:st.min,act:st.id,go:'writing/'+st.id,name:'写作'+st.name.replace(/^第/,'第').replace('　','：'),why:'达标线：'+st.goal});
    const t2=nextT2(),t1=nextT1();
    if(S.steps.w3||S.steps.w5){const a={min:45,act:'T2',loose:1,go:'write/'+t2,name:'限时写一篇 Task 2',why:'40 分钟写作，5 分钟自查，然后批改。'},b={min:25,act:'T1',loose:1,go:'write/'+t1,name:'限时写一篇 Task 1',why:'先写总览句，再写细节。'};n%3===2?o.push(b,a):o.push(a,b)}
    if(S.steps.w3)o.push({min:20,act:'para',go:'write/'+t2+'/para',name:'只写一个主体段',why:'时间少的时候，一段写透比半篇作文有用。'});
    o.push({min:10,act:'ideas',go:'ideas/'+t2,name:'五问找思路：一道题写 4 个论点',why:'专治没思路，写作和口语 Part 3 共用。'});return o}
  if(k==='S'){const cd=cardDue()[0];if(cd)o.push({min:12,act:'flu',go:'fluency/'+cd[0],name:'再说一次老题卡：'+SP.p2[cd[0]][1].replace('Describe ','').slice(0,38),why:`第 ${cd[1]+1} 次说同一张卡。隔几天重复，流利度更容易保留，也更容易用到新题上。`});const st=SP.steps.find(s=>!S.steps[s.id]),n=pi('S');
    if(st)o.push({min:st.min,act:st.id,go:'speaking/'+st.id,name:'口语'+st.name.replace('　','：'),why:'达标线：'+st.goal});
    if(aiOn()&&n%3===1)o.push({min:10,act:'talk',go:'talk',name:'和 AI 对话 10 分钟',why:'练听懂追问、马上接话，这是录音练习练不到的。'});
    const c=[{min:10,act:'p1',go:'speak/p1',name:'Part 1：随机三个话题',why:'每题三句，练到不用想就能开口。'},{min:15,act:'p2',go:'speak/p2',name:'Part 2：抽一张题卡',why:'从八个故事里选一个套上去，说完趁热同题再说一遍。'},{min:15,act:'p3',go:'speak/p3',name:'Part 3：一组讨论题',why:'每题至少四句，带一个对比。'},{min:20,act:'mockS',go:'speak/mock',name:'口语完整模拟',why:'从头到尾不停，结束后批改。'}];
    const r=n%4;if(ph>=3||S.steps.s6)o.push(c[r===3?3:r],...c.filter((_,i)=>i!==r));else o.push(c[n%2],c[1-n%2]);return o}
  if(k==='L'){const n=pi('L');for(const s of SETS('L'))for(let i=0;i<s.parts.length;i++)if(!usedPart(s.id,i)&&!(s.id==='L3'&&ph<3&&!S.custom.length)){o.push({min:12,act:`L:${s.id}:${i}`,go:`exam/${s.id}/${i}`,name:`${s.name}：Part ${i+1}`,why:wk('L')});if(o.length>1)break}
    if((v.mode==='high'||ph>=3)){const f=LISTEN.find(s=>!S.res.some(r=>r.set===s.id));if(f)o.unshift({min:35,act:'L:'+f.id,go:'exam/'+f.id,name:f.name+'：整套',why:'不暂停做完四个部分，练持续专注。'})}
    const done=S.res.filter(r=>r.sk==='L').slice(-1)[0];const sh={min:15,act:'shadow',go:'shadow/'+(done&&!setById(done.set)?.kind?setById(done.set).parts[done.one??0].f:'l1p1'),name:'精听跟读一段',why:'听力和发音一起练：点一句，跟一句。'},di={min:10,act:'dict',go:'dict',name:'听写 10 句',why:'练拼写、数字和连读。'};
    const ct=causeTop('L')[0]?.[0];if(ct==='拼写或单复数')o.unshift({...di,why:'你最近听力最常见的错因是拼写，先补这个。'});else if(ct==='没听清')o.unshift({...sh,why:'你最近听力最常见的错因是没听清，精听最对症。'});else n%3===1?o.unshift(sh):n%3===2?o.unshift(di):0;o.push(sh,di);return o}
  if(k==='R'){for(const s of SETS('R'))for(let i=0;i<s.parts.length;i++)if(!usedPart(s.id,i)&&!(s.id==='R3'&&ph<3&&!S.custom.length))o.push({min:25,act:`R:${s.id}:${i}`,go:`exam/${s.id}/${i}`,name:`${s.name}：第 ${i+1} 篇`,why:wk('R')});
    if(v.mode==='high'||ph>=3){const f=READ.find(s=>!S.res.some(r=>r.set===s.id));if(f)o.unshift({min:70,act:'R:'+f.id,go:'exam/'+f.id,name:f.name+'：整套',why:'60 分钟三篇，练时间分配。'})}
    o.push({min:25,act:'offR',go:'official',name:'官方免费阅读样题一组',why:'做完回来登记分数，计划会跟着调整。'},{min:25,act:'moreR',go:'more',name:'生成一篇新的仿真阅读',why:'自带的题做完了，用 AI 出新题。'});return o}
}
function wk(k){const t=weakTypes(k)[0],c=causeTop(k)[0];if(c&&c[1]>=3)return`你最常见的错因是“${c[0]}”：${FIX[c[0]]}。`;return t&&t[1]<.75?`你在“${t[0]}”题上正确率 ${Math.round(t[1]*100)}%，做的时候重点留意。`:'做完看解析，把错因分成没定位到、词不认识、理解反了三类。'}
function nextT2(){for(let i=0;i<WR.t2.length;i++){const j=(i*7)%WR.t2.length;if(!S.log.some(l=>l.wid==='t'+j)&&!S.grades.some(g=>g.id==='t'+j))return't'+j}return't'+Math.floor(Math.random()*WR.t2.length)}
function nextT1(){const t=WR.t1.find(t=>!S.grades.some(g=>g.id===t.id));return(t||WR.t1[0]).id}
function makeToday(avail){const v=volume(),w=weights(),tasks=[],plan={};let left=avail;
  const done=Object.fromEntries(SKS.map(k=>[k,minsSince(14,k)])),tot=minsSince(14)+avail;
  // 每天都先安排单词
  const pool={};SKS.forEach(k=>pool[k]=cands(k,v));
  const cap=v.mode==='light'||v.mode==='back'||v.mode==='start'?30:90;
  const put=(k,c)=>{tasks.push({...c,sk:k});plan[k]=(plan[k]||0)+c.min;left-=c.min;pool[k]=pool[k].filter(x=>x!==c&&x.act!==c.act&&!x.act.startsWith(c.act+':')&&!c.act.startsWith(x.act+':'))};
  if(avail>=15&&pool.V[0])put('V',{...pool.V[0],min:Math.min(pool.V[0].min,Math.max(5,Math.round(avail*.3)))});
  const sc=pool.V.find(c=>c.act==='scr');if(sc&&avail>=30)put('V',sc);
  const eq=errQueue(),en=eq.due.length+eq.nw.length;if(en&&avail>=30)put('W',{min:Math.max(4,Math.min(8,Math.round(en*.5))),act:'errs',go:'errs',name:`错题卡：${eq.due.length} 张复习，${eq.nw.length} 张新卡`,why:'重点盯 '+eq.f.join('、')+'。'});
  if(avail>=45&&sndMin()<400)put('S',{min:5,act:'sound',go:'sound',name:'辨音训练 24 题',why:'先让耳朵分清，发音和听力一起受益。'});
  for(const d of diagLeft()){if(d[1]>left+5)continue;put(d[0],{min:d[1],act:d[2],go:d[3],name:'摸底：'+d[4],why:d[5]})}
  const soft=v.mode==='light'||v.mode==='back';
  for(let i=0;i<8&&left>=8;i++){const need=(soft&&tasks.length<3?['W','S']:['W','S','L','R']).map(k=>[k,w[k]*tot-done[k]-(plan[k]||0)*1.15]).sort((a,b)=>b[1]-a[1]);let ok=false;
    for(const[k]of need){const c=pool[k].find(c=>c.min<=left+5&&c.min<=Math.max(cap,k==='W'&&v.mode!=='light'?45:0));if(c&&!(plan[k]&&tasks.length<3&&need.some(n=>n[0]!==k&&!plan[n[0]]&&pool[n[0]].some(c=>c.min<=left)))){put(k,c);ok=true;break}}if(!ok)break}
  if(!tasks.length)put('V',{...pool.V[0],min:avail});
  S.today={d:day(),avail,tasks,mode:v.mode};save()}
// 剩余必做量与节奏
function pace(){const left=Math.max(1,diffDays(day(),S.set.date)),wsteps=WR.steps.filter(s=>!S.steps[s.id]).reduce((a,s)=>a+s.min,0),ssteps=SP.steps.filter(s=>!S.steps[s.id]).reduce((a,s)=>a+s.min,0);
  const wn=S.grades.filter(g=>g.sk==='W').length,sn=S.log.filter(l=>l.sk==='S').length;
  const q=vocQueue();const it=[['写作阶梯剩余',wsteps],['写作成篇（目标 20 篇，含批改重写）',Math.max(0,20-wn)*60],['口语阶梯剩余',ssteps],['口语输出（目标 60 次）',Math.max(0,60-sn)*15],['词库快筛',Math.round(unscr().length*.05)],['单词',Math.round(q.left*1.6+q.due.length*.15)],['听读仿真与官方样题',[...LISTEN,...READ].reduce((a,s)=>a+s.parts.filter((_,i)=>!usedPart(s.id,i)).length*(s.id[0]==='L'?15:28),0)+300]];
  const need=it.reduce((a,x)=>a+x[1],0),days=S.log.length?Math.max(7,Math.min(28,diffDays(S.start,day())+1)):0,avg=days?minsSince(days)/days*7:0;return{left,it,need,perWeek:need/(left/7),avg}}
PAGES.today=el=>{const v=volume();if(!S.today||S.today.d!==day()){makeToday(v.typical);S.today.auto=true;save()}const T=S.today,left=diffDays(day(),S.set.date),p=phase(),pc=pace(),w=weights(),t14=minsSince(14);
  const dn=T.tasks.filter(t=>t.done).length;
  el.innerHTML=`<section class="hero"><div><div>离考试还有</div><div class="days">${left>=0?left:0}<span style="font-size:.28em;letter-spacing:0"> 天</span></div></div><div class="r"><p style="margin:0">当前阶段：<b>${PH[p].n}</b><br>${PH[p].t}</p><p style="margin:10px 0 0">考试日期暂定 ${S.set.date}，<a href="#me">修改</a></p></div></section>
  ${SY?`<p class="small mute" style="margin:18px 0 0"><span data-sy>${esc(syAt())}</span></p>`:!S.log.length?'<p style="margin:22px 0 0">在别的设备上练过？<a href="#sync">把进度同步过来</a></p>':''}${diagLeft().length?`<p style="margin:22px 0 0">摸底还剩 ${diagLeft().length} 段，做完后计划才按你的真实水平分配。<a href="#diag">查看</a></p>`:''}<h1 style="margin-top:34px">${dn&&dn===T.tasks.length?'今天的都做完了':'今天练这些'}</h1><p>${v.why}</p>
  <div class="row"><span>今天能练</span><div class="seg" id="av">${[15,30,45,60,90,120,180].map(m=>`<button data-m="${m}" class="${T.avail===m?'on':''}">${m} 分钟</button>`).join('')}</div></div>
  <div style="margin-top:14px">${T.tasks.map((t,i)=>`<div class="task ${t.done?'done':''}"><b class="m">${t.min}<small>分钟</small></b><div><h3>${esc(t.name)}</h3><p>${SK[t.sk]}。${esc(t.why||'')}</p></div><div class="row">${t.done?'<span class="okc">已完成</span>':`<a class="btn" href="#${t.go}">开始</a><button class="alt" data-done="${i}">记为完成</button>`}</div></div>`).join('')}</div>
  <details style="margin-top:18px"><summary>登记在别处做的练习（官方样题、看视频、和人聊天）</summary><form id="ql" class="row"><select id="qs" aria-label="科目">${SKS.map(k=>`<option value="${k}">${SK[k]}</option>`).join('')}</select><input id="qm" type="number" min="1" max="600" placeholder="分钟" style="width:110px" required aria-label="分钟"><input id="qn" placeholder="做了什么" aria-label="内容"><input id="qb" type="number" step="0.5" min="1" max="9" placeholder="分数，可不填" style="width:150px" aria-label="分数"><button>登记</button></form></details>
  <div class="two"><section><h2>最近 14 天，时间用在哪</h2><p class="small mute">深色条是实际占比，红线是现在的建议占比。差得越远，明天越会优先补。</p><div class="bars">${SKS.map(k=>{const a=t14?minsSince(14,k)/t14*100:0;return`<div class="bar"><span>${SK[k]}</span><div class="t"><i style="width:${Math.min(100,a*2)}%"></i><u style="left:${Math.min(100,w[k]*200)}%"></u></div><span>${Math.round(a)}%，建议 ${Math.round(w[k]*100)}%</span></div>`}).join('')}</div></section>
  <section><h2>按现在的速度来得及吗</h2>${pc.avg?`<p>还需要约 <b>${Math.round(pc.need/60)} 小时</b>，平均每周 ${Math.round(pc.perWeek/6)/10} 小时。你最近每周练 ${Math.round(pc.avg/6)/10} 小时。</p><p class="${pc.avg>=pc.perWeek?'okc':'hotc'}">${pc.avg>=pc.perWeek?'来得及，保持就好。':`按这个速度会差约 ${Math.round((pc.perWeek-pc.avg)*pc.left/7/60)} 小时。系统会先保写作、口语和单词，听读套题放到后面。`}</p>`:`<p>完成全部内容约需 <b>${Math.round(pc.need/60)} 小时</b>，平均每周 ${Math.round(pc.perWeek/6)/10} 小时。练几天后，这里会告诉你进度是快还是慢。</p>`}<details><summary>这些时间怎么算的</summary><table>${pc.it.map(([a,b])=>`<tr><td>${a}</td><td>${Math.round(b/6)/10} 小时</td></tr>`).join('')}</table><p class="small mute">目标篇数和次数是备考建议，不是官方要求。</p></details></section></div>
  <h2>从今天到考试</h2>${road()}`;
  $('#av').onclick=e=>{const m=e.target.dataset.m;if(m){const keep=T.tasks.filter(t=>t.done);makeToday(Math.max(8,+m-keep.reduce((a,t)=>a+t.min,0)));S.today.avail=+m;S.today.tasks=keep.concat(S.today.tasks);save();PAGES.today(el)}};
  $$('[data-done]',el).forEach(b=>b.onclick=()=>{const t=T.tasks[b.dataset.done];logIt(t.sk,t.min,t.act,t.name);if(/^[ws]\d$/.test(t.act))S.steps[t.act]=day();save();PAGES.today(el);toast('已记录 '+t.min+' 分钟')});
  $('#ql').onsubmit=e=>{e.preventDefault();const k=$('#qs').value;logIt(k,+$('#qm').value,'off'+k,$('#qn').value||'其他练习',+$('#qb').value||undefined);PAGES.today(el);toast('已登记')};
};
function road(){const e=S.set.date,r=[[S.start<addDays(e,-110)?S.start:addDays(e,-110),addDays(e,-111),1,['先做一次官方机考熟悉测试，看清真实界面','写作第 1 到 5 级，口语第 1 到 5 级，写满八个故事','单词每天复习，听读每周各一到两段','期末周只做单词和 15 分钟口语，寒假是补量的最好时间']],[addDays(e,-110),addDays(e,-51),2,['每周一篇 Task 2，批改后隔两天重写；每两周一篇 Task 1','口语 Part 2 每周三张题卡，用 4-3-2 练流利；Part 3 每周一组','听读按弱题型练，错题分三类记录','五月订好考位，考完留三到四周余地']],[addDays(e,-50),addDays(e,-15),3,['每周一套完整模拟，和真实考试同一时间段做','六月初查当季口语回忆题，把八个故事逐一对应','每周两篇限时作文，重点压低错误数量','每周至少一次和真人用英语对话']],[addDays(e,-14),e,4,['只看自己的批改记录和错题，不做新题型','每天开口 15 分钟，每两天写一个主体段','考前三天按考试时间起床，查好证件和路线','考前一天不刷题']]];
  const c=phase();return r.filter(x=>x[0]<=x[1]).map(([a,b,n,l])=>`<details ${n===c?'open':''}><summary>${PH[n].n}：${a} 到 ${b}${n===c?'　←　现在':''}</summary><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></details>`).join('')+'<p class="small mute">阶段会提前：写作和口语前五级都完成，就直接进入强化。</p>'}
