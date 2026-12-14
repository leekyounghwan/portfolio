// 히스토리 (icon: assets/emoji 의 Noto Emoji 파일 이름, 제목 앞에 붙는다)
const HISTORY = [
  { year: '2021', title: '', desc: '' },
  { icon: ['backpack'], title: '신구대학교 IT소프트웨어과 입학', desc: '' },
  { year: '2023', title: '', desc: ''},
  { icon: ['helmet'], title: '육군 수송 부사관 임관', desc: '2022 입대 ~ 2024 전역' },
  { year: '2024', title: '', desc: '' },
  { icon: ['flag-us', 'flag-ca'], title: '미국-캐나다 어학연수', desc: '샌디에고-토론토' },
  { year: '2025', title: '', desc: '' },
  { icon: ['backpack'], title: '복학', desc: '' },
  { icon: ['desktop'], title: '포토부스 프로그램 - Pik-cha', desc: '촬영부터 결과물까지 이어지는 포토부스 프로그램 구현' },
  { icon: ['phone'], title: '여행 SNS 앱 - Tripic', desc: '여행 경로 기록과 공유, 여행 계획을 한 앱에 담은 Flutter 앱 개발' },
  { year: '2026', title: '', desc: '' },
  { icon: ['backpack'], title: '컴퓨터소프트웨어과 학회장', desc: '' },
  { icon: ['backpack'], title: '학회연합회 부학연장', desc: '' },
  { icon: ['desktop'], title: '포토부스 프로그램 고도화 - Pik-cha', desc: '2025년에 만든 포토부스 프로그램을 다듬고 기능을 넓힌 후속 작업' },
  { icon: ['desktop'], title: '학습 몰입도 분석 솔루션 - Watchman', desc: '학습 중 몰입도를 분석하고 실시간으로 행동을 교정해 주는 솔루션 개발' },
  { icon: ['flag-my'], title: '해외봉사', desc: '말레이시아 쿠알라룸푸르 난민학교' },
  { icon: ['phone'], title: 'AI 관계 유지 앱 - HA‘WE', desc: '관계에 맞춘 AI 미션으로 소중한 사이를 이어 가는 앱 개발' },
  { icon: ['desktop'], title: '여행 계획과 아카이브 웹 - TripCanvas', desc: '여행 계획을 세우고 다녀온 여행을 한곳에 모아 두는 웹 개발' },

];

const STEP_DEG = 17;        // 연도 사이의 호 각도
const STEP_VH = 60;         // 연도 하나당 스크롤 길이

const track = document.getElementById('historyTrack');
const stage = document.getElementById('stage');
const arc = document.getElementById('arc');
const list = document.getElementById('years');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = HISTORY.length;

// render
const dots = [];
const items = HISTORY.map((h, i) => {
  const dot = document.createElement('span');
  dot.className = 'year-dot';
  stage.insertBefore(dot, list);
  dots.push(dot);

  const mid = !h.year; // 연도 사이 항목
  if (mid) dot.classList.add('is-mid');
  const li = document.createElement('li');
  li.className = mid ? 'year is-mid' : 'year';
  const text = h.title.replace(/<br>/g, ' ');
  li.innerHTML = `
    <button class="year-btn" type="button" aria-label="${mid ? text : `${h.year}년: ${text}`}">
      <span class="year-num">${mid ? '' : h.year}</span>
    </button>
    <div class="year-detail"><strong>${(h.icon || []).map((e) => `<img class="year-emoji" src="assets/emoji/${e}.svg" alt="" width="20" height="20">`).join('')}${h.title}</strong><span>${h.desc}</span></div>`;
  li.querySelector('button').addEventListener('click', () => goTo(i));
  list.appendChild(li);
  return {
    li,
    num: li.querySelector('.year-num'),
    detail: li.querySelector('.year-detail'),
  };
});

const count = document.createElement('p');
count.className = 'history-count';
count.setAttribute('aria-live', 'polite');
stage.appendChild(count);

