// The landing page: "the lookout radio" (see scripts/site/DESIGN.md). The
// hero with the lookout tower, the station log, the demo console where Luna
// and Nova connect, the tour as slow scan pictures, the live preview of the
// app, the feature panels, invites as QSL cards, privacy, use cases, the
// comparison log sheet, the mesh of towers, the FAQ, guides and the sign off.
// Every visible string comes from scripts/site/i18n/<lang>.json.
import { SITE, VERSION, art, esc, guidesOf, icon, pic } from './layout.mjs';
import { STR, fmt } from './i18n.mjs';
import { lookoutScene, meshScene, ridgeScene, vuMeter } from './radio-art.mjs';

const COLORS = { luna: '#b79dff', fang: '#9aa3c7', pip: '#e7defc', nova: '#e3a37c' };
const NAMES = { luna: 'Luna', fang: 'Fang', pip: 'Pip', nova: 'Nova' };

// ---------- The live app preview ----------

function preview(S, b) {
  const t = S.pv;
  const A = `${b}assets/art/avatars/`;
  const av = (id, cls = 'av') => `<img class="${cls}" src="${A}${id}.svg" width="40" height="40" alt="">`;
  const ids = Object.keys(NAMES);
  const voice = ids.map((id) => `<li :class="{ speaking: PV.speaking === '${id}' }">${av(id, 'av av-sm')}<span>${NAMES[id]}</span>${id === 'luna' ? `<svg class="ic st-muted" v-show="PV.muted" role="img" aria-label="${t.mutedLabel}"><use href="#i-micoff"/></svg>` : ''}${id === 'nova' ? `<span class="live">${t.live}</span>` : ''}</li>`).join('');
  const tiles = ids.map((id) => `<div class="tile" :class="{ speaking: PV.speaking === '${id}' }"><img src="${A}${id}.svg" width="88" height="88" alt=""><span class="tile-name">${NAMES[id]}</span></div>`).join('');
  const mlist = ids.map((id) => `<li>${av(id, 'av av-sm')}<span><b style="color:${COLORS[id]}">${NAMES[id]}</b><small>${id === 'luna' ? t.host : t.onlineRole}</small></span></li>`).join('');
  const chName = { campfire: t.chCampfire, memes: t.chMemes, homework: t.chHomework, lounge: t.chLounge };
  const ch = (id, kind = 'text') => `<button type="button" class="app-ch" :class="{ on: PV.ch === '${id}' }" :aria-current="PV.ch === '${id}' ? 'true' : 'false'" @click="pick('${id}')">${icon(kind === 'voice' ? 'speaker' : 'hash')}<span>${chName[id]}</span><span class="unread" v-show="PV.unread.${id}" v-text="PV.unread.${id}"></span></button>`;
  return `<div class="appwin" id="preview" role="group" aria-label="${t.label}">
  <div class="appwin-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="appwin-url">${icon('lock')}kwy404.github.io/howlden/app</span><span class="appwin-e2e">${art('shield')}${t.e2e}</span></div>
  <div class="app" :class="{ 'show-side': PV.side }">
    <nav class="app-rail" aria-label="${t.dens}">
      <button type="button" class="den-btn on" aria-label="${t.den}" title="${t.den}">${art('moon')}</button>
      <button type="button" class="den-btn" aria-label="${t.study}" title="${t.study}" @click="toast('study')">${art('study')}</button>
      <button type="button" class="den-btn" aria-label="${t.family}" title="${t.family}" @click="toast('family')">${art('home')}</button>
      <span class="rail-sep"></span>
      <button type="button" class="den-btn add" aria-label="${t.newDen}" title="${t.newDen}" @click="toast('newDen')">${icon('plus')}</button>
    </nav>
    <aside class="app-side" aria-label="${t.channels}">
      <header class="app-den"><b>${t.den}</b><span class="cap" title="${t.members}">4/5</span></header>
      <p class="app-cat">${t.catText}</p>
      ${ch('campfire')}${ch('memes')}${ch('homework')}
      <p class="app-cat">${t.catVoice}</p>
      ${ch('lounge', 'voice')}
      <ul class="app-vm" aria-label="${t.inVoice}">${voice}</ul>
      <footer class="app-me">
        ${av('luna', 'av av-sm')}<span class="me-name"><b>Luna</b><small v-text="meStatus(PV.deaf, PV.muted)">${t.inLounge}</small></span>
        <button type="button" class="me-btn" :class="{ off: PV.muted }" :aria-pressed="PV.muted ? 'true' : 'false'" aria-pressed="false" aria-label="${t.mute}" @click="PV.muted = !PV.muted"><svg class="ic" v-show="!PV.muted" aria-hidden="true"><use href="#i-mic"/></svg><svg class="ic" v-show="PV.muted" aria-hidden="true"><use href="#i-micoff"/></svg></button>
        <button type="button" class="me-btn" :class="{ off: PV.deaf }" :aria-pressed="PV.deaf ? 'true' : 'false'" aria-pressed="false" aria-label="${t.deafen}" @click="deafen()"><svg class="ic" v-show="!PV.deaf" aria-hidden="true"><use href="#i-head"/></svg><svg class="ic" v-show="PV.deaf" aria-hidden="true"><use href="#i-headoff"/></svg></button>
        <button type="button" class="me-btn hide-sm" aria-label="${t.settings}" @click="toast('settings')">${icon('gear')}</button>
      </footer>
    </aside>
    <section class="app-main" aria-label="${t.channel}">
      <header class="app-head">
        <button type="button" class="side-toggle" aria-label="${t.channels}" @click="PV.side = !PV.side">${icon('menu')}</button>
        <span class="head-ch" v-show="PV.ch !== 'lounge'">${icon('hash')}<b v-text="chName(PV.ch)">${t.chCampfire}</b></span>
        <span class="head-ch" v-show="PV.ch === 'lounge'">${icon('speaker')}<b>${t.chLounge}</b></span>
        <span class="head-topic hide-sm" v-text="topic(PV.ch)">${t.topics[0]}</span>
        <button type="button" class="fp" title="${t.fpTitle}" @click="toast('fp')">${art('fingerprint')}<span>4F2A 91C3</span></button>
      </header>
      <div class="app-body">
        <div class="app-msgs" v-show="PV.ch !== 'lounge'" aria-live="polite">
          <article class="msg" v-for="m in PV.msgs[PV.ch]" :key="m.id" :class="{ fresh: m.fresh }">
            <img class="av" :src="'${A}' + m.who + '.svg'" width="40" height="40" alt="">
            <div class="msg-b">
              <p class="msg-h"><b :style="'color:' + color(m.who)" v-text="name(m.who)"></b><time v-text="m.time"></time></p>
              <p class="msg-t" v-text="m.text"></p>
              <div class="msg-file" v-if="m.file">${art('file')}<span><b v-text="m.file"></b><small>${t.sentB2B}</small></span></div>
              <div class="reacts" v-if="m.react.length">
                <button type="button" class="react" v-for="(r, i) in m.react" :key="r.k" :class="{ mine: r.mine }" :aria-pressed="r.mine ? 'true' : 'false'" @click="react(m, i)"><svg class="hi" aria-hidden="true"><use :href="'#k-' + r.k"/></svg><span v-text="r.n"></span></button>
              </div>
            </div>
          </article>
          <p class="typing" v-show="PV.typing"><span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><b v-text="PV.typing"></b> ${t.typing}</p>
        </div>
        <div class="app-voice" v-show="PV.ch === 'lounge'">
          <div class="share" v-show="PV.share"><img src="${b}assets/art/dark/gaming-squad.svg" width="640" height="420" alt="${t.shareAlt}" loading="lazy"><span class="tile-name">${icon('screen')}${t.sharing}</span></div>
          <div class="tiles">${tiles}</div>
          <div class="vbar">
            <button type="button" class="vb" :class="{ off: PV.muted }" :aria-pressed="PV.muted ? 'true' : 'false'" aria-pressed="false" aria-label="${t.mute}" @click="PV.muted = !PV.muted">${icon('mic')}</button>
            <button type="button" class="vb" :class="{ on: PV.cam }" :aria-pressed="PV.cam ? 'true' : 'false'" aria-pressed="false" aria-label="${t.camera}" @click="PV.cam = !PV.cam">${icon('video')}</button>
            <button type="button" class="vb" :class="{ on: PV.share }" :aria-pressed="PV.share ? 'true' : 'false'" aria-pressed="true" aria-label="${t.screen}" @click="PV.share = !PV.share">${icon('screen')}</button>
            <button type="button" class="vb hang" aria-label="${t.leave}" @click="pick('campfire')">${icon('phone')}</button>
          </div>
        </div>
      </div>
      <form class="app-compose" @submit.prevent="send()" v-show="PV.ch !== 'lounge'">
        <button type="button" class="cbtn" aria-label="${t.attach}" @click="toast('attach')">${icon('clip')}</button>
        <input class="cin" v-model="PV.draft" maxlength="200" :placeholder="placeholder(PV.ch)" placeholder="${t.messageTo}${t.chCampfire}" aria-label="${t.message}">
        <button type="submit" class="cbtn send" aria-label="${t.send}">${icon('send')}</button>
      </form>
    </section>
    <aside class="app-members" aria-label="${t.members}"><p class="app-cat">${t.online}</p><ul>${mlist}</ul><p class="mem-note">${art('mesh', 'hi')}${t.memNote}</p></aside>
  </div>
  <p class="pv-toast" role="status" v-show="PV.toast" v-text="PV.toast"></p>
</div>`;
}

