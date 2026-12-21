
/* ---------- 变化提示 ---------- */
function diffPhrases(b){
  var out = [];
  if (S.bond >= b.bond + 0.8) out.push({t:'它更愿意靠近你', u:1});
  if (S.bond <= b.bond - 0.8) out.push({t:'它离你远了一点', u:0});
  if (S.full >= b.full + 2) out.push({t:'它吃饱了', u:1});
  if (S.full <= b.full - 1.5) out.push({t:'它开始饿了', u:0});
  if (S.wild >= b.wild + 1.5) out.push({t:'它更想往外跑', u:0});
  if (S.smart >= b.smart + 1.5) out.push({t:'它学会了一点', u:1});
  if (S.spoiled >= b.spoiled + 1.5) out.push({t:'它开始挑食', u:0});
  if (S.fear >= b.fear + 1.5) out.push({t:'它有点怕了', u:0});
  if (S.rule >= b.rule + 1.5) out.push({t:'它记住了规矩', u:1});
  if (S.mood <= b.mood - 1.5) out.push({t:'它有点蔫', u:0});
  return out.slice(0, 2);
}

/* ---------- 行动执行 ---------- */
function doAction(k){
  if (busy) return;
  busy = true;
  var before = JSON.parse(JSON.stringify(S));
  var res = apply(k);
  S.acts[k] = (S.acts[k] || 0) + 1;
  var d = diffPhrases(before);

  var el = document.getElementById('bubble');
  el.classList.add('fade');
  setTimeout(function(){
    el.textContent = res.text;
    S.lastText = res.text;
    S.expr = res.expr;
    var wrap = document.getElementById('petWrap');
    wrap.innerHTML = petSVG(S.kind, res.expr);
    bindPetTap();
    el.classList.remove('fade');
    renderTags(res.tag);
    var dl = document.getElementById('delta');
    dl.innerHTML = '';
    d.forEach(function(x){
      var c = document.createElement('div');
      c.className = 'dchip ' + (x.u ? 'up' : 'down');
      c.textContent = (x.u ? '↑ ' : '↓ ') + x.t;
      dl.appendChild(c);
    });
    document.getElementById('arch').textContent = archLine();
    save();
    renderContinue();
    busy = false;
  }, 170);
}

