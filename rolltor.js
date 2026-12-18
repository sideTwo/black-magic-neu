(() => {
  const root = document.documentElement;
  if (!root.classList.contains('rolltor-pending')) return;
  const layer = document.querySelector('.rolltor-opening');
  const film = layer.querySelector('video');
  const hero = document.querySelector('.garage-image');
  const pins = document.querySelector('.garage-hotspots');
  const skip = layer.querySelector('button');
  let done = false;
  const controller = new AbortController();
  const listen = (target, event, fn) => target.addEventListener(event, fn, { signal: controller.signal });
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(deadline);
    clearTimeout(window.bmdIntroEscape);
    try { sessionStorage.setItem('bmd-rolltor-v1', 'seen'); } catch (_) {}
    film.pause();
    pins.inert = false;
    const hadFocus = layer.contains(document.activeElement);
    root.classList.remove('rolltor-pending');
    layer.classList.add('is-finished');
    controller.abort();
    if (hadFocus) pins.querySelector('button').focus({ preventScroll: true });
    setTimeout(() => { layer.remove(); film.removeAttribute('src'); film.load(); }, 180);
  };
  const deadline = setTimeout(finish, 8500);
  pins.inert = true;
  layer.hidden = false;
  listen(skip, 'click', finish);
  listen(film, 'ended', finish);
  listen(film, 'error', finish);
  listen(document, 'keydown', event => { if (event.key === 'Escape') finish(); });
  listen(document, 'visibilitychange', () => { if (document.hidden) finish(); });
  listen(window, 'pagehide', finish);
  listen(window, 'scroll', () => { if (window.scrollY > 160) finish(); });
  listen(document, 'click', event => { if (event.target.closest('a, [data-contact], [data-garage-service]')) finish(); });
  Promise.resolve(hero.decode?.()).catch(() => {}).then(() => {
    if (done) return;
    film.muted = true;
    film.src = 'assets/garage/rolltor-intro-v1-1080p.mp4';
    film.play().catch(finish);
  });
})();