// ---------- The demo console: Luna and Nova connect, step by step ----------
// A scripted animation (site.js drives DM.step). Words are real entries of
// the BIP39 list the app uses, so the demo shows what a visitor will see.

const INVITE_WORDS = ['maple', 'canyon', 'frost', 'river', 'orbit', 'tiger'];
const CONFIRM_WORDS = ['velvet', 'planet', 'cabin', 'echo', 'pilot', 'moon'];

function demo(S, b) {
  const t = S.demo;
  const A = `${b}assets/art/avatars/`;
  const boxes = (words, key, cls = '') => words.map((w, i) => `<span class="dm-box${cls}" :class="{ fill: ${i} < DM.${key} }"><small>${i + 1}</small><b>${w}</b></span>`).join('');
  const chips = (words) => words.map((w, i) => `<span class="dm-chip" style="--i:${i}"><small>${i + 1}</small>${w}</span>`).join('');
  const tile = (id) => `<span class="dm-tile" :class="{ speaking: DM.speaking === '${id}' }"><img src="${A}${id}.svg" width="56" height="56" alt=""><i>${NAMES[id]}</i></span>`;
  const steps = t.steps.map((label, i) => `<button type="button" class="dm-step" :class="{ on: DM.step === ${i + 1}, done: ${i + 1} < DM.step }" :aria-current="DM.step === ${i + 1} ? 'step' : 'false'" @click="demoGo(${i + 1})"><span class="dm-n">${i + 1}</span><span class="dm-l">${label}</span></button>`).join('');
  return `<div class="dm" data-step="0" :data-step="DM.step" role="group" aria-label="${t.label}">
  <div class="lk-console-top" aria-hidden="true">
    <span class="lk-meter">${vuMeter()}<small>${t.meterL}</small></span>
    <span class="lk-eye-wrap"><span class="lk-eye"><i></i></span><small>${t.eye}: <b class="lk-eye-st" v-text="eyeState(DM.step)">${t.eyeStates[0]}</b></small></span>
    <span class="lk-meter lk-meter-r">${vuMeter()}<small>${t.meterR}</small></span>
  </div>
  <div class="dm-stage">
    <div class="dm-win" aria-hidden="true">
      <p class="dm-bar"><span class="dots"><i></i><i></i><i></i></span><span>${t.luna}</span></p>
      <div class="dm-screen">
        <div class="dm-pane dm-w0">
          <p class="dm-den">${art('moon')}<b>${t.den}</b></p>
          <p class="dm-muted">${t.alone}</p>
          <span class="dm-cta">${art('invite')}${t.invite}</span>
        </div>
        <div class="dm-pane dm-w1">
          <p class="dm-t">${t.readWords}</p>
          <div class="dm-chips">${chips(INVITE_WORDS)}</div>
          <p class="dm-muted dm-wait"><span class="dm-spin"></span><span v-text="demoWait(DM.step)">${t.waiting}</span></p>
        </div>
        <div class="dm-pane dm-w2">
          <p class="dm-t">${t.typeBack}</p>
          <div class="dm-boxes">${boxes(CONFIRM_WORDS, 'ctyped')}</div>
        </div>
        <div class="dm-pane dm-w3">
          <p class="dm-den">${icon('speaker')}<b>${t.lounge}</b><span class="dm-ok">${icon('lock')}${t.encrypted}</span></p>
          <div class="dm-tiles">${tile('luna')}${tile('nova')}</div>
          <p class="dm-msg"><img src="${A}nova.svg" width="24" height="24" alt=""><span><b>Nova</b> ${t.novaMsg}</span></p>
        </div>
      </div>
    </div>
    <div class="dm-link" aria-hidden="true">
      <span class="dm-wire"><i></i><i></i><i></i></span>
      <span class="dm-say dm-say-out">${icon('speaker')}maple canyon frost...</span>
      <span class="dm-say dm-say-back">${icon('speaker')}velvet planet cabin...</span>
      <span class="dm-pill" v-text="demoLink(DM.step)"></span>
    </div>
    <div class="dm-phone" aria-hidden="true">
      <span class="ph-notch"></span>
      <p class="dm-bar dm-bar-ph"><span>${t.nova}</span></p>
      <div class="dm-screen">
        <div class="dm-pane dm-p0">
          <p class="dm-t">${t.join}</p>
          <p class="dm-muted">${t.typeGiven}</p>
          <div class="dm-boxes dm-boxes-ph">${boxes(INVITE_WORDS, 'typed')}</div>
        </div>
        <div class="dm-pane dm-p1">
          <span class="dm-spin dm-spin-lg"></span>
          <p class="dm-t">${t.finding}</p>
          <p class="dm-muted">${icon('lock')}${t.sealed}</p>
        </div>
        <div class="dm-pane dm-p2">
          <p class="dm-t">${t.readToLuna}</p>
          <div class="dm-chips dm-chips-ph">${chips(CONFIRM_WORDS)}</div>
        </div>
        <div class="dm-pane dm-p3">
          <p class="dm-den">${icon('speaker')}<b>${t.lounge}</b></p>
          <div class="dm-tiles dm-tiles-ph">${tile('nova')}${tile('luna')}</div>
          <p class="dm-msg"><img src="${A}luna.svg" width="24" height="24" alt=""><span><b>Luna</b> ${t.welcome}</span></p>
        </div>
      </div>
    </div>
  </div>
  <div class="dm-ctl">
    <button type="button" class="dm-play" @click="demoToggle()" :aria-label="demoPlayLabel(DM.playing)" aria-label="${t.play}"><svg class="ic" v-show="!DM.playing" aria-hidden="true"><use href="#i-play"/></svg><svg class="ic" v-show="DM.playing" aria-hidden="true"><use href="#i-pause"/></svg></button>
    <div class="dm-steps" role="group" aria-label="${t.stepsLabel}">${steps}</div>
  </div>
  <p class="dm-cap"><span v-text="demoCaption(DM.step)">${t.intro}</span></p>
  <p class="dm-note">${t.note}</p>
</div>`;
}

