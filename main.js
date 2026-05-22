document.addEventListener('DOMContentLoaded', () => {

  /* 커스텀 커서 — dot은 즉시 이동, ring은 lerp 0.14로 부드럽게 뒤따라옴 */
  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  (function animRing() {
    rx += (mx - rx) * .14;
    ry += (my - ry) * .14;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  /* 링크/버튼 hover 시 커서를 블로브 형태로 전환 */
  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  /* 네비게이션 — 스크롤 시 하단 보더 표시 */
  const nav = document.querySelector('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });

  /* 스크롤 reveal — .reveal 요소가 뷰포트에 6% 진입 시 .visible 추가 */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.06 });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  /* Works 스택 sticky top 계산 — 폰트 로드 후 각 행의 top을 누적 계산 */
  document.fonts.ready.then(() => {
    const rows = document.querySelectorAll('.stack-blocks > .stack-row');
    const navH = document.querySelector('nav').offsetHeight;
    let accTop = navH;
    rows.forEach(row => {
      row.style.top = accTop + 'px';
      accTop += row.offsetHeight;
    });
  });

  /* "View ↗" 커서 필 — Works 행 hover 시 마우스를 따라다니는 뱃지 */
  const viewCursor = document.getElementById('viewCursor');
  let onRow = false;

  document.querySelectorAll('.stack-blocks > .stack-row:not(.stack-row--upcoming)').forEach(row => {
    row.addEventListener('mouseenter', () => { viewCursor.classList.add('visible'); onRow = true; });
    row.addEventListener('mouseleave', () => { viewCursor.classList.remove('visible'); onRow = false; });
  });

  document.addEventListener('mousemove', e => {
    if (onRow && viewCursor) {
      viewCursor.style.left = e.clientX + 'px';
      viewCursor.style.top  = e.clientY + 'px';
    }
  });

  /* 푸터 연도 자동 갱신 */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* 언어 전환 — Eng / Kor 토글, 선택값은 localStorage에 저장 */
  const langBtns = document.querySelectorAll('.lang-btn');
  const htmlEl   = document.documentElement;

  const cvLink = document.getElementById('cvDownload');

  function setLang(lang) {
    htmlEl.classList.toggle('kor', lang === 'kor');
    localStorage.setItem('lang', lang);
    langBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
    if (cvLink) cvLink.href = lang === 'kor' ? cvLink.dataset.cvKor : cvLink.dataset.cvEng;
  }

  setLang(localStorage.getItem('lang') || 'eng');
  langBtns.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.lang)));

});