// 넓은 화면의 경우 히스토리 위 커서 스크롤로 연도 확인
// 좁은 화면의 경우 히스토리를 고정시켜 스크롤로 연도 확인
const historyBox = document.getElementById('history');
const narrowMQ = matchMedia('(max-width: 900px)');
const wheelMode = () => !narrowMQ.matches;
const TRACK_H = `calc(${N - 1} * ${STEP_VH}vh + 100vh)`;

// 연도마다 스크롤이 살짝 멈추도록 스냅 지점
const snaps = HISTORY.map((_, i) => {
  const m = document.createElement('span');
  m.className = 'snap';
  m.style.top = `calc(${i} * ${STEP_VH}vh)`;
  return m;
});

function applyMode() {
  const narrow = !wheelMode();
  track.style.height = narrow ? TRACK_H : '';
  if (narrow && snaps[0].parentNode !== track) snaps.forEach((m) => track.appendChild(m));
  if (!narrow && snaps[0].parentNode) snaps.forEach((m) => m.remove());
}
applyMode();

// scroll → progress
let target = 0, current = 0, raf = 0, geo = null;

function measure() {
  applyMode();
  const W = stage.clientWidth, H = stage.clientHeight;
  const narrow = W < 600;
  const R = narrow ? Math.max(H * 0.5, 320) : H * 0.62;
  const cx = W * (narrow ? 0.26 : 0.2) - R; // 소개 옆 칸에 맞춰 호를 왼쪽으로
  const cy = H / 2;
  arc.style.cssText = `left:${cx - R}px;top:${cy - R}px;width:${2 * R}px;height:${2 * R}px`;
  items.forEach((it) => { it.w = it.num.offsetWidth; it.h = it.num.offsetHeight; }); // 연도마다 글자 폭이 달라서 각각 잰다
  geo = { W, H, R, cx, cy, narrow, numW: items[0].num.offsetWidth, numH: items[0].num.offsetHeight, liH: items[0].li.offsetHeight };
}

function readScroll() {
  if (wheelMode()) return; // 넓은 화면은 휠이 target을 정함
  const el = track;
  const rect = el.getBoundingClientRect();
  const range = el.offsetHeight - innerHeight;
  const t = Math.min(1, Math.max(0, -rect.top / range));
  target = t * (N - 1);
}

function draw() {
  const { W, R, cx, cy, narrow } = geo;
  const active = Math.round(current);
  const maxScale = narrow ? 1.9 : 2.3;

  items.forEach((it, i) => {
    const k = i - current;
    const d = Math.abs(k);
    const th = (k * STEP_DEG * Math.PI) / 180;
    const deg = k * STEP_DEG;
    const visible = Math.abs(deg) < 100;

    const dx = cx + R * Math.cos(th), dy = cy + R * Math.sin(th);
    dots[i].style.transform = `translate(${dx}px, ${dy}px) rotate(${deg}deg)`; // 시계 눈금처럼 호의 바깥쪽을 향하게
    dots[i].style.opacity = visible ? 1 : 0;
    dots[i].classList.toggle('is-on', i === active);

    const gap = narrow ? 26 : 40;
    const lx = cx + (R + gap) * Math.cos(th), ly = cy + (R + gap) * Math.sin(th);
    const near = Math.max(0, 1 - d);
    const s = 1 + (maxScale - 1) * near;
    const fade = Math.min(1, Math.max(0, 1 - (Math.abs(deg) - 55) / 40));

    it.li.style.transform = `translate(${lx}px, ${ly}px) rotate(${deg}deg) translateY(-50%)`;
    it.li.style.opacity = fade;
    it.li.style.visibility = visible ? 'visible' : 'hidden';
    it.li.classList.toggle('is-active', i === active);
    it.num.style.transform = `scale(${s})`;

    const op = Math.max(0, 1 - d * 2.2);
    it.detail.style.opacity = op;
    if (narrow) {
      it.detail.style.left = '0px';
      it.detail.style.top = `${geo.liH / 2 + (it.h * s) / 2 + 12}px`;
      it.detail.style.transform = 'none';
      it.detail.style.width = `${Math.max(160, W - lx - 24)}px`;
    } else {
      it.detail.style.left = `${it.w * s + 28}px`;
      it.detail.style.top = '50%';
      it.detail.style.transform = 'translateY(-50%)';
      it.detail.style.width = `${Math.max(180, Math.min(280, W - lx - it.w * s - 56))}px`;
    }
  });

  count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
}