// ---------- The 30 second tour, received as slow scan pictures ----------

const TOUR_SCENES = ['moonlit-den', 'owl-invite', 'reply-code', 'study-group', 'gaming-squad', 'sealed-tunnel'];

function tour(S, b) {
  const t = S.tour;
  const chips = [
    `<span class="tr-chip"><img src="${b}assets/art/avatars/luna.svg" width="32" height="32" alt=""><b>luna</b><s>${t.chipEmail}</s><s>${t.chipPassword}</s></span>`,
    `<span class="tr-chip tr-words">${INVITE_WORDS.map((w) => `<i>${w}</i>`).join('')}</span>`,
    `<span class="tr-chip">${icon('check')}<b>${t.chipJoined}</b></span>`,
    `<span class="tr-chip">${art('campfire')}<b>4</b>${art('laugh')}<b>2</b>${art('heart')}<b>3</b></span>`,
    `<span class="tr-chip tr-bar"><i>${icon('mic')}</i><i>${icon('video')}</i><i class="on">${icon('screen')}</i></span>`,
    `<span class="tr-chip">${icon('lock')}<b>${t.chipDirect}</b></span>`,
  ];
  const scenes = t.scenes.map(({ t: title, d }, i) => `<figure class="tr-scene" :class="{ on: TR.i === ${i} }"${i ? ' aria-hidden="true"' : ''} :aria-hidden="TR.i === ${i} ? 'false' : 'true'">${pic(b, TOUR_SCENES[i], title, { cls: 'lk-sstv' })}<figcaption class="tr-cap"><span class="tr-n">${i + 1}<small>/${t.scenes.length}</small></span><span class="tr-txt"><b>${title}</b><span>${d}</span></span></figcaption><span class="tr-over" aria-hidden="true">${chips[i]}</span></figure>`).join('');
  const chapters = t.scenes.map(({ t: title }, i) => `<li><button type="button" class="tr-ch" :class="{ on: TR.i === ${i}, done: ${i} < TR.i }" :aria-current="TR.i === ${i} ? 'step' : 'false'" @click="tourGo(${i})" @animationend="tourNext(${i})"><span class="tr-fill" aria-hidden="true"><i></i></span><span class="tr-cn">${i + 1}</span><span class="tr-ct">${title}</span></button></li>`).join('');
  return `<div class="tour" id="tour-player" :class="{ playing: TR.playing }" role="group" aria-roledescription="slideshow" aria-label="${t.label}">
  <div class="tr-stage">${scenes}</div>
  <div class="tr-side">
    <ol class="tr-list">${chapters}</ol>
    <p class="tr-ctl"><button type="button" class="lk-btn lk-btn-ghost tr-play" @click="tourToggle()"><svg class="ic" v-show="!TR.playing" aria-hidden="true"><use href="#i-play"/></svg><svg class="ic" v-show="TR.playing" aria-hidden="true"><use href="#i-pause"/></svg><span v-text="tourLabel(TR.playing, TR.ended)">${t.play}</span></button></p>
  </div>
</div>`;
}

