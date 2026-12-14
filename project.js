// 프로젝트 상세 페이지: project-data.js 의 내용을 주소(?p=slug)에 맞춰 그린다
(() => {
  const list = window.PROJECTS || [];
  if (!list.length) return;
  const slug = new URLSearchParams(location.search).get('p');
  const i = Math.max(0, list.findIndex((x) => x.slug === slug));
  const p = list[i];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isApp = p.kind === 'app';
  const label = isApp ? 'App' : 'Web';
  const fullTitle = p.name ? `${p.title} ${p.name}` : p.title;

  document.title = `${fullTitle} | devleeekh Portfolio`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', p.summary);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', p.summary);

  // ----- 첫 화면: 글 + 목업 -----
  $('pdPanel').dataset.kind = p.kind;
  $('pdBack').href = `index.html#${isApp ? 'apps' : 'webs'}`;
  $('pdKicker').textContent = `${label} / ${p.period}`;
  $('pdTitle').innerHTML = p.name ? `${esc(p.title)} <span>${esc(p.name)}</span>` : esc(p.title);
  $('pdSummary').textContent = p.summary;
  $('pdMeta').innerHTML = [['기간', p.period], ['역할', p.role], ['팀', p.team]]
    .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('pdLinks').innerHTML = (p.links || []).map((l, n) =>
    `<a class="${n === 0 ? 'ps-link' : 'pd-link2'}" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');

  const device = isApp
    ? { cls: 'phone', frame: ['assets/mockup/phone-frame.png', 900, 1860], over: ['assets/mockup/phone-island.png', 258, 75], scr: [1206, 2622] }
    : { cls: 'laptop', frame: ['assets/mockup/laptop-frame.png', 1600, 1116], over: ['assets/mockup/laptop-notch.png', 163, 29], scr: [1728, 1100] };
  // 첫 화면 목업: gallery 의 화면들을 넣고 목업 아래 화살표로 넘겨 본다 (gallery 가 비면 cover 한 장)
  const shots = p.gallery?.length ? p.gallery : [p.cover].filter(Boolean);
  const pad2 = (v) => String(v).padStart(2, '0');
  const many = shots.length > 1;
  $('pdDevice').innerHTML = `
    <div class="device ${device.cls}">
      <img class="device-frame" src="${device.frame[0]}" alt="" width="${device.frame[1]}" height="${device.frame[2]}">
      <ul class="ps-screens"><li class="ps-screen is-current${many ? ' has-pages' : ''}">${shots.map((g, n) => `
        <img src="${esc(g)}" alt="${esc(p.title)} 화면 ${n + 1}" width="${device.scr[0]}" height="${device.scr[1]}"${n === 0 ? ' class="is-on"' : ' loading="lazy" decoding="async" aria-hidden="true"'}>`).join('')}
      </li></ul>
      <img class="device-over" src="${device.over[0]}" alt="" width="${device.over[1]}" height="${device.over[2]}">
    </div>
    ${many ? `
    <div class="pd-pager">
      <button type="button" class="pg-btn pg-prev" data-step="-1" aria-label="이전 화면" data-tip="이전 화면">←</button>
      <p class="pd-shots-count" aria-live="polite"><span class="ps-now">01</span> / ${pad2(shots.length)}</p>
      <button type="button" class="pg-btn pg-next" data-step="1" aria-label="다음 화면" data-tip="다음 화면">→</button>
    </div>` : ''}`;

  // ----- 본문: 비어 있는 칸은 빠진다 -----
  const sec = (id, title, body) => body ? `
    <section class="pd-sec" id="${id}" aria-labelledby="${id}-h">
      <h2 class="pd-h" id="${id}-h">${title}</h2>
      <div class="pd-content">${body}</div>
    </section>` : '';
  const ul = (items) => items?.length ? `<ul class="pd-list">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';

  const overview = (p.overview || []).map((t) => `<p>${esc(t)}</p>`).join('');
  const features = p.features?.length ? `<ol class="pd-cards">${p.features.map((f, n) => `
      <li class="pd-card"><span class="pd-no">${String(n + 1).padStart(2, '0')}</span><h3>${esc(f.title)}</h3><p>${esc(f.desc)}</p></li>`).join('')}</ol>` : '';
  const stack = p.stack?.length ? `<ul class="pd-stack">${p.stack.map((s) => `
      <li>${s.icon ? `<img src="assets/icons/${esc(s.icon)}.svg" alt="" width="22" height="22">` : ''}<span>${esc(s.name)}</span></li>`).join('')}</ul>` : '';
  // 시스템 플로우: 단계마다 화면을 목업에 넣고, 단계 사이에 넘어가는 이유를 화살표로 적는다
  const DEV = {
    ipad: ['assets/mockup/ipad-frame.png', 1600, 1136],
    phone: ['assets/mockup/phone-frame.png', 900, 1860],
    laptop: ['assets/mockup/laptop-frame.png', 1600, 1116],
  };
  const flowDevice = (s) => {
    const pages = s.pages || [{ src: s.src, alt: s.alt }];
    const many = pages.length > 1;
    const dev = `
          <div class="fl-dev ${s.device}">
            <img class="device-frame" src="${DEV[s.device][0]}" alt="" width="${DEV[s.device][1]}" height="${DEV[s.device][2]}" loading="lazy" decoding="async">
            <div class="fl-scr">${pages.map((g, n) => `
              <img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy" decoding="async"${n === 0 ? ' class="is-on"' : ' aria-hidden="true"'}>`).join('')}
            </div>${s.device === 'phone' ? `
            <img class="device-over" src="assets/mockup/phone-island.png" alt="" width="258" height="75">` : ''}${s.device === 'laptop' ? `
            <img class="device-over" src="assets/mockup/laptop-notch.png" alt="" width="163" height="29">` : ''}
          </div>`;
    if (!many) return dev;
    // 화면이 여러 장: 목업 아래 ← 01 / 0N → 로 넘기고, 이름(label)이 있으면 썸네일도 둔다
    return `
          <div class="fl-multi">${dev}
            <div class="pd-pager fl-pager">
              <button type="button" class="pg-btn pg-prev" data-step="-1" aria-label="이전 화면" data-tip="이전 화면" disabled>←</button>
              <p class="pd-shots-count" aria-live="polite"><span class="ps-now">01</span> / ${pad2(pages.length)}</p>
              <button type="button" class="pg-btn pg-next" data-step="1" aria-label="다음 화면" data-tip="다음 화면">→</button>
            </div>${pages.some((g) => g.label) ? `
            <div class="fl-pages" role="group" aria-label="화면 순서">${pages.map((g, n) => `
              <button type="button" class="fl-page" data-page="${n}" aria-pressed="${n === 0}">
                <img src="${esc(g.src)}" alt="" loading="lazy" decoding="async"><span><i>${pad2(n + 1)}</i> ${esc(g.label)}</span>
              </button>`).join('')}
            </div>` : ''}
          </div>`;
  };
  const flow = p.flow?.length ? `
      <ol class="pd-flow">${p.flow.map((f, n) => `
        <li class="fl-step">
          <div class="fl-text">
            <p class="fl-meta"><span class="fl-no">${pad2(n + 1)}</span>${esc(f.who)}</p>
            <h3>${esc(f.title)}</h3>
            <p>${esc(f.desc)}</p>
          </div>
          <div class="fl-vis" data-layout="${esc(f.layout || 'solo')}">${f.screens.map(flowDevice).join('')}
          </div>${f.next ? `
          <p class="fl-next"><span aria-hidden="true">↓</span>${esc(f.next)}</p>` : ''}
        </li>`).join('')}
      </ol>` : '';
  // 아키텍처: 단(tier)마다 구성 요소를 세로로 쌓고, 연결선은 그린 뒤 자리를 재서 SVG 로 잇는다
  const A = p.arch;
  const archNodes = new Map((A?.tiers || []).flatMap((t) => t.nodes.map((n) => [n.id, n])));
  const arch = A?.tiers?.length ? `
      <div class="pd-arch" style="--cols:${A.tiers.length}">
        <svg class="arch-lines" aria-hidden="true">
          <defs><marker id="archHead" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1 7 4 1 7"/></marker></defs>
        </svg>
        <div class="arch-grid">${A.tiers.map((t) => `
          <div class="arch-tier">
            <p class="arch-tier-label">${esc(t.label)}</p>
            <ul class="arch-nodes"${t.zone ? ` data-zone="${esc(t.zone)}"` : ''}>${t.nodes.map((n) => `
              <li class="arch-node" data-node="${esc(n.id)}">
                ${n.icon ? `<img src="assets/icons/${esc(n.icon)}.svg" alt="" width="24" height="24">` : `<span class="arch-ic" aria-hidden="true">${esc(n.name.slice(0, 1))}</span>`}
                <span class="arch-txt"><b>${esc(n.name)}</b>${n.sub ? `<span>${esc(n.sub)}</span>` : ''}${n.parts?.length ? `
                  <ul class="arch-parts">${n.parts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</span>
              </li>`).join('')}
            </ul>
          </div>`).join('')}
        </div>
        <div class="arch-labels" aria-hidden="true"></div>
        <ul class="arch-sr">${(A.edges || []).map(([f, t, l]) =>
          `<li>${esc(archNodes.get(f)?.name)}에서 ${esc(archNodes.get(t)?.name)}로${l ? `: ${esc(l)}` : ''}</li>`).join('')}</ul>
      </div>` : '';
  // 트러블슈팅 카드 안 막대그래프: 줄마다 조각(seg)을 쌓고, 가장 긴 줄(max)에 맞춰 폭을 정한다
  const chart = (g) => {
    const max = g.max || Math.max(...g.rows.map((r) => r.segs.reduce((a, s) => a + s.v, 0)));
    return `
          <figure class="pd-chart">
            <figcaption>${esc(g.title)}${g.sub ? ` <span>${esc(g.sub)}</span>` : ''}</figcaption>
            <ul>${g.rows.map((r) => `
              <li>
                <span class="pc-label"><b>${esc(r.label)}</b>${r.sub ? `<span>${esc(r.sub)}</span>` : ''}</span>
                <span class="pc-bar">${r.segs.map((s) => `<span class="pc-seg" data-tone="${esc(s.tone || 'soft')}" style="width:${(s.v / max * 100).toFixed(2)}%">${s.label ? `<span>${esc(s.label)}</span>` : ''}</span>`).join('')}</span>
                <span class="pc-total${r.hl ? ' is-hl' : ''}">${esc(r.total)}</span>
              </li>`).join('')}
            </ul>
          </figure>`;
  };
  const challenges = p.challenges?.length ? `<div class="pd-issues">${p.challenges.map((c) => `
      <article class="pd-issue">
        <h3>${esc(c.title)}</h3>
        <dl>
          <div><dt>문제</dt><dd>${esc(c.problem)}</dd></div>
          <div><dt>해결</dt><dd>${esc(c.solution)}</dd></div>
        </dl>${c.charts?.length ? `
        <div class="pd-charts">${c.charts.map(chart).join('')}</div>` : ''}${c.note ? `
        <p class="pd-note">${esc(c.note)}</p>` : ''}
      </article>`).join('')}</div>` : '';
  // 결과 사진(필드 테스트 등): 글 목록 아래에 캡션과 함께 놓는다
  const resultShots = p.resultShots?.length ? `<div class="pd-shots">${p.resultShots.map((s) => `
      <figure class="pd-shot">
        <img src="${esc(s.src)}" alt="${esc(s.caption)}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async">
        <figcaption>${esc(s.caption)}</figcaption>
      </figure>`).join('')}</div>` : '';
  $('pdBody').innerHTML = [
    sec('overview', '개요', overview),
    sec('features', '주요 기능', features),
    sec('flow', '시스템 플로우', flow),
    sec('stack', '기술', stack),
    sec('arch', '아키텍처', arch),
    sec('my', '맡은 일', ul(p.my)),
    sec('challenges', '트러블슈팅', challenges),
    sec('results', '결과', ul(p.results) + resultShots),
  ].join('');

  // ----- 시스템 플로우: 화면이 여러 장인 목업은 화살표나 썸네일로 넘긴다 -----
  document.querySelectorAll('.fl-multi').forEach((box) => {
    const imgs = box.querySelectorAll('.fl-scr img');
    const thumbs = box.querySelectorAll('.fl-page');
    const prev = box.querySelector('.pg-prev');
    const next = box.querySelector('.pg-next');
    const now = box.querySelector('.ps-now');
    let cur = 0;
    const go = (k) => {
      cur = Math.max(0, Math.min(imgs.length - 1, k));
      imgs.forEach((im, n) => { im.classList.toggle('is-on', n === cur); im.toggleAttribute('aria-hidden', n !== cur); });
      thumbs.forEach((t, n) => t.setAttribute('aria-pressed', String(n === cur)));
      now.textContent = pad2(cur + 1);
      prev.disabled = cur === 0;
      next.disabled = cur === imgs.length - 1;
    };
    box.addEventListener('click', (e) => {
      const step = e.target.closest('.pg-btn');
      const thumb = e.target.closest('.fl-page');
      if (step) go(cur + Number(step.dataset.step));
      else if (thumb) go(Number(thumb.dataset.page));
    });
  });

  // ----- 아키텍처 연결선: 칸의 실제 자리를 재서 곡선으로 잇는다 (크기가 바뀌면 다시) -----
  const archRoot = document.querySelector('.pd-arch');
  if (archRoot) {
    const svg = archRoot.querySelector('.arch-lines');
    const labels = archRoot.querySelector('.arch-labels');
    const NS = 'http://www.w3.org/2000/svg';
    const edges = A.edges || [];
    const drawArch = () => {
      const R = archRoot.getBoundingClientRect();
      const box = (id) => {
        const r = archRoot.querySelector(`[data-node="${CSS.escape(id)}"]`)?.getBoundingClientRect();
        return r && { l: r.left - R.left, r: r.right - R.left, t: r.top - R.top, b: r.bottom - R.top, cx: r.left - R.left + r.width / 2, cy: r.top - R.top + r.height / 2 };
      };
      svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
      svg.querySelectorAll('g').forEach((g) => g.remove());
      labels.textContent = '';
      edges.forEach(([f, t, l]) => {
        const a = box(f); const b = box(t);
        if (!a || !b) return;
        // 오른쪽에 있으면 옆으로, 아래에 있으면 아래로 잇는다
        let d;
        if (b.l >= a.r - 1 || a.l >= b.r - 1) {
          const [x0, x1] = b.l >= a.r - 1 ? [a.r, b.l] : [a.l, b.r];
          const m = (x0 + x1) / 2;
          d = `M${x0} ${a.cy} C${m} ${a.cy} ${m} ${b.cy} ${x1} ${b.cy}`;
        } else {
          const [y0, y1] = b.t >= a.b - 1 ? [a.b, b.t] : [a.t, b.b];
          const m = (y0 + y1) / 2;
          d = `M${a.cx} ${y0} C${a.cx} ${m} ${b.cx} ${m} ${b.cx} ${y1}`;
        }
        const g = document.createElementNS(NS, 'g');
        g.dataset.from = f; g.dataset.to = t;
        const line = document.createElementNS(NS, 'path');
        line.setAttribute('d', d); line.setAttribute('class', 'arch-edge'); line.setAttribute('marker-end', 'url(#archHead)');
        g.append(line); svg.append(g);
        const len = line.getTotalLength();
        if (l) {
          const mid = line.getPointAtLength(len / 2);
          const s = document.createElement('span');
          s.className = 'arch-label'; s.textContent = l;
          s.style.left = `${mid.x}px`; s.style.top = `${mid.y}px`;
          s.dataset.from = f; s.dataset.to = t;
          labels.append(s);
        }
      });
    };
    new ResizeObserver(drawArch).observe(archRoot);
    document.fonts?.ready.then(drawArch);

    // 구성 요소에 마우스를 올리면 이어진 선만 진하게
    archRoot.querySelectorAll('.arch-node').forEach((el) => {
      const id = el.dataset.node;
      el.addEventListener('pointerenter', () => {
        archRoot.classList.add('is-focus');
        archRoot.querySelectorAll('[data-from]').forEach((x) => x.classList.toggle('is-on', x.dataset.from === id || x.dataset.to === id));
        archRoot.querySelectorAll('.arch-node').forEach((x) => x.classList.toggle('is-on', x === el
          || edges.some(([f, t]) => (f === id && t === x.dataset.node) || (t === id && f === x.dataset.node))));
      });
      el.addEventListener('pointerleave', () => archRoot.classList.remove('is-focus'));
    });
  }

  // ----- 첫 화면 목업 넘기기: 처음과 끝에서는 멈춘다 -----
  const box = $('pdDevice');
  if (many) {
    const imgs = [...box.querySelectorAll('.ps-screen img')];
    const prev = box.querySelector('.pg-prev');
    const nextBtn = box.querySelector('.pg-next');
    const now = box.querySelector('.ps-now');
    let at = 0;
    const go = (to) => {
      at = Math.max(0, Math.min(imgs.length - 1, to));
      imgs.forEach((img, k) => {
        img.classList.toggle('is-on', k === at);
        img.classList.toggle('is-before', k < at);
        img.setAttribute('aria-hidden', k === at ? 'false' : 'true');
      });
      prev.disabled = at === 0;
      nextBtn.disabled = at === imgs.length - 1;
      now.textContent = pad2(at + 1);
    };
    go(0);
    [prev, nextBtn].forEach((b) => b.addEventListener('click', () => go(at + +b.dataset.step)));
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); }
    });
  }

  // ----- 이전 / 다음 프로젝트 (목록 끝에서는 처음·끝으로 돈다) -----
  if (list.length > 1) {
    const prevP = list[(i - 1 + list.length) % list.length];
    const next = list[(i + 1) % list.length];
    const nm = (x) => esc(x.name ? `${x.title} ${x.name}` : x.title);
    const link = (x, dir) => `
      <a class="pd-nav-link pd-nav-${dir}" href="project.html?p=${encodeURIComponent(x.slug)}" rel="${dir}">
        <span class="pd-next-label">${dir === 'prev' ? '이전 프로젝트' : '다음 프로젝트'}</span>
        <span class="pd-next-title">${dir === 'prev' ? '<span aria-hidden="true">←</span> ' : ''}${nm(x)}${dir === 'next' ? ' <span aria-hidden="true">→</span>' : ''}</span>
      </a>`;
    $('pdNext').innerHTML = `<div class="pd-nav">${link(prevP, 'prev')}${link(next, 'next')}</div>`;
  }
})();
