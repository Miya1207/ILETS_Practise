// 公共工具与本地存储
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='qw75';
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parseDay=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addDays=(s,n)=>{const d=parseDay(s);d.setDate(d.getDate()+n);return day(d)};
const diffDays=(a,b)=>Math.round((parseDay(b)-parseDay(a))/864e5);
const blank=()=>({set:{date:'2027-07-17',tgt:{L:8,R:8,W:6.5,S:6.5},ai:{kind:'openai',url:'',key:'',model:''}},log:[],res:[],drafts:{},grades:[],steps:{},voc:{},mywords:[],scr:{},errs:[],sp2:{},snd:{},skipDiag:false,mt:{},del:{},stories:[],custom:[],today:null,sess:{},start:day()});
let S=blank();
try{const r=localStorage.getItem(KEY);if(r){const o=JSON.parse(r);S={...blank(),...o,set:{...blank().set,...o.set}}}}catch(e){}
// 给会互相覆盖的内容记下修改时间，同步时较新的一份生效
const SNAP={};function stampAll(init){const m=S.mt=S.mt||{},n=Date.now(),f=(k,v)=>{const j=JSON.stringify(v)||'';if(SNAP[k]===j)return;const had=k in SNAP;SNAP[k]=j;if(init){if(had||m[k]||S._old)m[k]=m[k]||1}else m[k]=n};
  for(const k in S.drafts)f('d:'+k,S.drafts[k]);S.stories.forEach((v,i)=>f('y:'+i,v));for(const k in S.snd)f('n:'+k,S.snd[k]);f('set',[S.set.date,S.set.tgt]);f('ai',S.set.ai);f('today',S.today);f('skip',S.skipDiag)}
function persistLocal(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('浏览器没能保存，请到“进度”导出备份')}}
function save(){stampAll();persistLocal();window.syLater&&syLater()}
S._old=!!localStorage.getItem(KEY);stampAll(true);delete S._old;
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
const SK={L:'听力',R:'阅读',W:'写作',S:'口语',V:'单词'};
// 记录一次练习。act 用来和今天的任务对上
function logIt(sk,min,act,name,score){
  min=Math.max(1,Math.round(min));S.log.push({d:day(),ts:Date.now(),sk,min,act,name,score});
  if(S.today&&S.today.d===day()){const t=S.today.tasks.find(t=>!t.done&&(t.act===act||(t.sk===sk&&t.loose)));if(t)t.done=true}
  save();
}
const fmt=s=>{s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
// 朗读：优先英式语音
let VOICES=[];const loadV=()=>{VOICES=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)):[]};
if(window.speechSynthesis){loadV();speechSynthesis.addEventListener?.('voiceschanged',loadV)}
function pickVoice(i=0){const g=VOICES.filter(v=>/GB/i.test(v.lang)),n=g.filter(v=>/natural|online/i.test(v.name)),l=n.length?n:g.length?g:VOICES;return l[i%Math.max(1,l.length)]}
function say(text,{rate=1,voice=0}={}){return new Promise(r=>{if(!window.speechSynthesis)return r(false);speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);const v=pickVoice(voice);if(v)u.voice=v;u.lang=v?v.lang:'en-GB';u.rate=rate;u.onend=()=>r(true);u.onerror=()=>r(false);speechSynthesis.speak(u);setTimeout(()=>r(true),2500+text.length*110)})}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('已复制')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();toast('已复制')}}
// 批改面板：有接口就直接批改，没有就复制到任意 AI 对话，再把结果贴回来
function gradePanel(el,{prompt,sk,id,title,onDone}){
  el.innerHTML=`<h2>批改</h2>${aiOn()?'':'<p class="small">有 API 的话，可以先<a href="#ai">连接 AI</a>，之后一键批改。</p>'}<div class="row">${aiOn()?'<button id="gAI">直接 AI 批改</button>':''}<button id="gCopy" class="${aiOn()?'alt':''}">复制批改指令</button><a class="btn alt" href="https://claude.ai/new" target="_blank" rel="noopener">打开 Claude</a></div>
  <p class="small mute">复制后粘贴到 Claude 或其他 AI 对话里发送，再把回复贴到下面保存。AI 给的分数只是估计，和真人考官可能相差 0.5 到 1 分，重点看它指出的错误。</p>
  <label for="gTxt">批改结果</label><textarea id="gTxt" rows="8"></textarea><div class="row" style="margin-top:8px"><label for="gBand">分数</label><input id="gBand" type="number" min="1" max="9" step="0.5" style="width:90px"><button id="gSave">保存批改</button></div>`;
  const find=()=>{const m=$('#gTxt',el).value.match(/BAND\s*[:：]\s*(\d(?:\.\d)?)/i);if(m)$('#gBand',el).value=Math.round(+m[1]*2)/2};
  $('#gTxt',el).oninput=find;$('#gCopy',el).onclick=()=>copy(prompt()+ERRFMT);
  if($('#gAI',el))$('#gAI',el).onclick=async e=>{const b=e.target;b.disabled=true;b.textContent='批改中，约半分钟';try{$('#gTxt',el).value=await askAI(prompt()+ERRFMT);find()}catch(x){toast('没有成功：'+x.message+'。可以改用复制指令')}b.disabled=false;b.textContent='直接 AI 批改'};
  $('#gSave',el).onclick=()=>{const t=$('#gTxt',el).value.trim(),b=+$('#gBand',el).value;if(!t&&!b)return toast('先贴上批改结果或填分数');S.grades.push({d:day(),sk,id,title,band:b||null,text:t});const n=takeErrs(t,title);save();toast(n?`已保存，${n} 处错误变成了错题卡`:'已保存');const o=document.createElement('p');o.innerHTML=`已保存。${n?`新增 ${n} 张错题卡，<a href="#errs">现在改一遍</a>，明天会再出现。`:'这次没有读到逐条错误，可能是回复里少了 ERR 开头的行。'}`;el.append(o);onDone&&onDone()};
}
const BANDS=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[11,4]];
const band40=n=>(BANDS.find(b=>n>=b[0])||[0,3.5])[1];
const overall=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.floor(m*2+.5)/2};
const PAGES={};