function tick() {
  const diff = target - current;
  current = reduce || Math.abs(diff) < 0.001 ? target : current + diff * 0.14;
  draw();
  raf = current !== target ? requestAnimationFrame(tick) : 0;
}
function kick() { readScroll(); if (!raf) raf = requestAnimationFrame(tick); }

function goTo(i) {
  if (wheelMode()) { target = i; if (!raf) raf = requestAnimationFrame(tick); return; }
  const el = track;
  const top = el.getBoundingClientRect().top + scrollY;
  const range = el.offsetHeight - innerHeight;
  scrollTo({ top: top + (i / (N - 1)) * range, behavior: reduce ? 'auto' : 'smooth' });
}

addEventListener('scroll', kick, { passive: true });
addEventListener('resize', () => { measure(); readScroll(); current = target; draw(); });

// 넓은 화면의 히스토리가 끝에 닿으면 페이지가 이어서 내려감
const WHEEL_STEP = 220; // 연도 한 칸에 필요한 휠 거리
let wheelLock = 0, settle = 0;
historyBox.addEventListener('wheel', (e) => {
  if (!wheelMode() || e.ctrlKey) return;
  const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
  const canMove = dy > 0 ? target < N - 1 : target > 0;
  // 돌리던 중 끝에 닿은 관성 스크롤은 잠깐 막아 페이지가 튀지 않게
  if (!canMove && performance.now() > wheelLock) return;
  e.preventDefault();
  if (canMove) {
    target = Math.min(N - 1, Math.max(0, target + dy / WHEEL_STEP));
    wheelLock = performance.now() + 200;
  }
  clearTimeout(settle);
  settle = setTimeout(() => { target = Math.round(target); if (!raf) raf = requestAnimationFrame(tick); }, 140);
  if (!raf) raf = requestAnimationFrame(tick);
}, { passive: false });

// 키보드 이용 시 히스토리 안에서 위/아래 화살표로 이동
historyBox.addEventListener('keydown', (e) => {
  if (!wheelMode() || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
  e.preventDefault();
  const i = Math.min(N - 1, Math.max(0, Math.round(target) + (e.key === 'ArrowDown' ? 1 : -1)));
  goTo(i);
  items[i].li.querySelector('button').focus({ preventScroll: true });
});
document.fonts?.ready.then(() => { measure(); draw(); });

measure();
readScroll();
current = target;
draw();

// 기술 스택
(() => {
  const box = document.querySelector('.stack-filter');
  const grid = document.querySelector('.stack-grid');
  if (!box || !grid) return;
  const pill = box.querySelector('.sf-pill');
  const btns = [...box.querySelectorAll('.sf-btn')];
  const techs = [...grid.querySelectorAll('.tech')];
  btns.forEach((b) => {
    const f = b.dataset.filter;
    b.querySelector('.sf-n').textContent = f === 'all' ? techs.length : techs.filter((t) => t.dataset.level === f).length;
  });
  const movePill = (b) => {
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = `translateX(${b.offsetLeft}px)`;
  };
  const select = (b) => {
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    grid.dataset.filter = b.dataset.filter;
    movePill(b);
  };
  btns.forEach((b) => b.addEventListener('click', () => select(b)));
  const current = () => btns.find((b) => b.getAttribute('aria-pressed') === 'true');
  addEventListener('resize', () => movePill(current()));
  document.fonts.ready.then(() => movePill(current()));
  movePill(current());
})();

// ----- 상단 바: 첫 화면(종이) 위에서는 종이, 그 아래(흰 바탕)에서는 흰색 -----
(() => {
  const bar = document.querySelector('.bar');
  const hero = document.querySelector('.hero');
  if (!bar || !hero) return;
  const io = new IntersectionObserver(([e]) => bar.classList.toggle('on-hero', e.isIntersecting), {
    rootMargin: `-${bar.offsetHeight}px 0px 0px 0px`,
  });
  io.observe(hero);
})();

// ----- 사진 띠: 한 벌을 복제해 이어 붙여 끊김 없이 흐르게 -----
(() => {
  const track = document.querySelector('.gallery-track');
  if (!track) return;
  // 아직 없는 사진은 빈 둥근 칸으로 남긴다
  const dropIfMissing = (img) => {
    if (img.complete && !img.naturalWidth) img.remove();
    else img.addEventListener('error', () => img.remove(), { once: true });
  };
  track.querySelectorAll('img').forEach(dropIfMissing);
  const originals = [...track.children];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    originals.forEach((li) => {
      const copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('img')?.setAttribute('alt', '');
      const img = copy.querySelector('img');
      if (img) dropIfMissing(img);
      track.appendChild(copy);
    });
  }
  // 사진 수와 상관없이 같은 속도(초당 약 70px)로 흐르게
  const SPEED = 70;
  const setDur = () => track.style.setProperty('--gallery-dur', `${track.scrollWidth / 2 / SPEED}s`);
  setDur();
  addEventListener('resize', setDur);
})();

