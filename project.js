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
  $('pdDevice').innerHTML = `
    <div class="device ${device.cls}">
      <img class="device-frame" src="${device.frame[0]}" alt="" width="${device.frame[1]}" height="${device.frame[2]}">
      <ul class="ps-screens"><li class="ps-screen is-current"><img src="${esc(p.cover)}" alt="${esc(p.title)} 화면" width="${device.scr[0]}" height="${device.scr[1]}"></li></ul>
      <img class="device-over" src="${device.over[0]}" alt="" width="${device.over[1]}" height="${device.over[2]}">
    </div>`;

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
  const gallery = p.gallery?.length ? `<ul class="pd-gallery" data-kind="${p.kind}">${p.gallery.map((g, n) => `
      <li><img src="${esc(g)}" alt="${esc(p.title)} 화면 ${n + 1}" width="${device.scr[0]}" height="${device.scr[1]}" loading="lazy" decoding="async"></li>`).join('')}</ul>` : '';

  $('pdBody').innerHTML = [
    sec('overview', '개요', overview),
    sec('features', '주요 기능', features),
    sec('stack', '기술', stack),
    sec('my', '맡은 일', ul(p.my)),
    sec('challenges', '문제와 해결', challenges),
    sec('results', '결과', ul(p.results)),
    sec('screens', '화면', gallery),
  ].join('');

  // ----- 다음 프로젝트 -----
  const next = list[(i + 1) % list.length];
  if (next !== p) {
    $('pdNext').innerHTML = `
      <a class="pd-next-link" href="project.html?p=${encodeURIComponent(next.slug)}">
        <span class="pd-next-label">다음 프로젝트</span>
        <span class="pd-next-title">${esc(next.name ? `${next.title} ${next.name}` : next.title)} <span aria-hidden="true">→</span></span>
      </a>`;
  }
})();