// ---------- Mocks for the feature panels ----------

function chatMock(S, b) {
  const m = S.panels.mock;
  const mav = (id) => `<img class="av" src="${b}assets/art/avatars/${id}.svg" width="40" height="40" alt="" loading="lazy">`;
  const rx = (k, n, mine = false) => `<span class="rx${mine ? ' mine' : ''}">${art(k)}<b>${n}</b></span>`;
  return `<div class="mock mock-chat" aria-hidden="true">
  <div class="mk-head">${icon('hash')}<b>${S.pv.chCampfire}</b><span class="mk-sub">${m.topic}</span></div>
  <div class="mk-msg">${mav('nova')}<div><p class="mk-n" style="color:#ffb27a">Nova <time>${m.time1}</time></p><p>${m.nova}</p><div class="mk-rx">${rx('campfire', 4, true)}${rx('laugh', 2)}${rx('thumbs', 3)}</div></div></div>
  <div class="mk-msg">${mav('fang')}<div><p class="mk-n" style="color:#9fb0e6">Fang <time>${m.time2}</time></p><p>${m.fangA} <span class="spoiler">${m.fangB}</span></p><div class="mk-rx">${rx('wow', 1)}${rx('heart', 2)}</div></div></div>
  <div class="mk-msg">${mav('luna')}<div><p class="mk-n" style="color:#b79dff">Luna <time>${m.time3}</time></p><p>${m.luna}</p></div></div>
  <div class="mk-picker">${['thumbs', 'heart', 'laugh', 'wow', 'sad', 'campfire', 'paw', 'check-circle'].map((k) => `<span>${art(k)}</span>`).join('')}</div>
  <div class="mk-compose">${icon('plus')}<span>${m.compose}</span>${icon('smile')}</div>
</div>`;
}

