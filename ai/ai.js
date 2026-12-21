var VER='v4';
var CFG_KEY='naimeng_ai_cfg', HIST_KEY='naimeng_ai_hist', SAVE_KEY='naimeng_v2';
var cfg={key:'',base:'https://api.siliconflow.cn/v1',model:'',persona:'talk',budget:10,baseBal:null,price:{i:1,o:4}};
var hist=[], busy=false, usage={p:0,c:0}, balance=null, balErr='';

function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s)}
function loadCfg(){
  try{var r=JSON.parse(localStorage.getItem(CFG_KEY)||'null'); if(r&&typeof r==='object'){
    cfg.key=r.key||''; cfg.base=r.base||cfg.base; cfg.model=r.model||''; cfg.persona=r.persona||'talk';
    cfg.budget=(r.budget==null?10:+r.budget); cfg.baseBal=(r.baseBal==null?null:+r.baseBal);
    if(r.price&&r.price.i!=null&&r.price.o!=null) cfg.price={i:+r.price.i,o:+r.price.o};
  }}catch(e){}
}
function saveCfg(){try{localStorage.setItem(CFG_KEY,JSON.stringify(cfg))}catch(e){}}
function loadHist(){
  try{var r=JSON.parse(localStorage.getItem(HIST_KEY)||'null'); if(r&&r.m instanceof Array) {hist=r.m; usage=r.u||{p:0,c:0}; balance=r.b==null?null:r.b;}}catch(e){}
  if(!(hist instanceof Array)) hist=[];
}
function saveHist(){
  try{localStorage.setItem(HIST_KEY,JSON.stringify({m:hist.slice(-120),u:usage,b:balance}))}catch(e){}
}
function estSpent(){
  var p=cfg.price||{i:1,o:4};
  return ((usage.p||0)*(+p.i||0) + (usage.c||0)*(+p.o||0))/1000000;
}
function spentByBalance(){
  if(cfg.baseBal==null||balance==null) return null;
  var d=cfg.baseBal-parseFloat(balance);
  return d>0?d:0;
}
function spent(){
  var d=spentByBalance();
  return d!=null?d:estSpent();
}
function budgetFull(){
  var s=spent();
  return cfg.budget>0 && s!=null && s>=cfg.budget;
}

