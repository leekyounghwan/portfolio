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

  document.title = `${fullTitle} — devleeekh Portfolio`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', p.summary);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', p.summary);

  // ----- 첫 화면: 글 + 목업 -----
  $('pdPanel').dataset.kind = p.kind;
  $('pdBack').href = `index.html#${isApp ? 'apps' : 'webs'}`;
  $('pdKicker').textContent = `${label} · ${p.period}`;
  $('pdTitle').innerHTML = p.name ? `${esc(p.title)} <span>${esc(p.name)}</span>` : esc(p.title);
  $('pdSummary').textContent = p.summary;
  $('pdMeta').innerHTML = [['기간', p.period], ['역할', p.role], ['팀', p.team]]
    .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('pdLinks').innerHTML = (p.links || []).map((l, n) =>
    `<a class="${n === 0 ? 'ps-link' : 'pd-link2'}" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join('');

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
  const challenges = p.challenges?.length ? `<div class="pd-issues">${p.challenges.map((c) => `
      <article class="pd-issue">
        <h3>${esc(c.title)}</h3>
        <dl>
          <div><dt>문제</dt><dd>${esc(c.problem)}</dd></div>
          <div><dt>해결</dt><dd>${esc(c.solution)}</dd></div>
        </dl>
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
    sec('stack', '기술', stack),
    sec('my', '맡은 일', ul(p.my)),
    sec('challenges', '문제와 해결', challenges),
    sec('results', '결과', ul(p.results) + resultShots),
  ].join('');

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