function shareMock(S, b) {
  const tile = (id) => `<div class="mk-tile" :class="{ speaking: PV.speaking === '${id}' }"><img src="${b}assets/art/avatars/${id}.svg" width="64" height="64" alt="" loading="lazy"><span>${NAMES[id]}</span></div>`;
  return `<div class="mock mock-share" aria-hidden="true">
  <div class="mk-screen"><img src="${b}assets/art/dark/gaming-squad.svg" width="640" height="420" alt="" loading="lazy"><span class="mk-live">${S.pv.live}</span><span class="mk-who">${icon('screen')}Nova</span></div>
  <div class="mk-tiles">${tile('luna')}${tile('fang')}${tile('pip')}</div>
  <div class="mk-bar"><span>${icon('mic')}</span><span>${icon('video')}</span><span class="on">${icon('screen')}</span><span class="hang">${icon('phone')}</span></div>
</div>`;
}

function profileMock(S, b) {
  const m = S.panels.mock;
  return `<div class="mock mock-profile" aria-hidden="true">
  <div class="mk-banner"></div>
  <img class="mk-pav" src="${b}assets/art/avatars/luna.svg" width="96" height="96" alt="" loading="lazy">
  <p class="mk-uname">luna<span>#7c1f</span></p>
  <div class="mk-field"><small>${m.username}</small><span>luna</span></div>
  <div class="mk-field"><small>${m.key}</small><span class="mono">${art('fingerprint')}7C1F 9A2B 44E0 D615</span></div>
  <div class="mk-nots"><span>${icon('x')}${m.email}</span><span>${icon('x')}${m.password}</span><span>${icon('x')}${m.phone}</span></div>
</div>`;
}

const tick = (html) => `<li>${icon('check')}<span>${html}</span></li>`;

function panel({ id, flip = false, freq, media, kicker, title, text, extra = '' }) {
  return `<section id="${id}" class="lk-panel rv${flip ? ' flip' : ''}" aria-labelledby="${id}-t">
  <div class="lk-panel-media">${media}</div>
  <div class="lk-panel-copy"><p class="lk-kicker"><span class="lk-freq">${freq}</span>${kicker}</p><h2 id="${id}-t" class="lk-h2">${title}</h2><p>${text}</p>${extra}</div>
</section>`;
}

// ---------- Invites as QSL cards ----------

function qslCards(S) {
  const t = S.invite;
  const people = [
    ['NOVA', 'LUNA', INVITE_WORDS.join(' ')],
    ['LUNA', 'NOVA', '•••• •••• ••••'],
    ['NOVA', 'LUNA', CONFIRM_WORDS.join(' ')],
  ];
  return t.cards.map((c, i) => `<li class="lk-qsl lk-qsl-${i + 1}">
  <div class="lk-qsl-top"><span class="lk-qsl-call">HWL${i + 1}DEN</span><span class="lk-stamp" aria-hidden="true"><svg><use href="#mark"/></svg></span></div>
  <p class="lk-qsl-tag">${c.tag}</p>
  <h3>${c.t}</h3>
  <p class="lk-qsl-d">${c.d}</p>
  <dl class="lk-qsl-grid"><div><dt>${t.to}</dt><dd>${people[i][0]}</dd></div><div><dt>${t.from}</dt><dd>${people[i][1]}</dd></div><div class="lk-qsl-wide"><dt>${t.words}</dt><dd class="lk-mono">${people[i][2]}</dd></div><div class="lk-qsl-wide"><dt>${t.report}</dt><dd>${t.reports[i]}</dd></div></dl>
</li>`).join('');
}

// ---------- Body ----------