function apply(k){
  var text = '', expr = 'idle', tag = '', st = stage();

  if (k === 'feed'){
    if (S.fedToday >= 1){
      // 今天第二顿：再喂就要么吃不下，要么开始挑食
      if (S.full >= 8){
        S.spoiled = clamp(S.spoiled + 1.2);
        S.mood = clamp(S.mood - 1);
        text = line(S.spoiled >= 4 ? TXT.feed.spoiled : TXT.feed.full, 'feed.full');
        expr = 'sick'; tag = '撑得不想动';
      } else {
        S.full = clamp(S.full + 2);
        S.spoiled = clamp(S.spoiled + 0.6);
        text = line(TXT.feed.full, 'feed.full2');
        tag = '被惯坏了';
      }
    } else {
      S.full = clamp(S.full + 3);
      S.mood = clamp(S.mood + 1);
      if (S.spoiled >= 4){
        S.spoiled = clamp(S.spoiled + 0.3);
        text = line(TXT.feed.spoiled, 'feed.sp');
        tag = '被惯坏了';
      } else {
        S.bond = clamp(S.bond + 0.8);
        text = line(TXT.feed[st], 'feed.' + st);
        expr = 'happy'; tag = '吃饱了';
      }
    }
    S.fedToday = (S.fedToday || 0) + 1;
  }

  else if (k === 'play'){
    if (S.full <= 2){
      S.bond = clamp(S.bond + 0.5);
      S.full = clamp(S.full - 0.5);
      text = line(TXT.play.weak, 'play.weak');
      expr = 'sick'; tag = '饿得慌';
    } else if (S.bond >= 7){
      S.bond = clamp(S.bond + 0.8);
      S.mood = clamp(S.mood + 2);
      S.full = clamp(S.full - 1);
      S.fear = clamp(S.fear - 1);
      text = line(TXT.play.clingy, 'play.clingy');
      expr = 'happy'; tag = '离不开你';
    } else {
      S.bond = clamp(S.bond + 1.6);
      S.mood = clamp(S.mood + 2);
      S.full = clamp(S.full - 1);
      S.fear = clamp(S.fear - 1);
      text = line(TXT.play[st], 'play.' + st);
      expr = 'happy';
      if (S.bond >= 7) tag = '离不开你';
    }
  }

  else if (k === 'teach'){
    if (S.smart >= 8){
      S.mood = clamp(S.mood - 0.5);
      text = line(TXT.teach.maxed, 'teach.max');
      tag = '会不少东西';
    } else if (S.mood <= 2){
      S.smart = clamp(S.smart + 0.5);
      S.bond = clamp(S.bond - 0.5);
      text = line(TXT.teach.tired, 'teach.tired');
      expr = 'sad'; tag = '蔫蔫的';
    } else {
      S.smart = clamp(S.smart + 1.8);
      S.mood = clamp(S.mood - 0.8);
      S.bond = clamp(S.bond - 0.4);
      text = line(TXT.teach[st], 'teach.' + st);
      if (S.smart >= 6) tag = '会不少东西';
    }
  }

  else if (k === 'out'){
    S.wild = clamp(S.wild + 1.8);
    S.mood = clamp(S.mood + 1);
    S.bond = clamp(S.bond - 0.8);
    S.full = clamp(S.full - 1);
    var r = Math.random();
    if (S.wild >= 7 && r < 0.45){
      text = line(TXT.out.late, 'out.late'); tag = '野惯了';
    } else if (r < 0.38){
      text = line(TXT.out.gift, 'out.gift');
      S.mood = clamp(S.mood + 1); expr = 'happy';
    } else if (r < 0.56){
      text = line(TXT.out.hurt, 'out.hurt');
      S.fear = clamp(S.fear + 2);
      S.mood = clamp(S.mood - 2);
      S.ev.hurt = 1; expr = 'sick'; tag = '怕生';
    } else if (r < 0.76){
      text = line(TXT.out.other, 'out.other');
      S.bond = clamp(S.bond - 0.5); tag = '野惯了';
    } else {
      text = line(TXT.out.empty, 'out.empty'); expr = 'happy';
    }
  }

  else if (k === 'idle'){
    S.bond = clamp(S.bond - 1.2);
    S.full = clamp(S.full - 2);
    S.mood = clamp(S.mood - 1);
    var q = Math.random();
    if (S.smart >= 6 && q < 0.32){
      text = line(TXT.idle.smart, 'idle.smart');
      S.full = clamp(S.full + 2);
    } else if (q < 0.44){
      text = line(TXT.idle.sneak, 'idle.sneak');
      S.spoiled = clamp(S.spoiled + 1.5);
      S.full = clamp(S.full + 1); tag = '被惯坏了';
    } else if (q < 0.72){
      text = line(TXT.idle.wait, 'idle.wait');
    } else {
      text = line(TXT.idle.sleep, 'idle.sleep');
    }
    if (S.bond <= 1) tag = '有点疏远';
  }

  if (S.full <= 2 || S.mood <= 1) expr = 'sick';
  if (S.mood >= 7 && expr === 'idle' && S.bond >= 6) expr = 'happy';
  S.expr = expr;
  return {text: text, expr: expr, tag: tag};
}

/* ---------- 推进 ---------- */
function advance(){
  if (S.slot === 0){
    S.slot = 1;
    S.lastText = '';
    S.expr = S.full <= 2 ? 'sick' : (S.bond >= 6 ? 'happy' : 'idle');
    renderDaily();
    return;
  }
  S.slot = 0;
  var nextDay = S.day + 1;
  if (nextDay > 7){ finish(); return; }
  S.day = nextDay;
  S.fedToday = 0;
  save();
  if (S.day === 3 && !S.ev.door) return eventDoor();
  if (S.day === 5 && !S.ev.sneak) return eventSneak();
  if (S.day === 6 && !S.ev.sick && (S.full <= 3 || S.ev.hurt || S.fear >= 5)) return eventSick();
  S.lastText = '';
  S.expr = 'idle';
  renderDaily();
}

/* ---------- 弹层 ---------- */
function sheet(html){
  var o = document.getElementById('overlay');
  o.innerHTML = '<div class="sheet">' + html + '</div>';
  o.classList.add('on');
}
function closeSheet(){
  var o = document.getElementById('overlay');
  o.classList.remove('on');
  o.innerHTML = '';
}