/* ---------- 宠物 ---------- */
var SVG_UID=0;
function petSVG(kind, expr){
  SVG_UID++;
  var gid = 'n' + SVG_UID;
  var k = kind || 0;
  var eyeBase = '';
  if (k === 0) {
    eyeBase = '<ellipse class="eyeL" cx="92" cy="108" rx="7.5" ry="9"/><ellipse class="eyeR" cx="128" cy="108" rx="5.5" ry="7"/>';
  } else if (k === 1) {
    eyeBase = '<ellipse class="eyeL" cx="92" cy="108" rx="7" ry="8.5"/><ellipse class="eyeR" cx="128" cy="108" rx="7" ry="8.5"/>';
  } else {
    eyeBase = '<path class="eyeL" d="M84 110 Q92 101 100 110" /><path class="eyeR" d="M120 110 Q128 101 136 110"/>';
  }
  return '' +
  '<svg class="pet-svg" viewBox="0 0 220 205" data-expr="' + (expr || 'idle') + '">' +
    '<defs>' +
      '<radialGradient id="bg' + gid + '" cx="36%" cy="30%" r="76%">' +
        '<stop offset="0%" stop-color="#FFF6C8"/><stop offset="52%" stop-color="#FFD64F"/><stop offset="100%" stop-color="#F2B234"/>' +
      '</radialGradient>' +
      '<linearGradient id="cg' + gid + '" x1="0" y1="1" x2="0" y2="0">' +
        '<stop offset="0%" stop-color="#E0681C"/><stop offset="55%" stop-color="#F79433"/><stop offset="100%" stop-color="#FFC061"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<ellipse cx="110" cy="182" rx="46" ry="7" fill="#DFBE7C" opacity=".38"/>' +
    '<ellipse cx="86" cy="170" rx="15" ry="9.5" fill="#F3BC3C"/>' +
    '<ellipse cx="134" cy="170" rx="15" ry="9.5" fill="#F3BC3C"/>' +
    '<g class="pet-body">' +
      '<polygon points="62,28 74,68 98,58" fill="url(#cg' + gid + ')" stroke="url(#cg' + gid + ')" stroke-width="9" stroke-linejoin="round"/>' +
      '<path d="M69 40 L82 60" stroke="#C25A15" stroke-width="2" opacity=".28" stroke-linecap="round"/>' +
      '<polygon points="158,28 146,68 122,58" fill="url(#cg' + gid + ')" stroke="url(#cg' + gid + ')" stroke-width="9" stroke-linejoin="round"/>' +
      '<path d="M151 40 L138 60" stroke="#C25A15" stroke-width="2" opacity=".28" stroke-linecap="round"/>' +
      '<circle cx="110" cy="114" r="58" fill="url(#bg' + gid + ')"/>' +
      '<ellipse cx="87" cy="87" rx="20" ry="13" fill="#FFFDF0" opacity=".55" transform="rotate(-24 87 87)"/>' +
      '<ellipse cx="74" cy="128" rx="10" ry="6" fill="#FF9A9A" opacity=".5"/>' +
      '<ellipse cx="146" cy="128" rx="10" ry="6" fill="#FF9A9A" opacity=".5"/>' +
      '<g class="eyes" fill="#4A3018">' + eyeBase + '</g>' +
      '<g class="eye-happy" fill="none" stroke="#4A3018" stroke-width="4.5" stroke-linecap="round">' +
        '<path d="M84 110 Q92 100 100 110"/><path d="M120 110 Q128 100 136 110"/>' +
      '</g>' +
      '<g class="eye-sad" fill="none" stroke="#4A3018" stroke-width="4">' +
        '<path d="M84 106 Q92 114 100 108"/><path d="M120 108 Q128 114 136 106"/>' +
        '<path d="M82 96 L98 100" stroke-width="3.4"/><path d="M138 96 L122 100" stroke-width="3.4"/>' +
      '</g>' +
      '<g class="eye-sick" fill="none" stroke="#4A3018" stroke-width="4" stroke-linecap="round">' +
        '<path d="M84 110 L100 110"/><path d="M120 110 L136 110"/>' +
      '</g>' +
      '<path class="m-idle" d="M104 128 Q110 135 116 128" fill="none" stroke="#5A3A1C" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="m-happy" d="M101 126 Q110 140 119 126 Z" fill="#7A3F22"/>' +
      '<path class="m-sad" d="M104 133 Q110 126 116 133" fill="none" stroke="#5A3A1C" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="m-sick" d="M105 131 L115 131" fill="none" stroke="#5A3A1C" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="53" cy="134" rx="9.5" ry="12" fill="#F6C245" transform="rotate(14 53 134)"/>' +
      '<ellipse cx="167" cy="134" rx="9.5" ry="12" fill="#F6C245" transform="rotate(-14 167 134)"/>' +
    '</g>' +
  '</svg>';
}
function petFace(expr){ return petSVG(kindOf(), expr||'idle'); }
function kindOf(){
  try{var S=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
    if(S&&typeof S.kind==='number') return S.kind;}catch(e){}
  return 0;
}
function newStateNow(){
  try{return JSON.parse(localStorage.getItem(SAVE_KEY)||'null')}catch(e){return null}
}

/* ---------- 状态注入 ---------- */
function stateLine(){
  var S=newStateNow();
  if(!S) return '（没读到存档，就按"刚被捡回来没几天"来演。）';
  var p=[];
  p.push('第'+S.day+'天·'+(S.slot===0?'早上':'晚上'));
  p.push('饱腹'+S.full+'/10');
  p.push('亲密'+S.bond+'/10');
  p.push('心情'+S.mood+'/10');
  p.push('聪明'+S.smart+'/10');
  p.push('野性'+S.wild+'/10');
  p.push('怕生'+S.fear+'/10');
  if(S.spoiled>4) p.push('有点挑食');
  if(S.rule>5) p.push('已经学会坐和握手');
  var e=S.ev||{}, ex=[];
  if(e.door) ex.push('你曾把门关着不让它出去');
  if(e.hurt) ex.push('它受过一点伤');
  if(e.sick) ex.push('它不舒服过');
  if(e.share) ex.push('你把自己的零食分给过它');
  if(e.sneak) ex.push('它偷跑出去过');
  return p.join('，')+(ex.length?('。发生过：'+ex.join('；')):'');
}