// ----- 프로젝트(Apps·Webs): 프로젝트를 넘기면 목업 안에서 화면이 밀려 바뀐다 -----
document.querySelectorAll('.pshow:not(.pstatic)').forEach((root) => {
  const screens = [...root.querySelectorAll('.ps-screen')];
  const texts = [...root.querySelectorAll('.ps-text')];
  const now = root.querySelector('.ps-now');
  const more = root.querySelector('.ps-more');
  const n = screens.length;
  const pad = (v) => String(v).padStart(2, '0');

  // 목업 양옆 화살표: 지금 프로젝트 안에서 화면(이미지)을 넘긴다. 처음과 끝에서는 멈춘다
  const device = root.querySelector('.device');
  const pgPrev = root.querySelector('.pg-prev');
  const pgNext = root.querySelector('.pg-next');
  const pages = screens.map((el) => [...el.querySelectorAll('img')]);
  const at = screens.map(() => 0);
  screens.forEach((el, i) => el.classList.toggle('has-pages', pages[i].length > 1));
  function page(i, to) {
    const imgs = pages[i];
    at[i] = Math.max(0, Math.min(imgs.length - 1, to));
    imgs.forEach((img, k) => {
      img.classList.toggle('is-on', k === at[i]);
      img.classList.toggle('is-before', k < at[i]);
      img.setAttribute('aria-hidden', k === at[i] ? 'false' : 'true');
    });
  }
  function syncPager() {
    const total = pages[cur].length;
    device.dataset.pages = total;
    pgPrev.disabled = at[cur] === 0;
    pgNext.disabled = at[cur] === total - 1;
  }
  screens.forEach((_, i) => page(i, 0));
  [pgPrev, pgNext].forEach((b) => b.addEventListener('click', () => { page(cur, at[cur] + +b.dataset.step); syncPager(); }));

  let cur = 0;
  root.querySelector('.ps-total').textContent = pad(n);
  if (n < 2) { root.querySelector('.ps-nav').hidden = true; syncPager(); return; }

  // 목업 안에서만 바뀐다: 앞으로 넘기면 새 화면이 오른쪽에서 들어오고 지금 화면은 왼쪽으로 나간다 (뒤로는 반대)
  function show(to, dir) {
    const from = cur;
    cur = (to + n) % n;
    if (cur !== from) page(cur, 0);   // 다른 프로젝트로 넘어가면 그 프로젝트의 첫 화면부터
    syncPager();
    screens.forEach((el, i) => {
      el.setAttribute('aria-hidden', i === cur ? 'false' : 'true');
      if (i === cur) {
        // 들어올 쪽에 먼저 옮겨 두고 가운데로 민다
        el.classList.add('no-anim');
        el.classList.remove('is-current');
        el.classList.toggle('is-before', dir < 0);
        void el.offsetWidth;
        if (dir) el.classList.remove('no-anim');
        el.classList.remove('is-before');
        el.classList.add('is-current');
        if (!dir) { void el.offsetWidth; el.classList.remove('no-anim'); }
      } else if (i === from && dir) {
        el.classList.remove('is-current', 'no-anim');
        el.classList.toggle('is-before', dir > 0);
      } else {
        // 나머지는 보이지 않게 오른쪽 밖에 그대로 놓는다 (움직이면 화면을 가로지르므로 애니메이션 없이)
        el.classList.add('no-anim');
        el.classList.remove('is-current', 'is-before');
      }
    });
    texts.forEach((t, i) => t.classList.toggle('is-current', i === cur));
    now.textContent = pad(cur + 1);
    // 자세히 보기: 지금 보이는 프로젝트의 페이지로
    if (more && texts[cur]?.dataset.slug) more.href = `project.html?p=${texts[cur].dataset.slug}`;
  }
  show(0, 0);

  root.querySelectorAll('.ps-btn').forEach((b) => b.addEventListener('click', () => show(cur + +b.dataset.dir, +b.dataset.dir)));

  // 키보드: 슬라이드 안에서 좌우 화살표
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, -1); }
  });
});