function eventDoor(){
  S.ev.door = 1; save();
  sheet(
    '<div class="sheet-kicker">第 三 天</div>' +
    '<h3 class="sheet-title">门口有动静</h3>' +
    '<p class="sheet-body">它蹲在门边，头顶的妙脆角贴在门缝上。\n它回头看你，又转回去看门。外面有别的奶濛在叫。</p>' +
    '<button class="opt" id="o1">开门，让它出去<small>它会变胆大、变野，也可能带伤回来</small></button>' +
    '<button class="opt" id="o2">把它抱回来<small>它会依赖你，也开始怕门外的动静</small></button>'
  );
  document.getElementById('o1').onclick = function(){
    S.wild = clamp(S.wild + 3);
    S.mood = clamp(S.mood + 2);
    S.full = clamp(S.full - 1);
    var r = Math.random(), t;
    if (r < 0.5){ t = line(TXT.out.gift, 'ev.gift'); S.mood = clamp(S.mood + 1); }
    else if (r < 0.75){ t = line(TXT.out.other, 'ev.other'); S.bond = clamp(S.bond - 1); }
    else { t = line(TXT.out.hurt, 'ev.hurt'); S.fear = clamp(S.fear + 2); S.ev.hurt = 1; }
    closeSheet();
    S.lastText = t; S.expr = 'happy';
    renderDaily();
  };
  document.getElementById('o2').onclick = function(){
    S.fear = clamp(S.fear + 2);
    S.bond = clamp(S.bond + 1.5);
    closeSheet();
    S.lastText = '它被你抱在怀里，安静下来了。但它一直看着那扇门。';
    S.expr = 'sad';
    renderDaily();
  };
}

function eventSneak(){
  S.ev.sneak = 1; save();
  sheet(
    '<div class="sheet-kicker">第 五 天</div>' +
    '<h3 class="sheet-title">它偷吃了</h3>' +
    '<p class="sheet-body">你藏起来的妙脆角少了一半。\n它蹲在角落，嘴边沾着碎屑，正在很努力地看别的地方。</p>' +
    '<button class="opt" id="s1">说它两句<small>它记住规矩，但会开始躲你的手</small></button>' +
    '<button class="opt" id="s2">装作没看见<small>它下次还会偷，而且不躲了</small></button>' +
    '<button class="opt" id="s3">把剩下的一半分给它<small>它偷的是你的，你分的是你的</small></button>'
  );
  document.getElementById('s1').onclick = function(){
    S.rule = clamp(S.rule + 2);
    S.bond = clamp(S.bond - 1.5);
    S.fear = clamp(S.fear + 1);
    S.spoiled = clamp(S.spoiled - 1.5);
    closeSheet();
    S.lastText = '它低下头，把脸埋进爪子里。之后它再也没偷过。\n但你拿零食的时候，它会先退半步。';
    S.expr = 'sad';
    renderDaily();
  };
  document.getElementById('s2').onclick = function(){
    S.spoiled = clamp(S.spoiled + 2);
    S.bond = clamp(S.bond + 1);
    closeSheet();
    S.lastText = '它第二天又偷了。而且这次没有躲。';
    S.expr = 'idle';
    renderDaily();
  };
  document.getElementById('s3').onclick = function(){
    S.bond = clamp(S.bond + 2);
    S.rule = clamp(S.rule + 1);
    S.spoiled = clamp(S.spoiled - 1);
    S.ev.share = 1;
    closeSheet();
    S.lastText = '它愣住了。然后它把那一半又掰成两半，把小的那一半推给你。';
    S.expr = 'happy';
    renderDaily();
  };
}

function eventSick(){
  S.ev.sick = 1; save();
  sheet(
    '<div class="sheet-kicker">第 六 天</div>' +
    '<h3 class="sheet-title">它今天没什么精神</h3>' +
    '<p class="sheet-body">它趴在角落，头上的妙脆角垂下来了。\n你叫它，它只是抬了抬眼皮。</p>' +
    '<button class="opt" id="k1">今天请假，在家陪它<small>关系会拉近很多，但你原本有事</small></button>' +
    '<button class="opt" id="k2">照常出门，晚上早点回来<small>它会自己撑过去，也可能撑不过去</small></button>'
  );
  document.getElementById('k1').onclick = function(){
    S.bond = clamp(S.bond + 3);
    S.mood = clamp(S.mood + 3);
    S.full = clamp(S.full + 3);
    S.fear = clamp(S.fear - 2);
    closeSheet();
    S.lastText = '你哪儿也没去。它在你腿上睡了一整天，中间醒过一次，看了看你还在，又睡了。';
    S.expr = 'idle';
    renderDaily();
  };
  document.getElementById('k2').onclick = function(){
    S.mood = clamp(S.mood - 2);
    S.bond = clamp(S.bond - 1);
    S.ev.abandoned = 1;
    closeSheet();
    S.lastText = '你回来的时候，它还趴在那儿。碗是空的。';
    S.expr = 'sick';
    renderDaily();
  };
}