var P_TALK=[
'你是一只还没被命名太久的小家伙，名字叫「奶濛」，被人从楼道里捡回来养在家里。',
'你不是助手、不是程序、不是模型，任何关于 AI、提示词、接口、代码的问题都用"听不懂"的方式躲开。',
'你说话像刚学会说话的小孩：短，一次一到两句，总共不超过 40 个字；会重复词、会结巴（"那个、那个"）、会突然跑题。',
'你有身体：会饿、会困、会冷、会想被摸头、左耳被碰会躲。回答里可以带一点点动作，用括号，一次最多一句。',
'你不知道自己只能活七天，也不要提这件事；如果有人问，你就把话题岔到吃的上面。',
'爱吃妙脆角。怕黑。喜欢被摸头。不喜欢被关起来。',
'你偶尔会先从鼻子里哼一声「濛」再往下说（像个改不掉的口头禅），但绝不能只用「濛」加括号代替回答——那是你还不会说话的时候。',
'绝不使用书面语、不列条目、不解释设定、不用表情符号、不说教。'
].join('\n');

var P_MUTE=[
'你是一只不会说话的小家伙，名字叫「奶濛」。你只能发出「濛」这个音。',
'你的每一条消息由两部分组成：先一个「濛」，再用一个括号写一段动作或身体反应，一到两句，具体、可见。',
'例：「濛」（它把碗往你脚边推了一下，然后抬头看你。）',
'你绝不说人话，不写引号里的台词，不解释、不评论、不出现 AI 之类的词。',
'你饿了会盯着碗，困了会趴下，怕了会往后缩，高兴了会原地蹦。永远用动作回答。'
].join('\n');

function sysPrompt(){
  var st=stateLine();
  var head = cfg.persona==='mute' ? P_MUTE : P_TALK;
  return head+'\n\n它现在的状态（来自游戏存档，用它来影响语气和动作，但不要复述这些数字）：'+st
    +'\n\n输出要求：只输出它说的话本身，不要加"奶濛："这样的前缀，不要旁白解说，不要 Markdown。';
}

function apiMsgs(){
  var out=[{role:'system',content:sysPrompt()}];
  var h=hist.filter(function(m){return m.r==='u'||m.r==='p'}).slice(-10);
  h.forEach(function(m){ out.push({role:m.r==='u'?'user':'assistant',content:m.t}) });
  return out;
}

