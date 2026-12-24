/* 배우 사진을 누르면 그 자리에서 프로필 창을 띄웁니다. 내용은 /actors/ 페이지의 글을 그대로 씁니다. */
(() => {
  const M = document.createElement('div'); M.className = 'modal'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true'); document.body.appendChild(M);
  const here = location.pathname.startsWith('/actors'); let src = here ? Promise.resolve(document) : null, last = null, pushed = false;
  const hide = () => { M.classList.remove('on'); M.replaceChildren(); document.body.style.overflow = ''; if (last) last.focus(); };
  const close = () => { if (pushed) history.back(); else { if (here && location.hash) history.replaceState(null, '', location.pathname); hide(); } };
  async function open(id, push) {
    src = src || fetch('/actors/').then(r => r.text()).then(t => new DOMParser().parseFromString(t, 'text/html'));
    const a = (await src).querySelector('.profiles #' + CSS.escape(id)); if (!a) return false;
    const s = document.importNode(a, true); s.removeAttribute('id'); s.querySelectorAll('img').forEach(i => i.loading = 'eager');
    const x = document.createElement('button'); x.className = 'x'; x.setAttribute('aria-label', '닫기'); x.textContent = '×'; x.onclick = close; s.prepend(x);
    M.setAttribute('aria-label', s.querySelector('h3').textContent + ' 프로필'); M.replaceChildren(s); M.classList.add('on'); document.body.style.overflow = 'hidden'; x.focus({preventScroll: true});
    if (push) { history.pushState({p: 1}, ''); pushed = true; } return true;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="/actors/#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); last = a; open(a.hash.slice(1), true).catch(() => { src = null; location.href = a.href; });
  });
  M.addEventListener('click', e => {
    if (e.target === M) return close();
    const v = e.target.closest('.vid'); if (!v || v.classList.contains('play') || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); M.querySelectorAll('.vid.play').forEach(o => { o.replaceChildren(...o._k); o.classList.remove('play'); });
    v._k = [...v.childNodes]; const own = v.dataset.v[0] === '/', f = document.createElement(own ? 'video' : 'iframe');
    if (own) { f.controls = f.autoplay = f.playsInline = f.loop = true; f.src = v.dataset.v; f.onclick = x => { x.preventDefault(); x.stopPropagation(); f.paused ? f.play() : f.pause(); }; }
    else { f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = v.textContent; f.src = 'https://www.youtube-nocookie.com/embed/' + v.dataset.v + '?autoplay=1&playsinline=1&rel=0'; }
    v.replaceChildren(f); v.classList.add('play');
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && M.classList.contains('on')) close(); });
  addEventListener('popstate', () => { pushed = false; hide(); });
  if (here && location.hash) open(decodeURIComponent(location.hash.slice(1)), false);
})();