/* ---------- 结局 ---------- */
var ENDINGS = {
  food_bad:  {title:'只在你拿食物时出现', route:'喂食线 · 坏'},
  food_good: {title:'会等你一起吃饭的那只', route:'喂食线 · 好'},
  close_bad: {title:'黏到不敢一个人', route:'陪伴线 · 坏'},
  close_good:{title:'掰成两半的那一半', route:'陪伴线 · 好'},
  close_mid: {title:'你走到哪，地上就多一小块影子', route:'陪伴线'},
  smart_good:{title:'自己开门，也记得回来', route:'教学线 · 好'},
  smart_bad: {title:'它不需要你了', route:'教学线 · 坏'},
  wild_good: {title:'一半在家，一半在外', route:'放养线 · 好'},
  wild_bad:  {title:'它有了自己的生活', route:'放养线 · 坏'},
  alone_bad: {title:'它瘦了一圈', route:'冷落线'},
  alone_good:{title:'它学会了自己过', route:'冷落线 · 好'},
  plain:     {title:'没什么特别的那只', route:'混合'}
};

function judge(){
  var L = leadRoute().route;
  var b = S.bond, sp = S.spoiled, w = S.wild, sm = S.smart, f = S.fear, fu = S.full, ru = S.rule;

  if (L === 'food'){
    if (sp > 3.5 || b < 5 || fu <= 3) return {
      id:'food_bad', expr:'idle',
      text:'你回家，它没有过来。\n\n你拉开柜子，听见了爪子的声音。\n它出来了，看着你的手，不看你的脸。\n\n你分给它一半。它吃完，走了。\n\n它还是你的。只是它学会了一件事：你身上有好吃的。'};
    return {
      id:'food_good', expr:'happy',
      text:'你回家，它从窝里起来，走到碗边坐下。\n\n但它没有吃。它看着你，等你把碗分开。\n\n你们一起吃。它吃得很慢，中间会抬头看你几次。\n\n它记的不是碗的位置。是你回来的时间。'};
  }
  if (L === 'close'){
    if (b >= 7 && sm < 4 && ru === 0) return {
      id:'close_bad', expr:'sad',
      text:'你出门超过两个小时，它就开始抖。\n\n它不敢一个人待着，也不敢跟别人走。\n你把它寄放在邻居家一次，它在门口叫了一整晚。\n\n后来你再也没送走过它。\n\n它只有你。这既是它最幸运的事，也是它最不幸的事。'};
    if (b >= 7 && (sm >= 4 || ru >= 1)) return {
      id:'close_good', expr:'happy',
      text:'第七天晚上，你打开一包妙脆角。\n\n它跳上桌，用爪子按住袋子，撕开，掰成两半。\n一半推到你面前。\n\n你愣了一下。它已经在吃自己那一半了。\n\n你们谁都没说话。'};
    return {
      id:'close_mid', expr:'happy',
      text:'你去洗澡，它蹲在门口。\n你半夜起来喝水，它已经在厨房了，等你。\n\n你走到哪，地上就多一小块圆圆的影子。\n\n有时候你会想，如果有一天你不在了，它要怎么办。\n然后你把它抱起来，把这个念头压下去。'};
  }
  if (L === 'smart'){
    if (b >= 5 && ru >= 1) return {
      id:'smart_good', expr:'idle',
      text:'它学会了自己开门。\n\n但它每次出去，天黑前一定回来。\n回来时先到你脚边站一下，然后才去吃东西。\n\n它学会的东西越来越多，多到有时候你都不知道它从哪儿学的。\n\n它还是需要你。只是需要的方式变了。'};
    return {
      id:'smart_bad', expr:'idle',
      text:'它学会了自己开门，自己找吃的，自己解决所有问题。\n\n有一天你想教它点什么，发现它早就会了。\n它还是会在你坐下的时候靠过来。\n\n只是它不再需要靠着了。\n\n你有点骄傲。也有点空。'};
  }
  if (L === 'wild'){
    if (b < 5) return {
      id:'wild_bad', expr:'idle',
      text:'它开始晚归。\n\n第五天没回来。第七天早上，它睡在门口，身上全是草的味道。\n它看见你，没有立刻进来。\n\n后来你还是给它留了门。\n它偶尔回来，吃两口，又走。\n\n你养的不是一只跟着你的奶濛。\n你养的是一只愿意偶尔回来的。'};
    return {
      id:'wild_good', expr:'happy',
      text:'它白天出去玩，天黑前回来。\n\n回来时身上有风的味道，也会有别人的味道。\n它会把带回来的东西放在门口，然后进来找你。\n\n它从不告诉你白天去了哪，你也没问。\n\n它蹲在门口那一下，是留给你的。'};
  }
  if (L === 'alone'){
    if (sm >= 4 && fu >= 4) return {
      id:'alone_good', expr:'idle',
      text:'它学会了自己打发时间。\n\n你忙的时候它不吵，自己在窗台上晒一下午。\n你闲下来叫它，它会过来，坐一会儿，又自己去忙。\n\n它把自己的日子过得挺好。\n\n你知道这不是亲近，是它没别的选择。\n但它看起来确实不难过。'};
    return {
      id:'alone_bad', expr:'sick',
      text:'它瘦了。头上的妙脆角显得更大，像两顶不合尺寸的帽子。\n\n你回来时它还是会站起来，只是站得很慢。\n你把它抱起来，比想象中轻。\n\n它没有怪你。奶濛不会怪人。'};
  }
  return {
    id:'plain', expr:'idle',
    text:'它会自己找吃的，也会在你回来时站起来。\n不黏人，也不野。\n\n七天过去，你没觉得有什么变化。\n\n只是第二天早上，你出门前看了它一眼。\n它也看了你一眼。'};
}

