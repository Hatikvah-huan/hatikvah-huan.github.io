/* =========================================================
   微信外壳 · 第一层（拟真版）
   微信 / 通讯录 / 发现 / 我 —— 纯界面，无后端、无外部请求
   改数据只动 CHATS 与 CONTACTS 两处
   ========================================================= */
(function(){

  var AV = {
    green:['#3fb984','#6fd7a8'],
    blue:['#5b8def','#8eb7ff'],
    orange:['#f0a33c','#ffc76b'],
    red:['#ef6a5c','#ff9a90'],
    purple:['#8b7bec','#b3a6ff'],
    teal:['#26b6a5','#63d9c9'],
    gray:['#9aa7b8','#c3cddb'],
    pink:['#ec7ba6','#ffabc8'],
    dark:['#4b5b6b','#76889a'],
    sky:['#59a9e8','#93cbf5']
  };

  var CHATS = [
    {name:'校园集市',     av:'green',  label:'市', msg:'苹果手表也能看课表了',        time:'3月8日', pinned:true, mute:true},
    {name:'文件传输助手', av:'green',  label:'⇄', msg:'[链接] B站2026年度报告来啦！', time:'18:32',  pinned:true},
    {name:'64课时项目制', av:'blue',   label:'课', msg:'李老师: 学生答辩时提交材料…', time:'9:14',   pinned:true, mute:true},
    {name:'郭玉苗',       av:'orange', label:'郭', msg:'👌',                          time:'昨天'},
    {name:'一家人',       av:'red',    label:'家', msg:'妈妈: 家里没有青菜了，就萝卜…', time:'昨天',  unread:3, mute:true},
    {name:'日程表',       av:'gray',   label:'日', msg:'[图片]',                       time:'昨天'},
    {name:'银行服务',     av:'dark',   label:'行', msg:'交易成功提醒',                  time:'周六',  mute:true},
    {name:'心影',         av:'purple', label:'影', msg:'1',                           time:'周六'},
    {name:'炊烟升起',     av:'pink',   label:'炊', msg:'[链接] 分级阅读第 3 期',         time:'周六'},
    {name:'宿舍六人组',   av:'teal',   label:'宿', msg:'老三: 谁在楼上跳绳啊',          time:'周五',  unread:12},
    {name:'机器人小助手', av:'blue',   label:'助', msg:'你的课表已同步完成',            time:'周四'}
  ];

  var STAR = ['妈妈','李老师','郭玉苗'];

  var CONTACTS = [
    {g:'A', n:['阿泽','安妮']},
    {g:'C', n:['炊烟升起','陈工']},
    {g:'G', n:['郭玉苗','高数助教']},
    {g:'L', n:['李老师','老周']},
    {g:'M', n:['妈妈','面包店老板']},
    {g:'W', n:['王同学','吴工']},
    {g:'Z', n:['张张','赵师傅','周队']}
  ];

  var $ = function(id){ return document.getElementById(id); };
  function el(tag, cls, html){
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html !== undefined) d.innerHTML = html;
    return d;
  }
  function avHTML(label, key, extra){
    var c = AV[key] || AV.gray;
    return '<div class="avatar' + (extra || '') + '" style="--a:' + c[0] + ';--b:' + c[1] + '">' + label + '</div>';
  }
  function pick(name){
    var colors = ['green','blue','orange','purple','teal','pink','gray','red','sky'];
    return colors[(name.charCodeAt(0) + name.length) % colors.length];
  }

  /* ---------- 轻提示 ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg){
    if (!toastEl){
      toastEl = el('div', '', '');
      toastEl.id = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('on'); }, 1500);
  }

  /* ---------- 会话行 ---------- */
  var BELL = '<span class="bell"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M7.5 9.5a4.5 4.5 0 0 1 9 0c0 3.6 1.4 5 1.4 5H6.1s1.4-1.4 1.4-5Z"/><path d="M10.4 17.5a1.9 1.9 0 0 0 3.2 0"/><path d="M3.8 3.8l16.4 16.4"/></svg></span>';

  function chatRow(c){
    var row = el('div', 'row');
    var unread = '';
    if (c.unread > 0){
      unread = c.unread > 99
        ? '<span class="badge">···</span>'
        : '<span class="badge' + (c.unread < 10 ? ' sm' : '') + '">' + c.unread + '</span>';
    }
    row.innerHTML =
      avHTML(c.label, c.av, '') +
      '<div class="row-main">' +
        '<div class="row-top"><span class="row-name">' + c.name + '</span>' +
          '<span class="row-time">' + c.time + '</span></div>' +
        '<div class="row-bot"><span class="row-msg">' + c.msg + '</span>' +
          (c.mute ? BELL : '') + unread + '</div>' +
      '</div>';
    row.onclick = function(){ toast('「' + c.name + '」的聊天页在第二层'); };
    return row;
  }

  var pinnedBox = $('pinnedBox'), listBox = $('chatList');
  CHATS.filter(function(c){ return c.pinned; }).forEach(function(c){ pinnedBox.appendChild(chatRow(c)); });
  CHATS.filter(function(c){ return !c.pinned; }).forEach(function(c){ listBox.appendChild(chatRow(c)); });

  /* 折叠置顶 */
  var folded = false;
  $('foldBar').onclick = function(){
    folded = !folded;
    pinnedBox.classList.toggle('collapsed', folded);
    $('foldText').textContent = folded ? '展开置顶聊天' : '折叠置顶聊天';
    $('foldBar').querySelector('svg').style.transform = folded ? 'rotate(180deg)' : 'rotate(0deg)';
  };

  /* ---------- 通讯录 ---------- */
  function personRow(name, isStar){
    var row = el('div', 'row');
    row.innerHTML = avHTML(name.slice(0, 1), pick(name), '') +
      '<div class="row-main"><span class="row-name">' + name + '</span></div>';
    row.onclick = function(){ toast(name + ' 的资料页在第二层'); };
    return row;
  }

  var starBox = $('starBox');
  STAR.forEach(function(n){ starBox.appendChild(personRow(n, true)); });

  var idx = $('contactIdx');
  CONTACTS.forEach(function(sec){
    var h = el('div', 'idx-h', sec.g);
    h.id = 'grp-' + sec.g;
    idx.appendChild(h);
    sec.n.forEach(function(n){ idx.appendChild(personRow(n, false)); });
  });

  /* 右侧字母索引条 */
  var LETTERS = ['↑','☆'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split(''));
  var bar = $('idxBar');
  LETTERS.forEach(function(L){
    var b = el('b', '', L);
    b.onclick = function(){
      bar.querySelectorAll('b').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
      var t = document.getElementById('grp-' + L);
      if (t){ t.scrollIntoView({block:'start'}); }
      else if (L === '☆'){ starBox.scrollIntoView({block:'start'}); }
    };
    bar.appendChild(b);
  });

  /* ---------- 发现 / 我 的占位行 ---------- */
  document.querySelectorAll('[data-toast]').forEach(function(r){
    r.onclick = function(){ toast(r.getAttribute('data-toast')); };
  });

  /* ---------- 底部标签 ---------- */
  var TITLES = {chats:'微信(167)', contacts:'通讯录', discover:'发现', me:''};
  var tabs = document.querySelectorAll('.tab');
  var btnMore = $('btnMore'), navRight = $('navRight'), navBtn = $('btnSearch');

  function applyNav(target){
    btnMore.classList.toggle('hide', target !== 'chats');
    navRight.classList.toggle('hide', target === 'me');
    $('navTitle').textContent = TITLES[target];
    document.body.classList.toggle('me-mode', target === 'me');
  }

  tabs.forEach(function(t){
    t.onclick = function(){
      var target = t.getAttribute('data-page');
      tabs.forEach(function(x){ x.classList.toggle('active', x === t); });
      document.querySelectorAll('.page').forEach(function(p){
        p.classList.toggle('active', p.id === 'page-' + target);
      });
      applyNav(target);
    };
  });

  /* ---------- 顶栏按钮 ---------- */
  $('btnSearch').onclick = function(){ toast('搜索页在第二层'); };
  $('btnAdd').onclick = function(){ toast('发起群聊 / 添加朋友 / 扫一扫'); };
  $('btnMore').onclick = function(){ toast('标记已读 / 折叠置顶 / 清空未读'); };

})();