// ----- 커서가 다가오면 글자가 하나씩 자석처럼 비켜났다가 돌아온다 (첫 화면 + 섹션 제목) -----
// title: 글자 크기를 잴 요소, lines: 글자로 나눌 span 들, area: 커서를 듣는 범위, ready: 움직여도 되는지
// ----- 첫 화면: "Portfolio" 의 마지막 o 가 오른쪽 빈자리로 굴러갔다 돌아온다 -----
// o 는 옆으로 긴 타원이라, 반 바퀴(180°) 구르는 거리 = 타원 둘레의 절반.
// 도는 동안 바닥에서 중심까지 높이가 바뀌므로 그만큼 들어 올려 바닥에 붙어 구르게 한다
function rollLastO(title, line) {
  if (!line) return;
  // 커서 모션으로 글자가 이미 나뉘었으면 마지막 글자를 쓰고, 아니면 마지막 글자만 감싼다
  let host = line.querySelector('.ch:last-child');
  if (!host) {
    const node = line.firstChild; const text = node.textContent;
    const range = document.createRange();
    range.setStart(node, text.length - 1); range.setEnd(node, text.length);
    const before = range.getBoundingClientRect().left;
    node.textContent = text.slice(0, -1);
    host = document.createElement('span'); host.textContent = text.slice(-1);
    line.appendChild(host);
    host.style.display = 'inline-block';
    const d = before - host.getBoundingClientRect().left;   // 감싸며 사라진 커닝을 되돌린다
    if (Math.abs(d) > 0.1) host.style.marginLeft = `${(d / parseFloat(getComputedStyle(title).fontSize)).toFixed(4)}em`;
  }
  const inner = document.createElement('span');
  inner.className = 'roll-o-in'; inner.textContent = host.textContent;
  host.textContent = ''; host.appendChild(inner);

  // o 잉크의 크기와 가운데를 잰다 (회전 중심을 상자 가운데가 아니라 잉크 가운데에 둔다)
  const cs = getComputedStyle(inner); const fs = parseFloat(cs.fontSize);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
  const m = ctx.measureText(inner.textContent);
  const mark = document.createElement('span');   // 기준선 위치를 재는 0 크기 표시
  mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  inner.appendChild(mark);
  const base = mark.getBoundingClientRect().top; mark.remove();
  const box = inner.getBoundingClientRect();
  const ox = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
  const oy = base - box.top - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  inner.style.transformOrigin = `${(ox / fs).toFixed(4)}em ${(oy / fs).toFixed(4)}em`;

  const a = (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 2 / fs;    // 가로 반지름 (em)
  const b = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 2 / fs; // 세로 반지름 (em)
  const D = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))) / 2; // 둘레의 절반 (라마누잔 근사)
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const pose = (s) => {   // s: 0(제자리) → 1(반 바퀴 굴러간 자리)
    const th = s * Math.PI;
    const lift = Math.hypot(a * Math.sin(th), b * Math.cos(th)) - b;   // 바닥에서 중심까지 높이가 는 만큼
    return `translate(${(s * D).toFixed(4)}em, ${(-lift).toFixed(4)}em) rotate(${(th * 180 / Math.PI).toFixed(2)}deg)`;
  };
  // 7초 한 주기: 쉼 → 굴러감 → 쉼 → 돌아옴 → 쉼
  const frames = [];
  const move = (from, to, out) => {
    for (let i = 0; i <= 24; i++) {
      const p = i / 24; const s = ease(p);
      frames.push({ offset: from + (to - from) * p, transform: pose(out ? s : 1 - s) });
    }
  };
  frames.push({ offset: 0, transform: pose(0) });
  move(0.10, 0.38, true);
  move(0.58, 0.86, false);
  frames.push({ offset: 1, transform: pose(0) });

  const start = () => inner.animate(frames, { duration: 7000, delay: 800, iterations: Infinity });
  if (title.classList.contains('is-risen')) start();
  else new MutationObserver((_, ob) => {
    if (title.classList.contains('is-risen')) { ob.disconnect(); start(); }
  }).observe(title, { attributes: true, attributeFilter: ['class'] });
}