export function homeBody({ lang, base: b, guides, qr }) {
  const S = STR[lang];
  const h = S.hero;
  const truths = S.truths.map(({ t, d }, i) => `<li>${art(['no-account', 'no-server', 'lock', 'invite'][i], 'hi hi-md')}<span><b>${t}</b><small>${d}</small></span></li>`).join('');
  const PRIV_ICONS = ['no-server', 'lock', 'relay', 'no-account', 'key', 'fingerprint'];
  const priv = S.private.items.map(({ t, d }, i) => `<li><span class="lk-plug">${art(PRIV_ICONS[i], 'hi hi-lg')}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('');
  const USE_SCENES = [['gaming-squad', 'gamepad'], ['study-group', 'study'], ['family-call', 'home'], ['team-tent', 'briefcase']];
  const uses = S.uses.items.map(({ t, d }, i) => `<li class="lk-use"><span class="lk-use-n">${String(i + 1).padStart(2, '0')}</span>${pic(b, USE_SCENES[i][0], t, { cls: 'lk-sstv' })}<div class="lk-use-b"><h3>${art(USE_SCENES[i][1])}<span>${t}</span></h3><p>${d}</p></div></li>`).join('');
  const C = S.compare;
  const rows = C.rows.map(([k, a, c]) => `<tr><th scope="row">${esc(k)}</th><td data-label="${esc(C.serverShort)}">${esc(a)}</td><td data-label="${esc(C.usShort)}">${esc(c)}</td></tr>`).join('');
  const faq = S.faq.items.map(([q, a], i) => `<details class="lk-faq-item"${i === 0 ? ' open' : ''}><summary><h3>${esc(q)}</h3>${icon('chevron', 'ic lk-chev')}</summary><div class="lk-faq-a"><p>${esc(a)}</p></div></details>`).join('');
  const hl = lang === 'en' ? '' : ' hreflang="en"';
  const guideCards = guides.slice(0, 4).map((g) => {
    const tr = S.guides.items[g.slug] || g;
    const local = g.local && g.local[lang];
    const href = local ? `${b}${local}.html` : `${b}${g.slug}.html`;
    const tag = local || lang === 'en' ? '' : `<em class="lk-tag">${S.guides.inEnglish}</em>`;
    return `<li><a href="${href}" class="lk-guide-card"${local ? '' : hl}>${art(g.icon, 'hi hi-lg')}<span class="lk-gc-b"><b>${esc(tr.short)}</b><small>${esc(tr.description)}</small>${tag}</span>${icon('arrow', 'ic lk-go')}</a></li>`;
  }).join('');
  const M = S.panels;
  return `
<section class="lk-hero" aria-labelledby="hero-title">
  <div class="season-accent" aria-hidden="true"></div>
  <canvas class="season-fx" aria-hidden="true"></canvas>
  <div class="season-bats" aria-hidden="true">${[1, 2, 3].map((n) => `<svg class="sb sb-${n}" viewBox="-70 -24 140 48"><path class="sb-w" d="M0 4 C-14 -14 -42 -20 -66 -10 C-56 -4 -54 4 -58 12 C-46 8 -36 10 -28 18 C-22 10 -12 8 0 12 C12 8 22 10 28 18 C36 10 46 8 58 12 C54 4 56 -4 66 -10 C42 -20 14 -14 0 4 Z"/><circle cy="2" r="11"/><circle cx="-4" cy="1" r="2.4" class="sb-e"/><circle cx="4" cy="1" r="2.4" class="sb-e"/></svg>`).join('')}</div>
  <div class="wrap lk-hero-grid">
    <div class="lk-hero-copy">
      <p class="lk-onair"><span class="lk-lamp" aria-hidden="true"></span>${h.eyebrow}</p>
      <h1 id="hero-title" class="lk-h1"><span>${h.h1a}</span> <span class="lk-h1-b">${h.h1b}</span></h1>
      <p class="lk-lede">${h.lede}</p>
      <div class="lk-cta">
        <a href="${b}app/" class="lk-btn lk-btn-lg">${icon('radio')}${h.cta1}</a>
        <a href="#tour" class="lk-btn lk-btn-lg lk-btn-ghost">${icon('play')}${h.cta2}</a>
      </div>
      <p class="lk-note">${icon('check')}${h.note}</p>
      <dl class="lk-readout"><div><dt>${h.freq[0]}</dt><dd>6</dd></div><div><dt>${h.freq[1]}</dt><dd>5</dd></div><div><dt>${h.freq[2]}</dt><dd>0</dd></div></dl>
    </div>
    <div class="lk-hero-art">${lookoutScene(esc(h.sceneLabel))}</div>
  </div>
</section>

<section class="lk-log" aria-label="${esc(h.logLabel)}">
  <ul class="wrap lk-log-list">${truths}</ul>
</section>

<section id="demo" class="lk-band lk-band-console" aria-labelledby="demo-title">
  <div class="wrap">
    <header class="lk-head rv"><p class="lk-kicker"><span class="lk-freq">88.1</span>${S.demo.kicker}</p><h2 id="demo-title" class="lk-h2">${S.demo.title}</h2><p>${S.demo.text}</p></header>
    <div class="lk-console rv">${demo(S, b)}</div>
  </div>
</section>

<section id="tour" class="lk-band" aria-labelledby="tour-title">
  <div class="wrap">
    <header class="lk-head rv"><p class="lk-kicker"><span class="lk-freq">91.7</span>${S.tour.kicker}</p><h2 id="tour-title" class="lk-h2">${S.tour.title}</h2><p>${S.tour.text}</p></header>
    <div class="rv">${tour(S, b)}</div>
  </div>
</section>

<section id="look" class="lk-band lk-band-log" aria-labelledby="look-title">
  <div class="wrap">
    <header class="lk-head rv"><p class="lk-kicker"><span class="lk-freq">95.3</span>${S.look.kicker}</p><h2 id="look-title" class="lk-h2">${S.look.title}</h2><p>${S.look.text}</p></header>
    <div class="pv-scene rv">
      <div class="monitor">${preview(S, b)}</div>
      <img class="char ch-luna" data-char="luna" src="${b}assets/art/characters/luna.svg" width="512" height="512" alt="" loading="lazy">
      <img class="char ch-fang" data-char="fang" src="${b}assets/art/characters/fang.svg" width="260" height="410" alt="" loading="lazy">
    </div>
  </div>
</section>

<div class="lk-panels">
${panel({ id: 'chat', freq: 'CH 1', media: chatMock(S, b), kicker: M.chat.kicker, title: M.chat.title, text: M.chat.text, extra: `<a href="${b}chat-without-signing-up.html" class="lk-more"${hl}>${M.chat.more}${icon('arrow')}</a>` })}
${panel({ id: 'share', flip: true, freq: 'CH 2', media: shareMock(S, b), kicker: M.share.kicker, title: M.share.title, text: M.share.text, extra: `<ul class="lk-ticks">${M.share.ticks.map(tick).join('')}</ul><a href="${b}voice-chat-in-browser-no-download.html" class="lk-more"${hl}>${M.share.more}${icon('arrow')}</a>` })}
${panel({ id: 'account', freq: 'CH 3', media: profileMock(S, b), kicker: M.account.kicker, title: M.account.title, text: M.account.text, extra: `<ul class="lk-ticks">${M.account.ticks.map(tick).join('')}</ul>` })}
</div>

<section id="invite" class="lk-band lk-band-desk" aria-labelledby="invite-title">
  <div class="wrap">
    <header class="lk-head rv"><p class="lk-kicker"><span class="lk-freq">99.1</span>${S.invite.kicker}</p><h2 id="invite-title" class="lk-h2">${S.invite.title}</h2><p>${S.invite.text}</p></header>
    <ol class="lk-qsls rv">${qslCards(S)}</ol>
    <div class="lk-qr rv">
      <figure class="lk-qr-card"><div class="lk-qr-svg">${qr}</div><figcaption>${art('qr')}<span>${S.invite.qrCaption}</span></figcaption></figure>
      <div class="lk-qr-copy">
        <h3 class="lk-h3">${S.invite.qrTitle}</h3>
        <p>${S.invite.qrBody}</p>
        <ul class="lk-ticks">${S.invite.ticks.map(tick).join('')}</ul>
        <a href="${b}peer-to-peer-chat-explained.html" class="lk-more"${hl}>${S.invite.more}${icon('arrow')}</a>
      </div>
    </div>
  </div>
</section>

<section id="private" class="lk-band" aria-labelledby="private-title">
  <div class="wrap">
    <header class="lk-head rv"><p class="lk-kicker"><span class="lk-freq">103.5</span>${S.private.kicker}</p><h2 id="private-title" class="lk-h2">${S.private.title}</h2><p>${S.private.text}</p></header>
    <div class="lk-scope rv" role="group" aria-label="${S.private.pathLabel}">
      <p class="lk-scope-row"><span class="lk-node">${art('browser')}<span>${S.private.you}</span></span><span class="lk-trace lk-trace-ok"><i></i></span><span class="lk-node">${art('browser')}<span>${S.private.friend}</span></span></p>
      <p class="lk-scope-cap">${S.private.cap1}</p>
      <p class="lk-scope-row"><span class="lk-node">${art('browser')}<span>${S.private.you}</span></span><span class="lk-trace lk-trace-x"><i></i></span><span class="lk-node lk-node-x">${art('no-server')}<span>${S.private.noServer}</span></span><span class="lk-trace lk-trace-x"><i></i></span><span class="lk-node">${art('browser')}<span>${S.private.friend}</span></span></p>
      <p class="lk-scope-cap">${S.private.cap2}</p>
    </div>
    <ul class="lk-patch rv">${priv}</ul>
    <p class="lk-honest">${art('moon')}<span>${S.private.honest}</span></p>
  </div>
</section>

<section id="use-cases" class="lk-band lk-band-log" aria-labelledby="use-title">
  <div class="wrap">
    <header class="lk-head rv"><p class="lk-kicker"><span class="lk-freq">LOG</span>${S.uses.kicker}</p><h2 id="use-title" class="lk-h2">${S.uses.title}</h2><p>${S.uses.text}</p></header>
    <ul class="lk-uses rv">${uses}</ul>
  </div>
</section>

<section id="compare" class="lk-band" aria-labelledby="compare-title">
  <div class="wrap">
    <header class="lk-head rv"><p class="lk-kicker"><span class="lk-freq">A/B</span>${C.kicker}</p><h2 id="compare-title" class="lk-h2">${C.title}</h2><p>${C.text}</p></header>
    <div class="lk-sheet" tabindex="0" role="region" aria-label="${C.label}">
      <table class="lk-cmp">
        <thead><tr><th scope="col"><span class="sr-only">${C.topic}</span></th><th scope="col"><span class="lk-th">${art('no-server')}<span>${C.server}</span></span></th><th scope="col" class="lk-us"><span class="lk-th">${art('den')}<span>${C.us}</span></span></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="lk-compare-note">${fmt(C.note, `${b}peer-to-peer-chat-explained.html`)}</p>
  </div>
</section>

<section id="mesh" class="lk-band lk-band-desk" aria-labelledby="mesh-title">
  <div class="wrap lk-mesh-grid">
    <figure class="lk-mesh-fig rv">${meshScene(esc(S.mesh.alt))}<figcaption><b>10</b> ${S.mesh.links}</figcaption></figure>
    <div>
      <header class="lk-head lk-head-left rv"><p class="lk-kicker"><span class="lk-freq">5</span>${S.mesh.kicker}</p><h2 id="mesh-title" class="lk-h2">${S.mesh.title}</h2></header>
      <p>${S.mesh.p1}</p>
      <p>${S.mesh.p2}</p>
      <ul class="lk-ticks">${S.mesh.ticks.map((x) => tick(fmt(x, `${b}webrtc-connection-failed-strict-nat.html`))).join('')}</ul>
    </div>
  </div>
</section>

<section id="faq" class="lk-band" aria-labelledby="faq-title">
  <div class="wrap lk-faq-grid">
    <header class="lk-head lk-head-left rv"><p class="lk-kicker"><span class="lk-freq">107.9</span>${S.faq.kicker}</p><h2 id="faq-title" class="lk-h2">${S.faq.title}</h2><p>${S.faq.text}</p></header>
    <div class="lk-faq rv">${faq}</div>
  </div>
</section>

<section id="guides" class="lk-band lk-band-log" aria-labelledby="guides-title">
  <div class="wrap">
    <header class="lk-head rv"><p class="lk-kicker"><span class="lk-freq">${icon('book')}</span>${S.guides.kicker}</p><h2 id="guides-title" class="lk-h2">${S.guides.title}</h2><p>${S.guides.text}</p></header>
    <ul class="lk-guides rv">${guideCards}</ul>
    <p class="lk-center"><a href="${guidesOf(b, lang)}" class="lk-btn lk-btn-ghost">${S.guides.all}${icon('arrow')}</a></p>
  </div>
</section>

<section class="lk-closing" aria-labelledby="final-title">
  <div class="wrap lk-closing-in">
    <h2 id="final-title" class="lk-h2 lk-h2-xl">${S.closing.title}</h2>
    <p>${S.closing.text}</p>
    <a href="${b}app/" class="lk-btn lk-btn-lg">${icon('radio')}${S.closing.cta}</a>
  </div>
  <div class="lk-closing-art" aria-hidden="true">${ridgeScene()}
    <div class="lineup">
      <img data-char="moss" src="${b}assets/art/characters/moss.svg" width="260" height="410" alt="" loading="lazy">
      <img data-char="nova" src="${b}assets/art/characters/nova.svg" width="260" height="410" alt="" loading="lazy">
      <img class="lu-luna" data-char="luna" src="${b}assets/art/characters/luna.svg" width="512" height="512" alt="" loading="lazy">
      <img data-char="fang" src="${b}assets/art/characters/fang.svg" width="260" height="410" alt="" loading="lazy">
      <img data-char="pip" src="${b}assets/art/characters/pip.svg" width="260" height="410" alt="" loading="lazy">
      <img data-char="ember" src="${b}assets/art/characters/ember.svg" width="260" height="410" alt="" loading="lazy">
    </div>
  </div>
</section>`;
}

/** Strings site.js needs on the home page. */
export function jsStrings(lang) {
  const S = STR[lang];
  return {
    demo: { captions: S.demo.captions, intro: S.demo.intro, links: S.demo.links, play: S.demo.play, pause: S.demo.pause, waiting: S.demo.waiting, found: S.demo.found, eye: S.demo.eyeStates },
    tour: { play: S.tour.play, pause: S.tour.pause, again: S.tour.again, next: S.tour.next },
    pv: S.pv,
  };
}

export function homeJsonLd(lang, guides) {
  const S = STR[lang];
  const url = `${SITE}${lang === 'en' ? '' : `${lang}/`}`;
  const inLanguage = lang === 'pt' ? 'pt-BR' : lang;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'howlden',
      url,
      inLanguage,
      applicationCategory: 'CommunicationApplication',
      operatingSystem: 'Any modern browser (Windows, macOS, Linux, Android, iOS)',
      browserRequirements: 'Requires a browser with WebRTC and JavaScript',
      description: S.meta.homeDesc,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      isAccessibleForFree: true,
      license: 'https://opensource.org/licenses/MIT',
      softwareVersion: VERSION,
      screenshot: `${SITE}og.png`,
      image: `${SITE}assets/mascot.svg`,
      author: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404', sameAs: ['https://www.linkedin.com/in/alexandre-silva-173687256/'] },
      hasPart: guides.map((g) => ({ '@type': 'TechArticle', headline: g.h1, url: `${SITE}${g.slug}.html`, inLanguage: 'en' })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: 'howlden',
      codeRepository: 'https://github.com/kwy404/howlden',
      programmingLanguage: 'JavaScript',
      license: 'https://opensource.org/licenses/MIT',
      version: VERSION,
      author: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage,
      mainEntity: S.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
}
