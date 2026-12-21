/* =========================================================
   饲养奶濛 · 第二层：和奶濛的私聊
   它不是会说话的东西，所以回你的只有「濛」和它做的动作。
   所有回复都按当前状态（饿、黏、野、怕）挑，不是随机鸡汤。
   ========================================================= */
(function(){
  var KEY = 'naimeng_chat_v1';
  var page = document.getElementById('chatPage');
  var body = document.getElementById('chatBody');
  var wrap = document.getElementById('chatInput');
  var ta   = document.getElementById('ciText');
  var sendBtn = document.getElementById('ciSend');
  var titleEl = document.getElementById('chatTitle');
  var countEl = document.getElementById('chatCount');
  var dot   = document.getElementById('ceDot');
  var entry = document.getElementById('btnChat');

  var msgs = loadMsgs(), unread = 0, opened = false, snap = {}, autoDone = {};
  var PET_NAME = '奶濛';

  /* ---------- 基础 ---------- */
  function hasS(){ return typeof S !== 'undefined' && S && S.day; }
  function d(){ return hasS() ? S.day : 1; }
  function sl(){ return hasS() ? S.slot : 0; }
  function loadMsgs(){ try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ return []; } }
  function saveMsgs(){ try { localStorage.setItem(KEY, JSON.stringify(msgs.slice(-200))); } catch(e){} }
  function rnd(a){ return a[Math.floor(Math.random() * a.length)]; }
  function el(tag, cls, html){
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function toast(msg){
    var t = el('div', 'chat-toast', msg);
    page.appendChild(t);
    setTimeout(function(){ t.classList.add('on'); }, 10);
    setTimeout(function(){ t.classList.remove('on'); setTimeout(function(){ if(t.parentNode) t.parentNode.removeChild(t); }, 220); }, 1500);
  }

  /* ---------- 头像 ---------- */
  function petAV(){
    var kind = hasS() ? S.kind : 1;
    try { return petSVG(kind, 'idle'); } catch(e){ return ''; }
  }
  function avBox(who){
    if (who === 'me') return '<div class="av">H</div>';
    return '<div class="av">' + petAV() + '</div>';
  }

  /* ---------- 渲染 ---------- */
  function divider(txt){ return el('div', 'divider', txt); }
  var WAVE = '<svg viewBox="0 0 40 16" width="30" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
    '<path d="M2 8h2M7 5.5v5M12 3.5v9M17 5v6M22 2.6v10.8M27 5.4v5.2M32 7v2"/></svg>';
  function bubbleHTML(m){
    if (m.v){
      return avBox(m.w) + '<div class="bub voice" data-voice="1">' +
        '<i class="vw">' + WAVE + '</i><b class="vt">' + (m.len || 2) + '″</b></div>';
    }
    var act = m.t.charAt(0) === '（';
    return avBox(m.w) +
      '<div class="bub' + (act && m.w === 'p' ? ' act' : '') + '">' +
        (act && m.w === 'p' ? '<span class="acttxt">' + m.t + '</span>' : m.t) +
      '</div>';
  }
  function render(){
    body.innerHTML = '';
    var lastKey = '';
    msgs.forEach(function(m){
      var k = 'D' + m.d + (m.s ? 'P' : 'A');
      if (k !== lastKey){ body.appendChild(divider('第 ' + m.d + ' 天 · ' + (m.s ? '晚上' : '早上'))); lastKey = k; }
      var row = el('div', 'msg' + (m.w === 'me' ? ' me' : ''));
      row.innerHTML = bubbleHTML(m);
      body.appendChild(row);
    });
    scrollBottom();
  }
  function scrollBottom(){
    setTimeout(function(){ body.scrollTop = body.scrollHeight; }, 20);
  }
  function updateBadge(){
    if (unread > 0){
      countEl.textContent = unread > 99 ? '99+' : unread;
      countEl.style.display = '';
      dot.classList.add('on');
    } else {
      countEl.textContent = '';
      countEl.style.display = 'none';
      dot.classList.remove('on');
    }
  }
  function setTypingTitle(on){
    titleEl.textContent = on ? PET_NAME + ' 正在输入…' : PET_NAME;
  }
  function showTip(){
    var t = el('div', 'msg typing');
    t.innerHTML = '<div class="av">' + petAV() + '</div><div class="bub typing"><i></i><i></i><i></i></div>';
    body.appendChild(t); scrollBottom();
  }
  function hideTip(){
    var t = body.querySelector('.msg.typing');
    if (t && t.parentNode) t.parentNode.removeChild(t);
  }
  function push(who, text, quiet){
    msgs.push({ w: who, t: text, d: d(), s: sl() });
    saveMsgs();
    if (who === 'p' && !opened && !quiet) { unread++; updateBadge(); }
    render();
  }

  /* ---------- 奶濛说话（动作 + 濛） ---------- */
  function say(lines){
    var arr = (lines || []).filter(Boolean);
    if (!arr.length) return;
    var i = 0, typing = true;
    setTypingTitle(true);
    (function step(){
      if (i >= arr.length){ typing = false; setTypingTitle(false); hideTip(); return; }
      showTip();
      var t = arr[i++];
      var isV = t.indexOf('VOICE:') === 0;
      var wait = isV ? 700 : 460 + Math.min(1250, t.length * 30);
      setTimeout(function(){
        hideTip();
        if (isV){
          msgs.push({ w: 'p', v: 1, len: parseInt(t.split(':')[1], 10) || 2, d: d(), s: sl() });
          saveMsgs();
          if (!opened) { unread++; updateBadge(); }
          render();
        } else push('p', t, false);
        step();
      }, wait);
    })();
  }

  /* ---------- 回复内容（按状态） ---------- */
  function rFood(){
    if (S.full <= 2) return ['（它站在空碗边上，一直看你的手。）', '濛……', '（它把碗往你脚边推了一下。）'];
    if (S.spoiled >= 4.5) return ['（它闻了闻，把脸扭到一边。）', '濛。', '（最近它开始挑了。）'];
    if (S.full >= 8) return ['（它躺平了，肚皮朝上，一动不动。）', '濛——'];
    if (S.day <= 2) return ['（它把整张脸埋进碗里，吃完抬起头，胡子上沾了一圈。）', '濛！'];
    return ['（它走到碗边坐下，抬头等你。）', '濛。', '（吃两口，会停下来看你一次。）'];
  }
  function rPlay(){
    if (S.full <= 2) return ['（它站起来，又坐下了。）', '（肚子在响。）', '濛……'];
    if (S.bond >= 8) return ['（它扑过来，挂在你手上不肯松。）', '濛濛濛。'];
    if (S.mood <= 2) return ['（它把爪子搭在你手上，很轻。）', '濛。'];
    return ['（你把妙脆角举高，它蹦了三下，第三下摔坐在地上。）', '濛！', '（然后又立刻站起来，等你再举。）'];
  }
  function rTeach(){
    if (S.smart >= 8) return ['（它看了你一眼，自己把动作做了一遍。）', '（做得比你好。）'];
    if (S.mood <= 2) return ['（它听了一半就开始打瞌睡，脑袋一点一点的。）', '濛……'];
    return ['（它盯着你的手看了很久，然后把自己的爪子放上来。）', '濛？'];
  }
  function rOut(){
    if (S.wild >= 6) return ['（它蹲在门口，一直看那扇门。）', '（你叫它，它没回头。）'];
    if (S.fear >= 5) return ['（它退到角落，把妙脆角压低了。）', '（它不想出去。）'];
    return ['（它站在门口，回头看了你一下，才出去。）', '濛。'];
  }
  function rSorry(){
    if (S.bond >= 7) return ['（它从窝里出来，绕着你走了两圈。）', '（然后把你的拖鞋挪到你脚边。）'];
    if (S.bond <= 2) return ['（它抬头看了你一下，又低下去。）', '濛。'];
    return ['（它没动，只是把头转了转。）', '（过了一会儿，它自己过来了。）'];
  }
  function rLove(){
    if (S.bond >= 8) return ['（它把整个身体靠在你腿上，很沉。）', '濛——', '（它睡着了。）'];
    return ['（它歪了歪头，把妙脆角往你这边偏了一点。）', '濛。'];
  }
  function rFear(){
    if (S.fear >= 5) return ['（它不让你碰左边耳朵那一块。）', '（但它没有躲开。）'];
    return ['（它把爪子搭在你手上。）', '濛。'];
  }
  function rWho(){
    return ['（它看着你，把脑袋歪到一边。）', '濛？', '（它不知道自己叫什么，也不知道自己只有七天。）'];
  }
  function rSleep(){
    if (sl() === 1) return ['（它缩成一个球，妙脆角露在外面。）', '（呼吸很轻。）'];
    return ['（它打了个哈欠，眼睛眯起来。）', '濛……'];
  }
  function rMorning(){
    return ['（它在门口坐着，看见你就站起来了。）', '濛。', '（尾巴在原地抖。）'];
  }
  function rDefault(){
    var pool = [
      ['（它抬头看了你一眼，又把头放回爪子上。）', '濛。'],
      ['（它走过来，在你脚边坐下，什么也不做。）'],
      ['（它把一只爪子搭在你鞋上。）', '濛？'],
      ['（它绕着你转了一圈，回到原来的位置。）']
    ];
    if (S.full <= 2) pool.push(['（它一直在看你的手。）', '（你手上没有吃的。）']);
    if (S.wild >= 6) pool.push(['（它又去看门了。）', '（门是关着的。）']);
    if (S.smart >= 6) pool.push(['（它在摆弄一个瓶盖，摆得很认真。）', '（摆得不对，但它很满意。）']);
    if (S.bond >= 8) pool.push(['（它跟到门口，又跟回来。）', '（你走一步，它走一步。）']);
    if (S.mood <= 2) pool.push(['（它趴着，妙脆角垂下来。）', '濛……']);
    if (S.rule >= 2) pool.push(['（它坐得很端正，像在等你说可以了。）']);
    return rnd(pool);
  }

  var RULES = [
    { k: ['饿', '吃', '饭', '碗', '妙脆角', '零食', '喂'], f: rFood },
    { k: ['玩', '\u966A', '球', '跳', '闹', '逗', '一起'], f: rPlay },
    { k: ['教', '学', '坐', '握手', '本事', '机灵'], f: rTeach },
    { k: ['出去', '外面', '门', '野', '回来'], f: rOut },
    { k: ['对不起', '抱歉', '没顾上', '忙', '晚了', '忘'], f: rSorry },
    { k: ['喜欢', '想你', '想我', '想', '爱', '抱', '乖', '好孩子', '谢谢'], f: rLove },
    { k: ['怕', '别怕', '不怕', '疼', '伤'], f: rFear },
    { k: ['你是谁', '名字', '叫什么', '几岁'], f: rWho },
    { k: ['晚安', '睡', '困'], f: rSleep },
    { k: ['早', '早安', '醒了'], f: rMorning }
  ];

  function replyFor(text){
    var hit = null;
    for (var i = 0; i < RULES.length; i++){
      var r = RULES[i];
      for (var j = 0; j < r.k.length; j++){
        if (text.indexOf(r.k[j]) >= 0){ hit = r; break; }
      }
      if (hit) break;
    }
    if (!hit) return rDefault();
    try { return hit.f(); } catch(e){ return rDefault(); }
  }

  /* ---------- 主动发消息 ---------- */
  function autoDay(){
    if (!msgs.length) return;
    var L;
    if (S.full <= 2) L = ['（碗是空的。）', '（它坐在碗边，看着你。）', '濛……'];
    else if (S.ev && S.ev.hurt && !autoDone.hurt){ autoDone.hurt = 1; L = ['（它左耳边有一道小口子。）', '（它不让你碰。）']; }
    else if (S.bond >= 8) L = ['（你一进门，它就从窝里出来了。）', '濛。'];
    else if (S.wild >= 6) L = ['（它蹲在门口，看那扇门。）'];
    else if (S.smart >= 6) L = ['（它在角落里摆弄什么，听见你回来，装作没听见。）'];
    else if (S.fear >= 5) L = ['（它往角落退了一点。）', '（然后又停住了。）'];
    else if (S.mood <= 2) L = ['（它趴着，妙脆角垂下来。）', '濛……'];
    else {
      var pool = [
        ['（它抬头看了你一眼。）', '濛。'],
        ['（它从窝里走出来，在你脚边停下。）'],
        ['（它把妙脆角朝你这边偏了一点。）', '濛。'],
        ['（它坐在那儿，看你把外套挂好。）']
      ];
      var last = '';
      for (var q = msgs.length - 1; q >= 0; q--){ if (msgs[q].w === 'p' && msgs[q].t){ last = msgs[q].t; break; } }
      var pick = rnd(pool), guard = 0;
      while (pick[0] === last && guard++ < 6) pick = rnd(pool);
      L = pick;
    }
    say(L);
  }
  function autoAct(){
    if (!msgs.length) return;
    if (S.ev && S.ev.hurt && !autoDone.hurt){ autoDone.hurt = 1; return say(['（它回来得比平时晚，走路有点瘸。）', '（它不让你看那只脚。）']); }
    var pool = [];
    if (S.full <= 2) pool.push(['（它又去看碗了。）', '（碗是空的。）']);
    if (S.bond >= 7) pool.push(['（它跟在你后面，一直跟到门口。）']);
    if (S.wild >= 5) pool.push(['（它身上有外面的味道。）']);
    if (S.smart >= 5) pool.push(['（它把你放歪的东西摆正了，摆得不对。）']);
    if (S.spoiled >= 4) pool.push(['（它闻了闻碗，把碗推开了。）']);
    if (S.mood <= 2) pool.push(['（它没起来。）']);
    if (!pool.length){
      if (Math.random() < 0.35) say([rnd(['（它抬头看了你一眼。）', '（它在你脚边坐下。）', '（它把妙脆角转了半圈。）'])]);
      return;
    }
    var lines = rnd(pool);
    if (Math.random() < 0.22) lines = ['VOICE:' + (1 + Math.floor(Math.random() * 3))].concat(lines);
    say(lines);
  }

  /* ---------- 开合 ---------- */
  function seed(unreadMark){
    var lines = [];
    if (hasS() && S.full <= 4) lines = ['（它在你门口坐下，抬头看你。）', '（碗还空着。）'];
    else lines = ['（它在你门口坐下，抬头看你。）', '濛。'];
    lines.forEach(function(t){ msgs.push({ w: 'p', t: t, d: d(), s: sl() }); });
    saveMsgs();
    if (unreadMark){ unread = msgs.length; updateBadge(); }
    render();
  }
  function openChat(){
    opened = true; unread = 0; updateBadge();
    page.classList.add('on');
    if (!msgs.length) seed(false);
    render();
    setTimeout(function(){ body.scrollTop = body.scrollHeight; }, 60);
  }
  function closeChat(){
    opened = false;
    page.classList.remove('on');
    ta.blur();
  }

  /* ---------- 输入 ---------- */
  function syncInputMode(){
    var has = ta.value.trim().length > 0;
    wrap.classList.toggle('typing-mode', has);
    ta.style.height = 'auto';
    ta.style.height = Math.min(74, ta.scrollHeight) + 'px';
  }
  function send(){
    var v = ta.value.trim();
    if (!v) return;
    push('me', v, true);
    ta.value = ''; syncInputMode();
    var back = replyFor(v);
    if (Math.random() < 0.18) back = back.concat(rnd([['（它凑近了一点。）'], ['濛。'], ['（它在等你继续说。）']]));
    say(back);
  }

  /* ---------- 事件绑定 ---------- */
  entry.addEventListener('click', openChat);
  document.getElementById('chatBack').addEventListener('click', closeChat);
  sendBtn.addEventListener('click', send);
  ta.addEventListener('input', syncInputMode);
  ta.addEventListener('keydown', function(e){
    if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); send(); }
  });
  body.addEventListener('click', function(e){
    var v = e.target.closest ? e.target.closest('.bub.voice') : null;
    if (v) toast('（点开来只有风声，和一声很轻的「濛」。）');
  });
  document.getElementById('ciVoice').addEventListener('click', function(){ toast('它听不懂语音，只会「濛」'); });
  document.getElementById('ciFace').addEventListener('click', function(){ toast('表情（待接入）'); });

  var sheetWrap = null;
  document.getElementById('chatMore').addEventListener('click', function(){
    if (!sheetWrap){
      sheetWrap = el('div', 'chat-sheet-wrap');
      sheetWrap.innerHTML = '<div class="chat-sheet">' +
        '<button data-a="clear">清空聊天记录</button>' +
        '<button data-a="top">回到最新一条</button>' +
        '<button class="cancel" data-a="cancel">取消</button>' +
      '</div>';
      page.appendChild(sheetWrap);
      sheetWrap.addEventListener('click', function(e){
        if (e.target === sheetWrap){ sheetWrap.classList.remove('on'); return; }
        var a = e.target.getAttribute('data-a');
        if (!a) return;
        sheetWrap.classList.remove('on');
        if (a === 'clear'){ msgs = []; saveMsgs(); unread = 0; updateBadge(); render(); toast('已清空'); }
        if (a === 'top'){ body.scrollTop = body.scrollHeight; }
      });
    }
    sheetWrap.classList.add('on');
  });

  /* 新开一局时把聊天也清掉 */
  ['btnAgain', 'btnRestart'].forEach(function(id){
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function(){ msgs = []; saveMsgs(); unread = 0; updateBadge(); autoDone = {}; });
  });

  /* ---------- 轮询游戏状态，触发主动消息 ---------- */
  function actsSum(){
    if (!hasS() || !S.acts) return 0;
    var a = S.acts;
    return (a.feed||0) + (a.play||0) + (a.teach||0) + (a.out||0) + (a.idle||0);
  }
  setInterval(function(){
    var daily = document.querySelector('#v-daily.active');
    entry.classList.toggle('show', !!daily && hasS());
    if (!hasS()) return;
    var sum = actsSum();
    if (snap.day === undefined){
      snap = { day: S.day, slot: S.slot, sum: sum };
      if (!msgs.length && daily) seed(true);
      return;
    }
    if (S.day !== snap.day || S.slot !== snap.slot){
      var newDay = S.day !== snap.day;
      snap.day = S.day; snap.slot = S.slot; snap.sum = sum;
      if (newDay) autoDay();
      else if (Math.random() < 0.5) autoAct();
      return;
    }
    if (sum !== snap.sum){
      snap.sum = sum;
      if (Math.random() < 0.8) autoAct();
    }
  }, 700);

  updateBadge();
})();