function magnetize({ title, lines, area, ready = () => true }) {
  // 글자마다 감싼다 (읽기 프로그램은 title 의 aria-label 을 읽는다).
  // 감싸면 글자 사이 커닝이 사라지므로, 감싸기 전 글자 자리를 재 두었다가 그 차이를 margin 으로 되돌린다
  const chars = [];
  function split() {
    const fsz = parseFloat(getComputedStyle(title).fontSize);
    lines.forEach((line) => {
      const node = line.firstChild; const text = node.textContent;
      const before = [];
      const range = document.createRange();
      for (let i = 0; i < text.length; i++) { range.setStart(node, i); range.setEnd(node, i + 1); before.push(range.getBoundingClientRect().left); }
      line.textContent = '';
      line.setAttribute('aria-hidden', 'true');
      const els = [...text].map((c) => {
        const s = document.createElement('span');
        s.className = 'ch'; s.textContent = c; line.appendChild(s);
        chars.push({ el: s, x: 0, y: 0, cx: 0, cy: 0, tx: 0, ty: 0 });
        return s;
      });
      // 앞 글자에 준 margin 은 이미 뒤 글자 자리에 반영되므로, 매번 다시 재서 남은 차이만 준다
      const x0 = els[0].getBoundingClientRect().left;
      els.forEach((s, i) => {
        if (!i) return;
        const d = (before[i] - before[0]) - (s.getBoundingClientRect().left - x0);
        if (Math.abs(d) > 0.1) s.style.marginLeft = `${(d / fsz).toFixed(4)}em`;
      });
    });
  }

  let R = 200, PUSH = 30;
  // 글자 원래 자리(title 기준 좌표)를 잰다: 지금 밀린 만큼 빼고 잰다.
  // title 기준이라 스크롤하거나 고정(sticky)돼도 자리가 어긋나지 않는다
  function measure() {
    const t = title.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(title).fontSize);
    R = fs * 1.35;          // 이 거리 안에서 반응
    PUSH = fs * 0.22;       // 가장 가까울 때 밀리는 거리
    chars.forEach((c) => {
      const r = c.el.getBoundingClientRect();
      c.cx = r.left + r.width / 2 - c.x - t.left;
      c.cy = r.top + r.height / 2 - c.y - t.top;
    });
  }

  let px = -1e4, py = -1e4, inside = false, raf = 0;
  function frame() {
    raf = 0;
    const t = title.getBoundingClientRect();
    const mx = inside ? px - t.left : -1e4, my = inside ? py - t.top : -1e4;
    let moving = false;
    for (const c of chars) {
      const dx = c.cx - mx, dy = c.cy - my;
      const d = Math.hypot(dx, dy);
      if (d < R && d > 0.01) {
        const k = 1 - d / R; const f = k * k * PUSH;   // 가까울수록 세게
        c.tx = (dx / d) * f; c.ty = (dy / d) * f;
      } else { c.tx = 0; c.ty = 0; }
      // 스프링처럼 부드럽게 따라간다
      c.x += (c.tx - c.x) * 0.16; c.y += (c.ty - c.y) * 0.16;
      if (Math.abs(c.tx - c.x) > 0.05 || Math.abs(c.ty - c.y) > 0.05) moving = true;
      else { c.x = c.tx; c.y = c.ty; }
      c.el.style.transform = (c.x || c.y) ? `translate(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px)` : '';
    }
    if (moving) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  let measured = false, split_ = false;
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { split(); split_ = true; });
  area.addEventListener('pointermove', (e) => {
    if (!split_ || !ready()) return;
    if (!measured) { measure(); measured = true; }
    px = e.clientX; py = e.clientY; inside = true;
    kick();
  });
  area.addEventListener('pointerleave', () => { inside = false; kick(); });
  addEventListener('scroll', () => { if (inside) kick(); }, { passive: true });   // 커서는 그대로인데 글자가 스크롤로 다가올 때
  addEventListener('resize', () => { measured = false; });
}