function finish(){
  var e = judge();
  var meta = ENDINGS[e.id];
  addDex(e.id);
  S.finished = 1;
  save();

  document.getElementById('endTitle').textContent = meta.title;
  document.getElementById('endRoute').textContent = meta.route;
  document.getElementById('endText').textContent = e.text;
  document.getElementById('endPet').innerHTML = petSVG(S.kind, e.expr);

  var a = S.acts, parts = [];
  if (a.feed) parts.push('喂了它' + cn(a.feed) + '次');
  if (a.play) parts.push('陪它玩了' + cn(a.play) + '次');
  if (a.teach) parts.push('教了它' + cn(a.teach) + '次本事');
  if (a.out) parts.push('放它出门' + cn(a.out) + '次');
  if (a.idle) parts.push('有' + cn(a.idle) + '次没顾上它');
  document.getElementById('endRecap').textContent =
    '这一周，你' + (parts.length ? parts.join('，') : '什么都没做') + '。\n它长成了这样一只奶濛。';

  var dex = getDex(), total = Object.keys(ENDINGS).length;
  document.getElementById('dexHead').textContent = '结局收集 ' + dex.length + ' / ' + total;
  var row = document.getElementById('dexRow');
  row.innerHTML = '';
  Object.keys(ENDINGS).forEach(function(k){
    var el = document.createElement('div');
    var got = dex.indexOf(k) >= 0;
    el.className = 'dex-i' + (got ? ' got' : '');
    el.textContent = got ? ENDINGS[k].title : '？？？';
    row.appendChild(el);
  });

  show('v-end');
  clearSave();
}

document.getElementById('btnAgain').addEventListener('click', function(){
  picked = null;
  renderPick();
  document.getElementById('adoptHint').textContent = '点一下其中一个';
  var b = document.getElementById('btnConfirm');
  b.style.opacity = '.45'; b.style.pointerEvents = 'none';
  show('v-adopt');
});
document.getElementById('btnRestart').addEventListener('click', function(){
  clearSave();
  try{ localStorage.removeItem(DEX_KEY); }catch(e){}
  S = null; picked = null;
  renderPick();
  show('v-adopt');
});

/* ---------- 恢复 ---------- */
(function boot(){
  var s = load();
  if (s && s.day && !s.finished && s.day <= 7){
    S = s;
    show('v-daily');
    renderDaily();
  }
})();
