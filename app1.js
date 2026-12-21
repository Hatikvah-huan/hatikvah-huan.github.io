/* =========================================================
   饲养奶濛 v2
   针对上一版三个问题的改动：
   1. 结局 = 主导路线 + 质量，共 12 种，不重合，且给路线标签
   2. 文案按天数分三阶段，同一条不会重复出现
   3. 每次行动立刻输出状态标签 + 变化提示，顶部常驻趋势句
   ========================================================= */

/* ---------- 形象 ---------- */
var SVG_UID = 0;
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
      '<g class="eye-sad" fill="none" stroke="#4A3018" stroke-width="4" stroke-linecap="round">' +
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

/* ---------- 状态 ---------- */
var SAVE_KEY = 'naimeng_v2';
var DEX_KEY = 'naimeng_dex_v2';
var S = null, busy = false, picked = null;

function newState(kind){
  return {
    kind: kind, day: 1, slot: 0,
    full: 5, bond: 2, wild: 0, smart: 0, mood: 6, spoiled: 0, fear: 0, rule: 0,
    acts: {feed:0, play:0, teach:0, out:0, idle:0},
    ev: {}, used: {}, fedToday: 0,
    lastText: '', expr: 'idle'
  };
}
function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} }
function load(){ try{ var r = localStorage.getItem(SAVE_KEY); return r ? JSON.parse(r) : null; }catch(e){ return null; } }
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }
function getDex(){ try{ var r = localStorage.getItem(DEX_KEY); return r ? JSON.parse(r) : []; }catch(e){ return []; } }
function addDex(id){ var d = getDex(); if (d.indexOf(id) < 0) d.push(id); try{ localStorage.setItem(DEX_KEY, JSON.stringify(d)); }catch(e){} }
function clamp(v, lo, hi){ lo = lo === undefined ? 0 : lo; hi = hi === undefined ? 10 : hi; return Math.max(lo, Math.min(hi, v)); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function cn(n){ return ['零','一','两','三','四','五','六','七','八','九','十','十一','十二','十三','十四'][n] || n; }

/* 同一句不会重复出现，池子用尽才重置 */
function line(pool, key){
  if (!pool || !pool.length) return '';
  S.used = S.used || {};
  var avail = pool.filter(function(x){ return !S.used[key + '|' + x]; });
  if (!avail.length){
    pool.forEach(function(x){ delete S.used[key + '|' + x]; });
    avail = pool.slice();
  }
  var t = avail[Math.floor(Math.random()*avail.length)];
  S.used[key + '|' + t] = 1;
  return t;
}

function stage(){ return S.day <= 2 ? 1 : (S.day <= 5 ? 2 : 3); }

var TXT = {
  feed: {
    1: [
      '它把整张脸埋进碗里，吃完抬起头，胡子上沾了一圈。',
      '你还没放下碗，它已经把嘴张开了。',
      '它吃得很快，吃到一半突然停下来，抬头确认你还在。',
      '它吃完打了个小小的嗝，自己吓了一跳。'
    ],
    2: [
      '它现在会自己走到碗边坐着，抬头等你。',
      '它吃得比刚来的时候慢了，中间会停下来看看你。',
      '它把最后一口含在嘴里，看你收碗，才咽下去。',
      '它吃两口，用爪子把碗往你这边推一点，再继续吃。'
    ],
    3: [
      '它听见袋子的声音，就从房间另一头过来了。',
      '它吃完没有走，坐在碗边上，像在等你说点什么。',
      '它把碗舔得很干净，然后推到你脚边，意思是该你了。'
    ],
    full: [
      '它闻了闻，把头扭开了。刚才那些还没消化。',
      '它勉强吃了一口，然后躺平了，肚皮朝上，一动不动。',
      '它把碗推到一边，抬眼看你，那意思好像是：你吃吧。'
    ],
    spoiled: [
      '它先闻了闻，才慢慢过来。最近它挑食了。',
      '它吃了两口，把碗推开，等你换一样。',
      '它没动。直到你蹲下来，它才开始吃。'
    ]
  },
  play: {
    1: [
      '你把妙脆角举高，它蹦了三次，第三次没够着，摔坐在地上。',
      '它绕着你的脚打转，转到第五圈自己晕了，一屁股坐下。',
      '你挠它肚皮，它的后腿开始不受控制地抖。'
    ],
    2: [
      '它已经知道你要举高那个东西了。你手一动，它就跳。',
      '它扑空了三回，第四回直接扑到你怀里。',
      '它把球顶在头上，走两步就掉，掉一次看你一次。',
      '它玩累了就躺下，肚子朝上，等你继续挠。'
    ],
    3: [
      '它现在会自己叼着东西过来，放在你脚边，然后坐下等。',
      '你们把同一套玩法玩了很多遍。它每次都像第一次一样开心。'
    ],
    clingy: [
      '它全程黏在你脚上。你走一步，它走一步。',
      '你想去倒水，它挡在门口，仰头看你，没有让开的意思。'
    ],
    weak: [
      '它没什么力气。玩了两下就趴下，肚子在响。',
      '它扑了一下，没起来。它自己也愣了一下。'
    ]
  },
  teach: {
    1: [
      '你教它坐下。它坐下了，但屁股一直在轻微地往上飘。',
      '你伸出手指，它盯着看了很久，然后把自己的手放上来。'
    ],
    2: [
      '它学会了把妙脆角顶在头上不掉。这没什么用，但它很开心。',
      '它开始模仿你翻书。书是倒的。',
      '它学会了你伸左手它就抬左爪。伸右手的时候它想了很久。'
    ],
    3: [
      '它现在会自己把东西摆整齐了。虽然摆得不对。',
      '你教一样，它学一样，然后自己往里加点别的。',
      '它开始在你做事的时候蹲在旁边看，很认真地看。'
    ],
    tired: [
      '它听了一半就开始打瞌睡，脑袋一点一点的。',
      '它把爪子按在你手上，止住了你继续讲。',
      '它扭头走了。走到一半又回来，坐得离你远了一点。'
    ],
    maxed: [
      '你已经没什么可教的了。它比你以为的学得快。',
      '它看着你做了一遍，然后自己做对了。你有点高兴，也有点别的东西。'
    ]
  },
  out: {
    gift: [
      '它回来了，嘴里叼着一片很大的叶子，放到你脚边。它大概觉得这个能当伞。',
      '它带回一粒圆圆的石头，放在你自己也没放东西的位置。',
      '它叼回半包妙脆角——不知道是捡的，还是从谁那里顺的。',
      '它带回一张纸，上面有歪歪扭扭的笔迹：「我可以和你做朋友吗」。它不知道那是给谁的。',
      '它回来了，头顶的妙脆角上挂着一根草，自己不知道。'
    ],
    hurt: [
      '它回来得比平时晚。左耳边上有一道小口子，它不让你碰。',
      '它一瘸一拐地进门，坐下后一直舔自己的脚。',
      '它身上有泥，还有一道擦伤。你给它擦的时候，它一直在抖。'
    ],
    other: [
      '它身上有别人的味道。很淡，但你闻出来了。',
      '它回来时特别兴奋，绕着你转圈，像在讲一件你听不懂的事。',
      '它脖子上沾了一小撮不是它自己的毛。'
    ],
    empty: [
      '它什么都没带回来，但进门时蹦得很高。今天它过得很开心。',
      '它回来时满身是风的味道，趴下就睡着了。',
      '它空手回来，走了两步又回头看了一眼门外。'
    ],
    late: [
      '它回来得越来越晚。今天天黑了才听见门口有动静。',
      '你把门留着。它半夜才进来，轻手轻脚的。'
    ]
  },
  idle: {
    sleep: [
      '你忙的时候，它自己爬到窗台上睡了。阳光移过去，它跟着挪。',
      '它在你桌下转了三圈，最后趴在你的脚背上。',
      '它在窝里缩成一个球，妙脆角露在外面，像两个小旗子。'
    ],
    sneak: [
      '它偷吃了。你回来时，它嘴角有碎屑，正在非常努力地舔。',
      '柜子门开着一条缝。它坐在旁边，一脸无辜，但肚子圆得不像话。',
      '它把你藏起来的那包撕开了。它甚至没有藏起来。'
    ],
    wait: [
      '它在门口坐了很久。你回来的时候，它已经在那儿睡着了。',
      '它把你的拖鞋挪到了窝里，然后自己躺进去。',
      '它今天没做什么。就是在你椅子旁边转来转去。'
    ],
    smart: [
      '它自己找到了吃的。柜子门是开的，它坐在下面，看着你。',
      '它学会了自己开门。你回来时，门虚掩着。'
    ]
  }
};

/* ---------- 视图 ---------- */
function show(id){
  var vs = document.querySelectorAll('.view');
  for (var i=0;i<vs.length;i++) vs[i].classList.remove('active');
  document.getElementById(id).classList.add('active');
}

document.getElementById('welcomePet').innerHTML = petSVG(1, 'happy');

document.getElementById('btnAdopt').addEventListener('click', function(){
  renderPick();
  show('v-adopt');
});

function renderPick(){
  var row = document.getElementById('pickRow');
  var labels = ['左边那只', '中间那只', '右边那只'];
  row.innerHTML = '';
  for (var k=0;k<3;k++){
    var d = document.createElement('div');
    d.className = 'pick';
    d.setAttribute('data-kind', k);
    d.innerHTML = petSVG(k, 'idle') + '<div class="pick-label">' + labels[k] + '</div>';
    d.addEventListener('click', function(){
      var all = row.querySelectorAll('.pick');
      for (var j=0;j<all.length;j++) all[j].classList.remove('on');
      this.classList.add('on');
      picked = parseInt(this.getAttribute('data-kind'), 10);
      document.getElementById('adoptHint').textContent = '它歪了歪头。';
      var b = document.getElementById('btnConfirm');
      b.style.opacity = '1'; b.style.pointerEvents = 'auto';
    });
    row.appendChild(d);
  }
}

document.getElementById('btnConfirm').addEventListener('click', function(){
  if (picked === null) return;
  S = newState(picked);
  if (picked === 0) S.fear = 1;
  if (picked === 1) S.wild = 1;
  if (picked === 2) S.full = 6;
  S.lastText = '它进了屋，先绕着房间走了一圈，然后在你脚边坐下。';
  save();
  show('v-daily');
  renderDaily();
});

/* ---------- 行动定义（副标题随状态变） ---------- */
var ACTIONS = [
  {k:'feed',  t:'喂它吃饭', d:function(){ return S.fedToday >= 1 ? '它今天已经吃过了' : (S.full >= 8 ? '它还不太饿' : '它在碗边看你'); }},
  {k:'play',  t:'陪它玩',   d:function(){ return S.full <= 2 ? '它没力气，会玩不动' : '举高妙脆角，它会蹦'; }},
  {k:'teach', t:'教它本事', d:function(){ return S.smart >= 8 ? '已经没什么可教了' : '坐下、抬手、顶角'; }},
  {k:'out',   t:'放它出门', d:function(){ return S.wild >= 7 ? '它现在出门就不想回' : '外面有别的奶濛'; }},
  {k:'idle',  t:'今天很忙，不管它', d:function(){ return S.smart >= 6 ? '它会自己找吃的' : '它自己会找事做'; }, wide:true}
];

/* ---------- 标签 / 趋势 ---------- */
function tags(){
  var t = [];
  if (S.full <= 2) t.push({k:'hungry', s:'饿得慌'});
  else if (S.full >= 9) t.push({k:'stuffed', s:'撑得不想动'});
  else if (S.full >= 7) t.push({k:'fed', s:'刚吃饱'});
  if (S.spoiled >= 5) t.push({k:'spoiled', s:'被惯坏了'});
  else if (S.spoiled >= 2.5) t.push({k:'pick', s:'有点挑食'});
  if (S.bond >= 7) t.push({k:'clingy', s:'离不开你'});
  else if (S.bond >= 4) t.push({k:'warm', s:'愿意靠近你'});
  else if (S.bond <= 1) t.push({k:'distant', s:'有点疏远'});
  if (S.wild >= 6) t.push({k:'wild', s:'野惯了'});
  else if (S.wild >= 3) t.push({k:'wander', s:'想往外跑'});
  if (S.smart >= 6) t.push({k:'smart', s:'会不少东西'});
  else if (S.smart >= 3) t.push({k:'learned', s:'学会了一点'});
  if (S.fear >= 5) t.push({k:'timid', s:'怕生'});
  if (S.rule >= 2) t.push({k:'rule', s:'记得规矩'});
  if (S.mood <= 2) t.push({k:'low', s:'蔫蔫的'});
  return t.slice(0, 3);
}

function routeScores(){
  var a = S.acts;
  return {
    food:  a.feed + S.spoiled * 0.30,
    close: a.play + Math.max(0, S.bond - 4) * 0.35,
    smart: a.teach + S.smart * 0.30,
    wild:  a.out + S.wild * 0.25,
    alone: a.idle + Math.max(0, 3 - S.bond) * 0.35
  };
}
var ROUTE_KEY = {food:'feed', close:'play', smart:'teach', wild:'out', alone:'idle'};
function leadRoute(){
  var r = routeScores(), a = S.acts;
  var total = a.feed + a.play + a.teach + a.out + a.idle;
  var order = Object.keys(r).sort(function(x, y){ return r[y] - r[x]; });
  for (var i = 0; i < order.length; i++){
    var k = order[i];
    var main = a[ROUTE_KEY[k]] || 0;
    // 从分最高的路线往下找，第一条占到 36% 的就是主导路线
    if (total >= 5 && main / total >= 0.36) return {route:k, score:r[k], share:main/total};
  }
  return {route:'plain', score:r[order[0]], share:0};
}
function archLine(){
  var L = leadRoute().route;
  var m = {
    food: '它开始盯着你手里有没有吃的。',
    close: '它越来越跟着你走。',
    smart: '它在偷偷学你做事。',
    wild: '它常常看那扇门。',
    alone: '它习惯了自己待着。',
    plain: '它还是刚到那天的样子。'
  };
  return m[L] || '';
}

/* ---------- 渲染 ---------- */
function renderDaily(){
  var days = document.getElementById('days');
  days.innerHTML = '';
  for (var i=1;i<=7;i++){
    var d = document.createElement('div');
    d.className = 'dot' + (i < S.day ? ' done' : (i === S.day ? ' now' : ''));
    days.appendChild(d);
  }
  document.getElementById('daytxt').textContent = '第 ' + S.day + ' 天 · ' + (S.slot === 0 ? '早上' : '晚上');
  document.getElementById('arch').textContent = archLine();

  var wrap = document.getElementById('petWrap');
  wrap.innerHTML = petSVG(S.kind, S.expr);
  wrap.classList.remove('hop');
  bindPetTap();

  renderTags(null);
  document.getElementById('bubble').textContent = S.lastText || moodLine();
  renderActions();
  save();
}

function renderTags(highlight){
  var box = document.getElementById('tags');
  box.innerHTML = '';
  var ts = tags();
  if (!ts.length){
    var e = document.createElement('div');
    e.className = 'tag';
    e.textContent = '还看不出什么';
    box.appendChild(e);
    return;
  }
  ts.forEach(function(t){
    var el = document.createElement('div');
    el.className = 'tag' + (highlight === t.s ? ' hot new' : '');
    el.textContent = t.s;
    box.appendChild(el);
  });
}

function moodLine(){
  if (S.full <= 2) return '它的肚子在响。它站在碗边，看着你。';
  if (S.fear >= 5) return '它缩在角落，听见动静就抬头。';
  if (S.mood <= 2) return '它趴着，头上的妙脆角垂下来了。';
  if (S.wild >= 6) return '它蹲在门口，一直看那扇门。';
  if (S.bond >= 8) return '你一动，它就抬头。';
  if (S.smart >= 7) return '它自己在角落里摆弄什么东西，没理你。';
  return '它坐在那儿，圆圆的一团，偶尔「濛」一声。';
}

function renderActions(){
  var box = document.getElementById('actions');
  box.innerHTML = '';
  ACTIONS.forEach(function(a){
    var b = document.createElement('button');
    b.className = 'act' + (a.wide ? ' wide' : '');
    b.innerHTML = '<span class="t">' + a.t + '</span><span class="d">' + a.d() + '</span>';
    b.addEventListener('click', function(){ doAction(a.k); });
    box.appendChild(b);
  });
  document.getElementById('delta').innerHTML = '';
}

function renderContinue(){
  var box = document.getElementById('actions');
  box.innerHTML = '';
  var b = document.createElement('button');
  b.className = 'act-next';
  b.textContent = '继续 →';
  b.addEventListener('click', advance);
  box.appendChild(b);
}

function bindPetTap(){
  var wrap = document.getElementById('petWrap');
  wrap.onclick = function(){
    wrap.classList.remove('hop');
    void wrap.offsetWidth;
    wrap.classList.add('hop');
  };
}
