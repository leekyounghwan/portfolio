// 연도별 히스토리 — TODO: 본인 히스토리로 바꿔주세요 (개수는 자유)
const HISTORY = [
  { year: '2019', title: '첫 코드', desc: '처음으로 프로그래밍을 접한 해.' },
  { year: '2020', title: '컴퓨터공학 입문', desc: '자료구조와 알고리즘을 공부하기 시작.' },
  { year: '2021', title: '첫 웹 서비스', desc: '직접 기획하고 만든 첫 웹 서비스 배포.' },
  { year: '2022', title: '팀 프로젝트', desc: '협업과 코드 리뷰를 처음 경험.' },
  { year: '2023', title: '프론트엔드 심화', desc: 'React와 TypeScript로 실서비스 개발.' },
  { year: '2024', title: '백엔드 확장', desc: 'API 설계와 배포 파이프라인 구축.' },
  { year: '2025', title: '포트폴리오 정리', desc: '지금까지의 작업을 한곳에 모으기 시작.' },
  { year: '2026', title: '지금', desc: '새로운 팀에서 함께 만들 일을 찾는 중.' },
];

const STEP_DEG = 17;        // 연도 사이의 호 각도
const STEP_VH = 70;         // 연도 하나당 스크롤 길이(vh)

const track = document.getElementById('historyTrack');
const stage = document.getElementById('stage');
const arc = document.getElementById('arc');
const list = document.getElementById('years');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = HISTORY.length;

// ----- render -----
const dots = [];
const items = HISTORY.map((h, i) => {
  const dot = document.createElement('span');
  dot.className = 'year-dot';
  stage.insertBefore(dot, list);
  dots.push(dot);

  const li = document.createElement('li');
  li.className = 'year';
  li.innerHTML = `
    <button class="year-btn" type="button" aria-label="${h.year}년: ${h.title}">
      <span class="year-num">${h.year}</span>
    </button>
    <div class="year-detail"><strong>${h.title}</strong><span>${h.desc}</span></div>`;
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

// 넓은 화면: 소개·히스토리·스택 한 화면(aboutPin)이 고정되고 그 스크롤로 연도를 돌린다
// 좁은 화면: 히스토리 칸(track)만 고정된다
const pin = document.getElementById('aboutPin');
const narrowMQ = matchMedia('(max-width: 900px)');
const scroller = () => (narrowMQ.matches || !pin ? track : pin);
const TRACK_H = `calc(${N - 1} * ${STEP_VH}vh + 100vh)`;

// 연도마다 스크롤이 살짝 멈추도록 스냅 지점
const snaps = HISTORY.map((_, i) => {
  const m = document.createElement('span');
  m.className = 'snap';
  m.style.top = `calc(${i} * ${STEP_VH}vh)`;
  return m;
});

function applyMode() {
  const el = scroller();
  track.style.height = el === track ? TRACK_H : '';
  if (pin) pin.style.height = el === pin ? TRACK_H : '';
  if (snaps[0].parentNode !== el) snaps.forEach((m) => el.appendChild(m));
}
applyMode();

// ----- scroll → progress -----
let target = 0, current = 0, raf = 0, geo = null;

function measure() {
  applyMode();
  const W = stage.clientWidth, H = stage.clientHeight;
  const narrow = W < 600;
  const R = narrow ? Math.max(H * 0.5, 320) : H * 0.62;
  const cx = W * (narrow ? 0.26 : 0.2) - R; // 소개 옆 칸에 맞춰 호를 왼쪽으로
  const cy = H / 2;
  arc.style.cssText = `left:${cx - R}px;top:${cy - R}px;width:${2 * R}px;height:${2 * R}px`;
  items.forEach((it) => { it.w = it.num.offsetWidth; }); // 연도마다 글자 폭이 달라서 각각 잰다
  geo = { W, H, R, cx, cy, narrow, numW: items[0].num.offsetWidth, numH: items[0].num.offsetHeight, liH: items[0].li.offsetHeight };
}

function readScroll() {
  const el = scroller();
  const rect = el.getBoundingClientRect();
  const range = el.offsetHeight - innerHeight;
  const t = Math.min(1, Math.max(0, -rect.top / range));
  target = t * (N - 1);
}

function draw() {
  const { W, R, cx, cy, narrow, numW, numH } = geo;
  const active = Math.round(current);
  const maxScale = narrow ? 1.9 : 2.3;

  items.forEach((it, i) => {
    const k = i - current;
    const d = Math.abs(k);
    const th = (k * STEP_DEG * Math.PI) / 180;
    const deg = k * STEP_DEG;
    const visible = Math.abs(deg) < 100;

    const dx = cx + R * Math.cos(th), dy = cy + R * Math.sin(th);
    dots[i].style.transform = `translate(${dx}px, ${dy}px)`;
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
      it.detail.style.top = `${geo.liH / 2 + (numH * s) / 2 + 12}px`;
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
  const el = scroller();
  const top = el.getBoundingClientRect().top + scrollY;
  const range = el.offsetHeight - innerHeight;
  scrollTo({ top: top + (i / (N - 1)) * range, behavior: reduce ? 'auto' : 'smooth' });
}

addEventListener('scroll', kick, { passive: true });
addEventListener('resize', () => { measure(); readScroll(); current = target; draw(); });
document.fonts?.ready.then(() => { measure(); draw(); });

measure();
readScroll();
current = target;
draw();

// ----- 기술 스택: 숙련도 필터 -----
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