(() => {
  const title = document.querySelector('.hero-title');
  const hero = document.querySelector('.hero');
  if (!title || !hero) return;
  const lines = [...title.querySelectorAll('.line > span')];
  // 등장(rise)이 끝나면 줄 잘림을 푼다
  lines.at(-1)?.addEventListener('animationend', () => title.classList.add('is-risen'), { once: true });
  setTimeout(() => title.classList.add('is-risen'), 1600);

  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const roll = () => { if (!still.matches) rollLastO(title, lines.at(-1)); };
  if (!fine.matches || still.matches) { fontsReady.then(roll); return; }

  magnetize({ title, lines, area: hero, ready: () => title.classList.contains('is-risen') });
  fontsReady.then(roll);   // magnetize 가 글자를 나눈 뒤에 (같은 약속에 먼저 걸었으므로 먼저 돈다)

  // 섹션 제목(About · Projects · Contact): 제목 글자를 한 겹 감싸 같은 방식으로 움직인다
  document.querySelectorAll('.block-head h2').forEach((h2) => {
    const text = h2.textContent.trim();
    h2.setAttribute('aria-label', text);
    const inner = document.createElement('span');
    inner.className = 'mag'; inner.textContent = text;
    h2.textContent = ''; h2.appendChild(inner);
    magnetize({ title: h2, lines: [inner], area: h2.closest('section') || h2 });
  });
})();

// ----- About 의 Email: 누르면 주소가 복사된다 -----
document.querySelectorAll('.copy-mail').forEach((btn) => {
  const note = btn.nextElementSibling;
  let hide;
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch {
      // http 로 열었거나 권한이 없을 때: 숨긴 입력칸으로 복사
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      ok = document.execCommand('copy'); ta.remove();
    }
    note.textContent = ok ? '복사됨' : text;   // 실패하면 주소를 보여줘서 직접 복사할 수 있게
    note.classList.add('is-on');
    clearTimeout(hide);
    hide = setTimeout(() => note.classList.remove('is-on'), ok ? 1600 : 6000);
  });
});

// 로고(#top) 클릭: 주소에 #top을 남기지 않고 맨 위로
// html의 scroll-snap이 부드러운 스크롤을 중간에 붙잡지 않도록 스크롤 동안만 끈다
document.querySelectorAll('a[href="#top"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const root = document.documentElement;
  root.style.scrollSnapType = 'none';
  let done = 0;
  const restore = () => {
    if (done) return; done = 1;
    root.style.scrollSnapType = '';
    removeEventListener('scrollend', restore);
  };
  addEventListener('scrollend', restore);
  setTimeout(restore, 1500); // scrollend가 없는 브라우저 대비
  scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}));