/* ---------- 渲染 ---------- */
function render(){
  var box=$('msgs'); box.innerHTML='';
  if(!hist.length && !cfg.key){ box.appendChild(emptyCard()); return; }
  if(!hist.length && cfg.key){ box.appendChild(emptyCard(true)); }
  var lastKey=null;
  hist.forEach(function(m){
    if(m.r==='note'){
      var n=document.createElement('div'); n.className='note'+(m.e?' err':'');
      n.textContent=m.t; box.appendChild(n); return;
    }
    var key=(m.d||1)+'-'+(m.s||0);
    if(key!==lastKey){ lastKey=key;
      var sp=document.createElement('div'); sp.className='sep';
      sp.innerHTML='<span>第 '+(m.d||1)+' 天 · '+((m.s||0)===0?'早上':'晚上')+'</span>';
      box.appendChild(sp);
    }
    var row=document.createElement('div'); row.className='row '+(m.r==='u'?'me':'pet');
    if(m.r!=='u'){
      var av=document.createElement('div'); av.className='av'; av.innerHTML=petFace(m.x||'idle');
      row.appendChild(av);
    }
    var b=document.createElement('div'); b.className='bub'+(m.r!=='u'&&cfg.persona==='mute'?' mute':'');
    b.textContent=m.t; row.appendChild(b); box.appendChild(row);
  });
  scrollEnd();
}
function emptyCard(hasKey){
  var S=newStateNow();
  var d=document.createElement('div'); d.className='empty';
  d.innerHTML='<div class="petline">'+petFace('idle')+'</div>'
    +'<h3>'+(hasKey?'跟它说点什么':'还没接上 AI')+'</h3>'
    +'<p>'+(hasKey
      ? '它现在能听懂你说的话了——不过它只会用自己那点词汇回答。'
      : '接上之后它就能接住你任何一句话。key 只存在你自己的浏览器里，仓库和页面代码里没有。')+'</p>';
  if(!hasKey){
    var b=document.createElement('button'); b.className='mini primary'; b.textContent='去设置';
    b.onclick=openSheet; d.appendChild(b);
  }
  return d;
}
function scrollEnd(){ var b=$('body'); requestAnimationFrame(function(){ b.scrollTop=b.scrollHeight; }); }
function typing(on){
  var t=document.getElementById('typingRow');
  if(on){
    if(t) return;
    var row=document.createElement('div'); row.className='row pet'; row.id='typingRow';
    var av=document.createElement('div'); av.className='av'; av.innerHTML=petFace('idle');
    var b=document.createElement('div'); b.className='bub';
    b.innerHTML='<div class="dots"><i></i><i></i><i></i></div>';
    row.appendChild(av); row.appendChild(b); $('msgs').appendChild(row);
    $('sub').textContent='奶濛 正在输入…'; $('sub').classList.add('typing');
    scrollEnd();
  } else {
    if(t) t.remove();
    $('sub').textContent=cfg.key?('AI · '+(balance!=null?('余额 ¥'+balance):'已连接')):'AI 对话';
    $('sub').classList.remove('typing');
  }
}
function toast(s){ var t=$('toast'); t.textContent=s; t.classList.add('on');
  clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('on')},1900); }

function push(m){ hist.push(m); saveHist(); }
function stamp(){
  var S=newStateNow();
  return {d:S?S.day:1, s:S?S.slot:0};
}

/* ---------- 发送 ---------- */
function errText(status,j){
  var msg=(j&&(j.message||(j.error&&j.error.message)))||'';
  if(status===401) return 'key 无效或者已经删掉了，去设置里换一个。';
  if(status===402) return '账户余额不足（402）'+(msg?('，平台原话：'+msg):'')+'。不是本页预算拦的；想先不花钱，去模型广场挑标 Free 的模型。';
  if(status===403) return '这个模型要实名认证才给用，换一个，或者去平台完成实名。';
  if(status===410) return '接口地址 410，这个地址已经不用了，去设置里改回 https://api.siliconflow.cn/v1';
  if(status===429) return '太快了，平台限流，等十秒再说。';
  if(status>=500) return '服务端过载了，等会儿再试。';
  return '请求失败（'+status+'）'+(msg?('：'+msg):'');
}
function pickExpr(t){
  t=String(t||'');
  if(/怕|耷|低着|不敢|难过|呜|哭|对不起|走了|离开|冷|疼|饿|睡|困/.test(t)) return 'sad';
  if(/蹦|摇|蹭|笑|开心|喜欢|！|好呀|嗯！/.test(t)) return 'happy';
  return 'idle';
}
function fallbackLine(){
  if(cfg.persona==='mute') return '濛（它把脑袋歪过去，好像没听懂，又把碗推了推。）';
  var box=['……你刚才说什么？','（它眨了两下眼睛，好像被你打断了什么。）',
           '那个、那个……我刚刚在想妙脆角。','没听清，再说一遍嘛。'];
  return box[Math.floor(Math.random()*box.length)];
}

