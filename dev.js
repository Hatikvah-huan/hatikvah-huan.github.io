/* =========================================================
   开发者面板 · 只在地址带 ?dev=1 时启用
   正常访问不加载任何东西，不影响存档，不影响判定
   ========================================================= */
(function(){
  if (!/[?&]dev=1(&|$)/.test(location.search)) return;

  var STATS = [
    ['full','吃饱'], ['bond','亲密'], ['wild','野性'], ['smart','本事'],
    ['mood','心情'], ['spoiled','惯坏'], ['fear','怕生'], ['rule','规矩']
  ];
  var ACTS = [['feed','喂食'], ['play','陪玩'], ['teach','教本事'], ['out','放出门'], ['idle','不管它']];

  var css = document.createElement('style');
  css.textContent =
    '#devbtn{position:fixed;right:10px;bottom:10px;z-index:9998;font:600 11px/1 -apple-system,sans-serif;' +
      'color:#fff;background:#2b2b2b;border:none;border-radius:999px;padding:8px 12px;opacity:.7}' +
    '#devbtn:active{opacity:1}' +
    '#devpanel{position:fixed;left:0;right:0;bottom:0;z-index:9999;display:none;' +
      'max-height:64vh;overflow-y:auto;padding:12px 14px 20px;border-radius:16px 16px 0 0;' +
      'background:rgba(26,24,22,.97);color:#eee;font:12px/1.55 -apple-system,"PingFang SC",sans-serif;' +
      'box-shadow:0 -8px 30px rgba(0,0,0,.4)}' +
    '#devpanel.on{display:block}' +
    '#devpanel .h{display:flex;justify-content:space-between;align-items:center;font-weight:700;margin-bottom:8px}' +
    '#devpanel .h b{color:#FFC93C}' +
    '#devpanel .x{font-size:18px;line-height:1;padding:0 4px;color:#aaa}' +
    '#devpanel .row{display:flex;align-items:center;gap:6px;margin:3px 0}' +
    '#devpanel .lb{width:52px;color:#bdb5a8;flex:none}' +
    '#devpanel .val{width:30px;text-align:center;color:#fff;font-weight:700;flex:none}' +
    '#devpanel .sb{width:26px;height:22px;border-radius:6px;border:1px solid #4a4640;background:#332f2a;' +
      'color:#eee;font:600 13px/1 sans-serif}' +
    '#devpanel .sb:active{background:#4a443c}' +
    '#devpanel .grp{margin-top:9px;padding-top:8px;border-top:1px solid #3a352f}' +
    '#devpanel .grp .t{color:#8f887c;font-size:11px;margin-bottom:5px}' +
    '#devpanel .acts{display:flex;flex-wrap:wrap;gap:5px}' +
    '#devpanel .ab{border:1px solid #4a4640;background:#332f2a;color:#eee;border-radius:8px;' +
      'padding:5px 8px;font:12px/1 sans-serif}' +
    '#devpanel .wide{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}' +
    '#devpanel .big{flex:1;min-width:96px;border:none;border-radius:9px;padding:9px 6px;font:700 12px/1 sans-serif}' +
    '#devpanel .k1{background:#FFC93C;color:#3a2b10}' +
    '#devpanel .k2{background:#4a443c;color:#eee}' +
    '#devpanel .k3{background:#6b3a3a;color:#ffdede}' +
    '#devpanel .info{color:#8f887c;font-size:11px;margin-top:8px;line-height:1.6}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'devbtn';
  btn.textContent = 'DEV';
  document.body.appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'devpanel';
  document.body.appendChild(panel);

  function stat(){
    return window.S && typeof window.S === 'object' ? window.S : null;
  }
  function clampLocal(v, lo, hi){
    return Math.max(lo === undefined ? 0 : lo, Math.min(hi === undefined ? 10 : hi, v));
  }

  function render(){
    var s = stat();
    if (!s){
      panel.innerHTML =
        '<div class="h"><b>开发者面板</b><span class="x" id="devX">×</span></div>' +
        '<div class="info">还没领养。先点「领养一只奶濛」，选一只，再回来。</div>';
      bindX();
      return;
    }
    var html = '<div class="h"><b>开发者面板</b><span class="x" id="devX">×</span></div>';
    html += '<div class="info">第 ' + s.day + ' 天 · ' + (s.slot === 0 ? '早上' : '晚上') +
            ' · 本日已喂 ' + (s.fedToday || 0) + ' 次</div>';

    for (var i = 0; i < STATS.length; i++){
      var k = STATS[i][0], name = STATS[i][1];
      var v = Math.round((s[k] || 0) * 10) / 10;
      html += '<div class="row"><span class="lb">' + name + '</span>' +
              '<button class="sb" data-stat="' + k + '" data-d="-1">−</button>' +
              '<span class="val">' + v + '</span>' +
              '<button class="sb" data-stat="' + k + '" data-d="1">+</button></div>';
    }

    html += '<div class="grp"><div class="t">行动计数（决定主导路线）</div><div class="acts">';
    for (var j = 0; j < ACTS.length; j++){
      var ak = ACTS[j][0];
      html += '<button class="ab" data-act="' + ak + '">' + ACTS[j][1] + ' ' + (s.acts[ak] || 0) + ' +1</button>';
    }
    html += '</div></div>';

    var lead = '—', jd = '—';
    try {
      var r = window.leadRoute();
      lead = r.route + ' (' + Math.round(r.share * 100) + '%)';
    } catch (e) {}
    try {
      var jn = window.judge();
      jd = jn.id;
    } catch (e) {}
    html += '<div class="info">主导路线：' + lead + '　当前会打出：' + jd + '</div>';

    html += '<div class="wide">' +
      '<button class="big k2" id="devD1">跳到第 3 天</button>' +
      '<button class="big k2" id="devD7">跳到第 7 天</button>' +
      '<button class="big k1" id="devEnd">直接结算</button>' +
      '<button class="big k3" id="devWipe">清存档重来</button>' +
      '</div>';

    panel.innerHTML = html;
    bindX();
    bindRows();
  }

  function bindX(){
    var x = document.getElementById('devX');
    if (x) x.onclick = function(){ panel.classList.remove('on'); };
  }

  function bindRows(){
    panel.querySelectorAll('[data-stat]').forEach(function(b){
      b.onclick = function(){
        var s = stat(); if (!s) return;
        var k = b.getAttribute('data-stat'), d = parseFloat(b.getAttribute('data-d'));
        s[k] = clampLocal((s[k] || 0) + d);
        window.S = s;
        try { window.renderDaily(); } catch (e) {}
        render();
      };
    });
    panel.querySelectorAll('[data-act]').forEach(function(b){
      b.onclick = function(){
        var s = stat(); if (!s) return;
        var k = b.getAttribute('data-act');
        s.acts[k] = (s.acts[k] || 0) + 1;
        window.S = s;
        try { window.save(); } catch (e) {}
        render();
      };
    });
    var d1 = document.getElementById('devD1'), d7 = document.getElementById('devD7');
    var ed = document.getElementById('devEnd'), wp = document.getElementById('devWipe');
    if (d1) d1.onclick = function(){ goDay(3); };
    if (d7) d7.onclick = function(){ goDay(7); };
    if (ed) ed.onclick = function(){
      try { window.finish(); panel.classList.remove('on'); } catch (e) { alert('结算失败：' + e.message); }
    };
    if (wp) wp.onclick = function(){
      try {
        localStorage.removeItem('naimeng_v2');
        localStorage.removeItem('naimeng_dex_v2');
      } catch (e) {}
      location.reload();
    };
  }

  function goDay(d){
    var s = stat(); if (!s) return;
    s.day = d; s.slot = 0; s.fedToday = 0;
    window.S = s;
    try { window.save(); } catch (e) {}
    try { window.show('v-daily'); window.renderDaily(); } catch (e) {}
    render();
  }

  btn.onclick = function(){
    panel.classList.toggle('on');
    if (panel.classList.contains('on')) render();
  };
})();