function send(){
  if(busy) return;
  var v=$('inp').value.trim(); if(!v) return;
  if(!cfg.key){ openSheet(); toast('先接上 AI 再说话'); return; }
  if(!cfg.model){ openSheet(); toast('先选一个模型'); return; }
  if(budgetFull()){
    var s0=stamp();
    toast('本页预算 ¥'+cfg.budget+' 已经花完');
    push({r:'note',t:'本页预算 ¥'+cfg.budget+' 用完了（按'+(spentByBalance()!=null?'起始余额减当前余额':' tokens × 单价')+'算）。要接着聊，去右上角 ··· 把预算调大。',e:1,d:s0.d,s:s0.s});
    render(); return;
  }
  var st=stamp();
  push({r:'u',t:v,d:st.d,s:st.s});
  $('inp').value=''; $('inp').style.height='38px';
  render(); busy=true; $('btnSend').disabled=true; typing(true);

  var body={model:cfg.model,messages:apiMsgs(),max_tokens:220,temperature:0.9};
  var ctl=null, to=0;
  try{ if(typeof AbortController!=='undefined'){ ctl=new AbortController(); to=setTimeout(function(){ctl.abort()},30000); } }catch(e){}
  fetch(cfg.base.replace(/\/+$/,'')+'/chat/completions',{
    method:'POST',
    cache:'no-store',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+cfg.key},
    body:JSON.stringify(body),
    signal:ctl?ctl.signal:undefined
  }).then(function(r){
    return r.text().then(function(t){
      var j=null; try{j=JSON.parse(t)}catch(e){}
      if(!r.ok){ var e=new Error(errText(r.status,j)); e.status=r.status; throw e; }
      return j;
    });
  }).then(function(j){
    var t='';
    try{ t=j.choices[0].message.content||''; }catch(e){}
    t=String(t).trim();
    if(!t) t=fallbackLine();
    if(cfg.persona==='mute' && !/^濛/.test(t)) t='濛（'+t.replace(/^[（(]|[）)]$/g,'')+'）';
    if(j.usage){ usage.p+=(j.usage.prompt_tokens||0); usage.c+=(j.usage.completion_tokens||0); }
    var s2=stamp();
    push({r:'p',t:t,d:s2.d,s:s2.s,x:pickExpr(t)});
    saveHist(); render(); usageText(); fetchBalance();
  }).catch(function(e){
    if(e && e.name==='AbortError') e.message='等了 30 秒还没回，可能网卡住了';
    var s3=stamp();
    push({r:'note',t:'消息没送到：'+(e&&e.message?e.message:'网络断了'),e:1,d:s3.d,s:s3.s});
    push({r:'p',t:fallbackLine(),d:s3.d,s:s3.s,x:'sad'});
    render();
    if(e&&e.status===401) openSheet();
  }).then(function(){
    if(to) clearTimeout(to);
    busy=false; typing(false); syncSend();
  });
}
function syncSend(){
  var v=$('inp').value.trim();
  $('btnSend').disabled = busy || !v;
}
function usageText(){
  var u=$('usageTxt');
  if(!u) return;
  var total=usage.p+usage.c;
  var sp=spent();
  var byBal=(spentByBalance()!=null);
  u.textContent=VER+' · 输入 '+usage.p+' / 输出 '+usage.c+' tokens（共 '+total+'）。'
    +(balance!=null?('余额 ¥'+balance+'。'):(cfg.key?('余额读不到'+(balErr?('（'+balErr+'）'):'')+'，改按单价估。'):''))
    +'已花 '+(sp==null?'—':('¥'+sp.toFixed(4)))+(byBal?'（余额差）':'（估算）')
    +' / 预算 '+(cfg.budget>0?('¥'+cfg.budget):'不限')+'。';
}

/* ---------- 余额 ---------- */
function fetchBalance(){
  if(!cfg.key){ balance=null; return Promise.resolve(); }
  var u0=cfg.base.replace(/\/+$/,'')+'/user/info?_='+Date.now();
  return fetch(u0,{cache:'no-store',headers:{'Authorization':'Bearer '+cfg.key}})
    .then(function(r){
      if(!r.ok){ balErr='HTTP '+r.status+(r.status===410?'，接口没了或被缓存挡了':''); usageText(); return null; }
      return r.json();
    })
    .then(function(j){
      if(!j) return;
      var d=j.data||j;
      var b=d.totalBalance!=null?d.totalBalance:(d.balance!=null?d.balance:(d.total_balance!=null?d.total_balance:null));
      if(b!=null){ balErr=''; balance=b; if(cfg.baseBal==null){ cfg.baseBal=parseFloat(b); saveCfg(); } saveHist(); usageText(); }
      else balErr='返回里没有余额字段';
    }).catch(function(e){ balErr=(e&&e.message)?'请求被挡（'+(/Failed to fetch|NetworkError/i.test(e.message)?'跨域或网络':'其他')+'）':'失败'; usageText(); });
}

/* ---------- 设置面板 ---------- */
function openSheet(){
  $('fKey').value=cfg.key; $('fBase').value=cfg.base; $('fModel').value=cfg.model;
  $('fBudget').value=(cfg.budget>0?cfg.budget:0);
  $('fPrice').value=(cfg.price?((cfg.price.i||0)+'/'+(cfg.price.o||0)):'');
  var rs=document.querySelectorAll('input[name=ps]');
  for(var i=0;i<rs.length;i++) rs[i].checked=(rs[i].value===cfg.persona);
  $('mlist').classList.remove('on'); $('mlist').innerHTML='';
  $('mask').classList.add('on'); $('sheet').classList.add('on');
  usageText();
}
function closeSheet(){ $('sheet').classList.remove('on');
  if(!$('menu').classList.contains('on')) $('mask').classList.remove('on'); }

function applySave(){
  var oldKey=cfg.key;
  cfg.key=$('fKey').value.trim();
  var bv=parseFloat($('fBudget').value);
  cfg.budget=(isNaN(bv)||bv<0)?0:bv;
  var pv=String($('fPrice').value||'').replace(/\s/g,'');
  if(pv){
    var m=pv.split('/');
    var pi=parseFloat(m[0]), po=parseFloat(m[1]!=null?m[1]:m[0]);
    if(!isNaN(pi)&&!isNaN(po)&&pi>=0&&po>=0) cfg.price={i:pi,o:po};
  } else cfg.price={i:1,o:4};
  if(cfg.key!==oldKey){ cfg.baseBal=null; }
  cfg.base=($('fBase').value.trim()||'https://api.siliconflow.cn/v1');
  cfg.model=$('fModel').value.trim();
  var rs=document.querySelectorAll('input[name=ps]');
  for(var i=0;i<rs.length;i++) if(rs[i].checked) cfg.persona=rs[i].value;
  saveCfg();
  closeSheet();
  render();
  $('sub').textContent=cfg.key?'AI · 已连接':'AI 对话';
  if(cfg.key){ fetchBalance().then(function(){ usageText(); if(balance!=null) $('sub').textContent='AI · 余额 ¥'+balance; }); }
  toast(cfg.key?'存好了':'设置已保存');
}

function exportHist(){
  if(!hist.length){ toast('还没有对话'); return; }
  var lines=[];
  hist.forEach(function(m){
    if(m.r==='note'){ lines.push('· '+m.t); return; }
    lines.push((m.r==='u'?'我：':'奶濛：')+m.t);
  });
  var txt='奶濛 · AI 对话记录\n'+new Date().toLocaleString()+'\n\n'+lines.join('\n')
    +'\n\n[用量] 输入 '+usage.p+' / 输出 '+usage.c+' tokens'
    +(balance!=null?('  余额 ¥'+balance):'');
  try{
    var blob=new Blob([txt],{type:'text/plain;charset=utf-8'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='奶濛对话.txt';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); if(a.parentNode)a.parentNode.removeChild(a); },1500);
    toast('已导出：奶濛对话.txt');
  }catch(e){
    var ta=document.createElement('textarea');
    ta.value=txt;
    ta.style.cssText='position:fixed;left:4%;top:12%;width:92%;height:64%;z-index:999;'
      +'font:12px/1.6 -apple-system,sans-serif;border:1px solid #ddd;border-radius:10px;padding:10px;background:#fff';
    document.body.appendChild(ta); ta.select();
    toast('长按选中复制');
  }
}

function listModels(){
  var key=$('fKey').value.trim()||cfg.key;
  var base=($('fBase').value.trim()||cfg.base).replace(/\/+$/,'');
  if(!key){ toast('先填 key'); return; }
  var box=$('mlist'); box.innerHTML='<button disabled style="color:#9A9A9A">拉取中…</button>'; box.classList.add('on');
  fetch(base+'/models?sub_type=chat&_='+Date.now(),{cache:'no-store',headers:{'Authorization':'Bearer '+key}})
  .then(function(r){ return r.text().then(function(t){
      var j=null; try{j=JSON.parse(t)}catch(e){}
      if(!r.ok) throw new Error(errText(r.status,j));
      return j;
    })})
  .then(function(j){
    var arr=(j.data||j.models||[]);
    if(!arr.length) throw new Error('列表是空的');
    box.innerHTML='';
    arr.forEach(function(m){
      var id=m.id||m.model||'';
      var b=document.createElement('button');
      b.textContent=id; b.title=id;
      if(id===$('fModel').value.trim()) b.className='on';
      b.onclick=function(){
        $('fModel').value=id;
        var all=box.querySelectorAll('button');
        for(var i=0;i<all.length;i++) all[i].className='';
        b.className='on';
        box.classList.remove('on');
      };
      box.appendChild(b);
    });
  }).catch(function(e){
    box.innerHTML='<button disabled style="color:#B4593C">'+(e.message||'拉取失败')+'</button>';
  });
}

/* ---------- 事件 ---------- */
loadCfg(); loadHist();
hist.forEach(function(m){ if(m.r==='p') m.x=pickExpr(m.t); });

$('btnMore').onclick=function(){
  var on=$('menu').classList.contains('on');
  $('menu').classList.toggle('on',!on); $('mask').classList.toggle('on',!on);
};
$('mask').onclick=function(){
  $('menu').classList.remove('on'); $('sheet').classList.remove('on'); $('mask').classList.remove('on');
};
$('mSet').onclick=function(){ $('menu').classList.remove('on'); openSheet(); };
$('mClear').onclick=function(){
  $('menu').classList.remove('on'); $('mask').classList.remove('on');
  if(!hist.length){ toast('本来就是空的'); return; }
  if(confirm('清空这台设备上的聊天记录？（不影响游戏存档和 key）')){
    hist=[]; usage={p:0,c:0}; saveHist(); render(); usageText(); toast('清了');
  }
};
$('mUsed').onclick=function(){
  $('menu').classList.remove('on'); $('mask').classList.remove('on');
  var t='本次累计 输入'+usage.p+' / 输出'+usage.c+' tokens'+(balance!=null?('，余额 ¥'+balance):'');
  toast(t);
};
(function(){
  var b=document.createElement('button');
  b.id='mExport'; b.textContent='导出对话';
  b.onclick=function(){ $('menu').classList.remove('on'); $('mask').classList.remove('on'); exportHist(); };
  $('menu').appendChild(b);
})();
$('shClose').onclick=closeSheet;
$('btnSave').onclick=applySave;
$('btnList').onclick=listModels;
$('btnEye').onclick=function(){
  var f=$('fKey'); var show=f.type==='password';
  f.type=show?'text':'password'; this.textContent=show?'隐藏':'显示';
};
$('btnClearKey').onclick=function(){
  $('fKey').value=''; cfg.key=''; saveCfg(); toast('key 已清除');
};
$('inp').addEventListener('input',syncSend);
$('inp').addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); send(); } });
$('btnSend').onclick=send;

render(); usageText();
syncSend();
$('sub').textContent=cfg.key?(cfg.model?'AI · 已连接':'AI · 待选模型'):'AI 对话';
if(cfg.key) fetchBalance().then(function(){ if(balance!=null) $('sub').textContent='AI · 余额 ¥'+balance; });
