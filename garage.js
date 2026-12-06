(() => {
  'use strict';
  const garage = document.querySelector('.garage');
  if (!garage) return;
  const media = window.BMD_GARAGE || {};
  const scene = document.querySelector('.garage-photo');
  const car = document.querySelector('.garage-image');
  const pins = [...document.querySelectorAll('.garage-pin')];
  const launchers = [...document.querySelectorAll('[data-garage-service]')];
  const dialog = document.querySelector('#service-cinema');
  const filmScreen = document.querySelector('.film-screen');
  const filmHome = filmScreen.parentElement;
  const readingPanel = document.createElement('div');
  readingPanel.className = 'film-reading-panel';
  readingPanel.append(dialog.querySelector('.cinema-info'), dialog.querySelector('.film-caption'));
  dialog.querySelector('.cinema-body').prepend(readingPanel);
  const cinemaHome = document.createComment('Garage cinema');
  dialog.before(cinemaHome);
  let inlineCinema = false;
  // Keep original resolution on large screens; phones and data saving use compact exports.
  const filmSource = source => (window.matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData)
    ? window.BMD_MOBILE?.[source] || source
    : source;
  const video = document.querySelector('#service-film');
  const loadingCover = document.createElement('img');
  loadingCover.className = 'film-loading-cover'; loadingCover.alt = '';
  loadingCover.setAttribute('aria-hidden', 'true');
  loadingCover.src = car.currentSrc || car.src;
  filmScreen.append(loadingCover);
  let startGate;
  const loadingStatus = document.createElement('div');
  loadingStatus.className = 'film-start-status';
  loadingStatus.setAttribute('role', 'status');
  loadingStatus.textContent = 'Animation wird geladen …';
  loadingStatus.hidden = true;
  filmScreen.append(loadingStatus);
  let loadingTimer;
  function finishLoading() {
    clearTimeout(loadingTimer); loadingStatus.hidden = true;
    filmScreen.removeAttribute('aria-busy');
  }
  function beginLoading() {
    finishLoading(); filmScreen.setAttribute('aria-busy', 'true');
    loadingTimer = setTimeout(() => { if (dialog.open) loadingStatus.hidden = false; }, 350);
  }
  const pending = document.querySelector('#film-pending');
  const error = document.querySelector('#film-error');
  const retry = document.querySelector('#film-retry');
  const steps = document.querySelector('#film-steps');
  const contact = document.querySelector('#film-contact');
  const learn = document.querySelector('#film-learn');
  const playerActions = dialog.querySelector('.cinema-bottom');
  playerActions.classList.add('film-player-actions');
  playerActions.prepend(learn);
  playerActions.append(document.querySelector('#cinema-close'));
  learn.firstChild.textContent = 'Mehr erfahren ';
  learn.setAttribute('aria-label', 'Warum diese Aufbereitung funktioniert');
  const conciseCopy = {
    polish: 'Die Maschine arbeitet in überlappenden Bahnen. Feine Schleifkörper glätten leichte Defekte im Klarlack. Tiefe Kratzer lassen sich nicht beliebig entfernen.',
    wheels: 'Reiniger kann sich bei eisenhaltigem Schmutz violett färben. Die Bürste unterstützt das Lösen, Wasser spült die Rückstände ab. Einwirkzeit verkürzt.',
    leather: 'Eine weiche Bürste arbeitet den Reinigungsschaum in kreisenden Bewegungen in die Sitzfläche ein.',
    cargo: 'Lose Partikel werden abgesaugt. Danach richtet die Bürste den Teppichflor aus. Unterschiedliche Richtungen erzeugen das helle und dunkle Muster.',
    wash: 'Tenside helfen, Straßenfilm anzulösen. Schaum hält den Reiniger auf der Fläche; Wasser spült ihn samt Schmutz ab. Danach folgt die Handwäsche. Einwirkzeit verkürzt.',
    ceramic: 'Auf versiegeltem Lack bilden sich Wasserperlen. Tropfen verbinden sich und rollen über die geneigte Oberfläche ab.'
  };
  const comparison = document.querySelector('#film-compare');
  const compareEntry = document.querySelector('#film-compare-cta');
  const paintRange = document.querySelector('#paint-range');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compactCinema = () => matchMedia('(max-width: 760px), (max-width: 1000px) and (max-height: 500px)').matches;
  const fixedLabels = document.createElement('div');
  fixedLabels.className = 'film-fixed-labels';
  fixedLabels.setAttribute('aria-hidden', 'true');
  fixedLabels.innerHTML = '<span>OHNE VERSIEGELUNG</span><span>MIT VERSIEGELUNG</span>';
  document.querySelector('.film-screen').append(fixedLabels);
  let selected = 'polish', currentStep = 0, opener, revision = 0, layoutQueued = false, camera;
  let approach, knowledgeTarget, warmedApproach;
  function waitForView(active) {
    // A category below the garage first scrolls the picture into view.
    // Do not spend the opening seconds while that scroll is still moving.
    return new Promise(done => {
      let lastPosition = scrollY, stableSince = performance.now();
      const check = now => {
        if (!active()) { done(); return; }
        if (scrollY !== lastPosition) { lastPosition = scrollY; stableSince = now; }
        if (now - stableSince >= 100) done();
        else requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
  }
  function createApproachFilm() {
    const film = document.createElement('video');
    film.muted = true; film.defaultMuted = true; film.playsInline = true;
    film.controls = false; film.disablePictureInPicture = true;
    film.setAttribute('muted', ''); film.setAttribute('playsinline', '');
    film.setAttribute('disablepictureinpicture', ''); film.setAttribute('disableremoteplayback', '');
    film.tabIndex = -1; film.poster = car.currentSrc || car.src;
    return film;
  }
  function discardWarmApproach() {
    if (!warmedApproach) return;
    const film = warmedApproach.film; warmedApproach = null;
    film.pause(); film.removeAttribute('src'); film.load();
  }
  function warmApproach(key, preload = 'auto') {
    const service = media[key];
    const source = filmSource(service?.approach || service?.steps[0]?.video);
    if (!source || reduced.matches || dialog.open || document.hidden || navigator.connection?.saveData) return;
    if (!service.approach) {
      discardWarmApproach();
      video.preload = preload;
      video.autoplay = false;
      if (video.getAttribute('src') !== source) { video.src = source; video.load(); }
      return;
    }
    if (warmedApproach?.source === source) {
      if (preload === 'auto') warmedApproach.film.preload = 'auto';
      return;
    }
    discardWarmApproach();
    const film = createApproachFilm();
    film.preload = preload; film.src = source;
    warmedApproach = { source, film }; film.load();
  }
  function stopApproach() {
    if (approach) {
      approach.animations.forEach(animation => animation.cancel());
      approach.timers?.forEach(clearTimeout);
      approach.startGate?.cancel();
      if (approach.film) {
        approach.film.pause(); approach.film.removeAttribute('src'); approach.film.load();
      }
      approach.layer.remove(); approach = null;
    }
    dialog.classList.remove('camera-arriving', 'camera-filming', 'camera-inline');
    dialog.querySelector('.cinema-body').inert = false;
    dialog.querySelector('.cinema-bottom').inert = false;
  }
  function canUseFilmedApproach(service, origin) {
    return Boolean(service.approach && !reduced.matches &&
      (inlineCinema || compactCinema() || (origin.bottom > 80 && origin.top < innerHeight - 80)));
  }
  function filmedApproach(service, origin) {
    const inline = inlineCinema;
    const source = filmSource(service.approach);
    const layer = document.createElement('div'); layer.className = 'camera-flight camera-film';
    layer.style.setProperty('--film-ambient', `url("${car.currentSrc || car.src}")`);
    layer.setAttribute('aria-hidden', 'true');
    const film = warmedApproach?.source === source ? warmedApproach.film : createApproachFilm();
    if (warmedApproach?.film === film) warmedApproach = null;
    else discardWarmApproach();
    film.preload = 'auto';
    // A poster on a video can disappear before its decoder presents a frame.
    // Keep an independent, already cached garage image underneath instead.
    layer.style.backgroundImage = `url("${car.currentSrc || car.src}")`;
    film.style.opacity = '0';
    // One full-width image frame: identical cover fit and position for the
    // hero and the moving video. No static scenery remains beside the film.
    if (!inline) {
      for (const dimension of ['left', 'top', 'width', 'height']) layer.style[dimension] = `${origin[dimension]}px`;
      layer.style.right = 'auto'; layer.style.bottom = 'auto';
    } else layer.classList.add('camera-film-inline');
    layer.append(film);
    (inline ? document.querySelector('.film-screen') : dialog).append(layer);
    dialog.classList.add(inline ? 'camera-inline' : 'camera-filming');
    dialog.querySelector('.cinema-body').inert = !inline;
    dialog.querySelector('.cinema-bottom').inert = !inline;
    const current = {layer, film, animations:[], timers:[], revision}; approach = current;
    const active = () => approach === current && revision === current.revision && dialog.open;
    const fallback = () => { if (active()) { stopApproach(); playFilm(); } };
    const reveal = () => {
      if (!active()) return Promise.resolve();
      dialog.classList.remove('camera-filming', 'camera-inline');
      dialog.querySelector('.cinema-body').inert = false;
      dialog.querySelector('.cinema-bottom').inert = false;
      const fade = layer.animate([{opacity:1},{opacity:0}], {duration:220,fill:'both'});
      current.animations.push(fade);
      return fade.finished.then(() => { if (active()) stopApproach(); }).catch(() => {});
    };
    current.reveal = reveal;
    film.addEventListener('playing', () => {
      if (!active()) return;
      current.timers.forEach(clearTimeout); current.timers = [];
      // Prepare the treatment while the camera travels, after the approach's
      // first frame is playing so two cold movies do not compete at the click.
      if (video.getAttribute('src')) video.preload = 'auto';
    }, {once:true});
    film.addEventListener('ended', () => {
      if (!active()) return;
      current.timers.forEach(clearTimeout); current.timers = [];
      if (!video.getAttribute('src')) { reveal(); return; }
      // The treatment gate fades out this last camera frame while the
      // treatment is still paused at zero, then starts its media clock.
      playFilm()?.catch(() => { if (active()) stopApproach(); });
    }, {once:true});
    film.addEventListener('error', fallback, {once:true});
    if (film.getAttribute('src') !== source) film.src = source;
    current.startGate = window.BMD_VIDEO_START(film, {
      active,
      reveal: () => waitForView(active).then(() => {
        if (active()) { film.style.opacity = '1'; finishLoading(); }
      })
    });
    current.startGate.play().catch(reason => {
      if (reason.name !== 'AbortError') fallback();
    });
  }
  // Carry the current garage photograph toward the selected part before
  // blending to the film. Coordinates are in the original, uncropped photo.
  function approachService(key, origin) {
    stopApproach();
    // A continuous film already includes its camera journey and matched edits.
    // Play it in one element instead of adding a second photo/video transition.
    if (media[key]?.continuous) return;
    if (media[key]?.steps[0]?.pending && !media[key]?.approach) return;
    if (canUseFilmedApproach(media[key], origin)) { filmedApproach(media[key], origin); return; }
    if (reduced.matches || origin.bottom < 80 || origin.top > innerHeight - 80) return;
    const target = document.querySelector('.film-screen').getBoundingClientRect();
    const positions = {
      wheels: [.51, .72, 4.4], polish: [.64, .485, 2.8],
      leather: [.46, .39, 4.4], cargo: [.12, .45, 3.6],
      wash: [.615, .48, 2.4], ceramic: [.79, .51, 4.8]
    };
    const [x, y, magnification] = positions[key];
    const sw = Number(car.getAttribute('width')), sh = Number(car.getAttribute('height'));
    const cover = Math.max(origin.width / sw, origin.height / sh);
    const width = sw * cover, height = sh * cover;
    const left = origin.left + (origin.width - width) * .5;
    const top = origin.top + (origin.height - height) * .4;
    const finalWidth = target.width * magnification, scale = finalWidth / width;
    const dx = target.left + target.width / 2 - x * finalWidth - left;
    const dy = target.top + target.height / 2 - y * height * scale - top;
    const layer = document.createElement('div'); layer.className = 'camera-flight';
    layer.setAttribute('aria-hidden', 'true');
    const image = document.createElement('img'); image.src = car.currentSrc || car.src; image.alt = '';
    Object.assign(image.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    layer.append(image); dialog.append(layer); dialog.classList.add('camera-arriving');
    const clip = rect => `inset(${Math.max(0, rect.top)}px ${Math.max(0, innerWidth - rect.right)}px ${Math.max(0, innerHeight - rect.bottom)}px ${Math.max(0, rect.left)}px)`;
    const timing = { duration: 1350, easing: 'cubic-bezier(.4,0,.16,1)', fill: 'both' };
    const animations = [
      image.animate([{transform:'translate(0,0) scale(1)'}, {transform:`translate(${dx}px,${dy}px) scale(${scale})`}], timing),
      layer.animate([{clipPath:clip(origin)}, {clipPath:clip(target)}], timing),
      layer.animate([{opacity:1,offset:0},{opacity:1,offset:.7},{opacity:0,offset:1}], {duration:1350,fill:'both'})
    ];
    const current = { layer, animations }; approach = current;
    animations[0].finished.then(() => { if (approach === current) stopApproach(); }).catch(() => {});
  }

  // Coordinates refer to the original photograph, including cover cropping.
  function layout() {
    layoutQueued = false;
    const width = scene.clientWidth, height = scene.clientHeight;
    const sourceWidth = Number(car.getAttribute('width')), sourceHeight = Number(car.getAttribute('height'));
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const renderedWidth = sourceWidth * scale, renderedHeight = sourceHeight * scale;
    const focusX = .5;
    const focusY = .4;
    const left = (width - renderedWidth) * focusX, top = (height - renderedHeight) * focusY;
    car.style.objectPosition = `${focusX * 100}% ${focusY * 100}%`;
    pins.forEach(pin => {
      const x = left + Number(innerWidth <= 760 ? pin.dataset.mobileX || pin.dataset.x : pin.dataset.x) * renderedWidth;
      const y = top + Number(innerWidth <= 760 ? pin.dataset.mobileY || pin.dataset.y : pin.dataset.y) * renderedHeight;
      pin.style.left = `${x}px`; pin.style.top = `${y}px`;
      pin.classList.toggle('pin-flip', x + pin.offsetWidth > width - 18);
      pin.classList.toggle('out-of-view', x < 25 || x > width - 25 || y < 25 || y > height - 25);
    });
  }
  function queueLayout() { if (!layoutQueued) { layoutQueued = true; requestAnimationFrame(layout); } }
  function releaseFilm(keepSource = false) {
    startGate?.cancel(); startGate = null;
    camera?.cancel(); camera = null;
    revision++; video.pause();
    if (!keepSource) { video.removeAttribute('src'); video.preload = 'none'; video.load(); }
  }
  function playFilm() {
    if (!video.getAttribute('src')) return;
    if (document.hidden) return Promise.resolve();
    const attemptRevision = revision;
    video.muted = true;
    const playback = startGate ? startGate.play() : video.play();
    playback?.catch(reason => {
      if (attemptRevision !== revision || !dialog.open || reason.name === 'AbortError') return;
      finishLoading();
      error.querySelector('p').textContent = 'Tippe einmal, um die Animation zu starten.';
      retry.textContent = 'Animation starten';
      error.hidden = false;
    });
    return playback;
  }
  function updateFixedLabels() {
    const step = media[selected]?.steps[currentStep];
    fixedLabels.classList.toggle('is-visible', Boolean(step?.fixedComparison && video.currentTime >= (step.compareAt || 0)));
  }
  video.addEventListener('timeupdate', updateFixedLabels);
  // Schleife ab step.loopFrom: Anfahrt läuft einmal, danach nur der Hin-und-zurück-Teil (Politur, 2026-12-06).
  let loopFrom = 0;
  const loopBack = () => { if (loopFrom && dialog.open) { video.currentTime = loopFrom; video.play().catch(() => {}); } };
  video.addEventListener('ended', loopBack);
  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
    const watchLoop = (now, frame) => {
      if (loopFrom && video.duration && frame.mediaTime >= video.duration - 1.5 / 24) video.currentTime = loopFrom;
      video.requestVideoFrameCallback(watchLoop);
    };
    video.requestVideoFrameCallback(watchLoop);
  }
  function setStep(index, autoplay = true, entering = false) {
    const service = media[selected];
    if (!service?.steps[index]) return;
    stopApproach();
    currentStep = index;
    const step = service.steps[index];
    loadingCover.src = entering ? (car.currentSrc || car.src) : step.poster;
    filmScreen.classList.toggle('film-loading', Boolean(step.video));
    learn.setAttribute('href', `#${step.knowledge || service.knowledge}`);
    const source = step.video && filmSource(step.video);
    const prepared = Boolean(source && !video.error && video.getAttribute('src') === source);
    releaseFilm(prepared);
    if (step.video) beginLoading(); else finishLoading();
    fixedLabels.classList.remove('is-visible');
    const hasComparison = Boolean(step.before && step.after);
    compareEntry.hidden = selected !== 'polish' || hasComparison;
    error.hidden = true; pending.hidden = Boolean(step.video) || hasComparison;
    video.hidden = !step.video;
    document.querySelector('#film-still').hidden = Boolean(step.video) || hasComparison;
    document.querySelector('#film-still').src = step.poster;
    document.querySelector('.film-screen').style.setProperty('--film-ambient', `url("${step.poster}")`);
    comparison.hidden = !hasComparison;
    if (hasComparison) {
      document.querySelector('#paint-before').src = step.before;
      document.querySelector('#paint-after').src = step.after;
      document.querySelector('#paint-before').alt = step.beforeAlt || 'KI-Visualisierung: feine Waschspuren vor der Politur';
      document.querySelector('#paint-after').alt = step.afterAlt || 'KI-Visualisierung: glattes Lackbild nach der Politur';
      comparison.querySelector('.paint-before-label').textContent = step.beforeLabel || 'VORHER';
      comparison.querySelector('.paint-after-label').textContent = step.afterLabel || 'NACHHER';
      comparison.style.setProperty('--compare-zoom', step.zoom || 1);
      paintRange.setAttribute('aria-label', step.comparisonLabel || 'Lackbild vor und nach der Politur vergleichen');
      paintRange.value = 50; updatePaint();
    }
    document.querySelector('#film-title').textContent = step.title;
    document.querySelector('#film-description').textContent = step.before ? step.description :
      (selected === 'polish' && index === 2 ? conciseCopy.ceramic : conciseCopy[selected] || step.description);
    document.querySelector('#film-pending-text').textContent = step.pending || '';
    video.poster = step.poster;
    loopFrom = step.loopFrom || 0;
    video.loop = step.loop !== false && !loopFrom;
    video.defaultPlaybackRate = video.playbackRate = step.playbackRate || 1;
    video.style.transformOrigin = step.focus || '50% 50%';
    video.setAttribute('aria-label', `${service.title}: ${step.title}`);
    [...steps.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    if (step.video) {
      video.autoplay = false;
      video.preload = autoplay ? 'auto' : 'metadata';
      if (!prepared) { video.src = source; video.load(); }
      else if (video.currentTime > 0) video.currentTime = 0;
      const frameRevision = revision;
      const active = () => revision === frameRevision && dialog.open;
      startGate = window.BMD_VIDEO_START(video, {
        active,
        reveal: () => waitForView(active).then(() => {
          if (!active()) return;
          filmScreen.classList.remove('film-loading');
          finishLoading();
          if (approach?.film?.ended) return approach.reveal();
          // Let the existing 200ms cover fade finish before time advances.
          return new Promise(done => setTimeout(done, reduced.matches ? 0 : 200));
        })
      });
      if (autoplay) playFilm();
    }
  }
  function positionCinema(origin) {
    if (inlineCinema) {
      dialog.classList.remove('cinema-immersive');
      return;
    }
    dialog.classList.toggle('cinema-immersive', Boolean((media[selected].approach || media[selected].continuous) && !compactCinema()));
    // Anchor the cinema to the garage instead of opening a different crop
    // across the viewport. These bounds remain fixed during the sequence.
    const onScreen = origin.bottom > 80 && origin.top < innerHeight - 80;
    const frame = onScreen ? origin : {
      left: 0, top: 0, width: document.documentElement.clientWidth, height: innerHeight
    };
    const top = Math.max(0, frame.top);
    const bottom = Math.min(innerHeight, frame.top + frame.height);
    dialog.style.setProperty('--cinema-left', `${frame.left}px`);
    dialog.style.setProperty('--cinema-top', `${top}px`);
    dialog.style.setProperty('--cinema-width', `${frame.width}px`);
    dialog.style.setProperty('--cinema-height', `${bottom - top}px`);
    dialog.style.setProperty('--cinema-frame-top', `${frame.top - top}px`);
    dialog.style.setProperty('--cinema-frame-height', `${frame.height}px`);
  }
  function openService(key, source) {
    const service = media[key];
    if (!service) return;
    const requestedStep = Number(source?.dataset.garageStep || 0);
    const entryIndex = Number.isInteger(requestedStep) && service.steps[requestedStep] ? requestedStep : 0;
    // Give the film and its reading panel the complete garage frame even if
    // the launcher was clicked after scrolling the picture partly offscreen.
    if (!dialog.open && !compactCinema() && scene.getBoundingClientRect().top < 0) {
      scene.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    const origin = scene.getBoundingClientRect();
    selected = key;
    garage.dataset.filmService = key;
    // A comparison shortcut inside the panel must keep the original return
    // target: its own button becomes hidden when the comparison opens.
    if (!dialog.contains(source)) opener = source;
    if (!dialog.open) {
      inlineCinema = true;
      if (inlineCinema) {
        scene.append(dialog);
        scene.append(filmScreen);
        filmScreen.classList.add('garage-inline-screen');
        dialog.classList.add('cinema-embedded');
        dialog.setAttribute('role', 'region');
        garage.classList.add('has-inline-film');
      }
    }
    scene.scrollIntoView({ block: 'start', behavior: 'instant' });
    positionCinema(origin);
    launchers.forEach(button => button.classList.toggle('selected', button.dataset.garageService === key));
    document.querySelector('#film-eyebrow').textContent = service.eyebrow;
    document.querySelector('#film-service-title').textContent = service.title.replace('Außenwäsche', 'Außen\u200bwäsche');
    document.querySelector('#film-service-copy').textContent = service.description;
    contact.dataset.service = service.service;
    contact.querySelector('.film-contact-label').textContent = 'Anfragen';
    contact.setAttribute('aria-label', `${service.title} anfragen`);
    steps.replaceChildren();
    service.steps.forEach((step, index) => {
      const button = document.createElement('button'); button.type = 'button';
      const number = document.createElement('span'); number.textContent = String(index + 1).padStart(2, '0');
      const name = document.createElement('span'); name.textContent = step.label;
      button.append(number, name); button.addEventListener('click', () => setStep(index)); steps.append(button);
    });
    steps.hidden = service.steps.length < 2;
    document.body.style.setProperty('--modal-page-width', `${header.getBoundingClientRect().width}px`);
    if (!dialog.open) {
      if (inlineCinema) dialog.setAttribute('open', '');
      else dialog.showModal();
    }
    if (!inlineCinema) document.body.classList.add('modal-open');
    setStep(entryIndex, entryIndex !== 0 || !canUseFilmedApproach(service, origin), entryIndex === 0);
    if (entryIndex === 0) approachService(key, origin);
    else if (service.steps[entryIndex].before) paintRange.focus({ preventScroll: true });
    if (inlineCinema && (origin.top < header.getBoundingClientRect().bottom || origin.bottom > innerHeight)) {
      scene.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
    }
  }
  launchers.forEach(button => {
    for (const event of ['pointerenter', 'focusin', 'pointerdown']) {
      button.addEventListener(event, () => {
        if (!button.dataset.garageStep) warmApproach(button.dataset.garageService);
      }, { passive: true });
    }
    button.addEventListener('click', () => openService(button.dataset.garageService, button));
    button.addEventListener('mouseenter', () => launchers.forEach(el => el.classList.toggle('hovered', el.dataset.garageService === button.dataset.garageService)));
    button.addEventListener('mouseleave', () => launchers.forEach(el => el.classList.remove('hovered')));
  });
  document.querySelector('#cinema-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    finishLoading();
    stopApproach();
    dialog.classList.remove('cinema-immersive');
    releaseFilm(); document.body.classList.remove('modal-open');
    if (inlineCinema) {
      filmHome.prepend(filmScreen);
      filmScreen.classList.remove('garage-inline-screen');
      cinemaHome.after(dialog);
      dialog.classList.remove('cinema-embedded');
      dialog.removeAttribute('role');
      garage.classList.remove('has-inline-film');
      inlineCinema = false;
    }
    document.body.style.removeProperty('--modal-page-width');
    if (knowledgeTarget) {
      const entry = knowledgeTarget; knowledgeTarget = null;
      entry.open = true;
      if (location.hash !== `#${entry.id}`) history.pushState(null, '', `#${entry.id}`);
      entry.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
      entry.querySelector('summary').focus({ preventScroll: true });
    } else if (!dialog.dataset.contactExit) {
      scene.scrollIntoView({ block: 'start', behavior: 'instant' });
      opener?.focus({ preventScroll: true });
    }
    delete dialog.dataset.contactExit;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && inlineCinema && dialog.open) dialog.close();
  });
  contact.addEventListener('click', () => { dialog.dataset.contactExit = 'true'; dialog.close(); });
  learn.addEventListener('click', event => {
    const entry = document.getElementById(learn.hash.slice(1));
    if (!entry?.matches('.knowledge-list details')) return;
    event.preventDefault(); knowledgeTarget = entry;
    dialog.dataset.contactExit = 'true'; dialog.close();
  });
  video.addEventListener('playing', () => {
    finishLoading();
    error.hidden = true;
    const zoom = media[selected]?.steps[currentStep]?.zoom || 1;
    if (!camera && zoom > 1 && !reduced.matches) {
      camera = video.animate([{ transform: 'scale(1)' }, { transform: `scale(${zoom})` }], {
        duration: 1100, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'forwards'
      });
    }
  });
  video.addEventListener('error', () => {
    if (!video.getAttribute('src') || !dialog.open) return;
    finishLoading();
    error.querySelector('p').textContent = 'Die Animation konnte nicht geladen werden.';
    retry.textContent = 'Erneut versuchen'; error.hidden = false;
  });
  retry.addEventListener('click', () => setStep(currentStep));
  function updatePaint() {
    const value = Number(paintRange.value);
    comparison.style.setProperty('--split', `${value}%`);
    const beforeLabel = comparison.querySelector('.paint-before-label').textContent;
    const afterLabel = comparison.querySelector('.paint-after-label').textContent;
    paintRange.setAttribute('aria-valuetext', `${value} Prozent ${beforeLabel}, ${100 - value} Prozent ${afterLabel}`);
    comparison.querySelector('.paint-before-label').hidden = value < 8;
    comparison.querySelector('.paint-after-label').hidden = value > 92;
  }
  paintRange.addEventListener('input', updatePaint);
  function movePaint(event) {
    const rect = paintRange.getBoundingClientRect();
    paintRange.value = Math.round(Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100)));
    updatePaint();
  }
  paintRange.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault(); paintRange.focus({ preventScroll: true });
    paintRange.setPointerCapture(event.pointerId); movePaint(event);
  });
  paintRange.addEventListener('pointermove', event => { if (paintRange.hasPointerCapture(event.pointerId)) movePaint(event); });
  paintRange.addEventListener('pointerup', event => {
    if (paintRange.hasPointerCapture(event.pointerId)) { movePaint(event); paintRange.releasePointerCapture(event.pointerId); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      discardWarmApproach();
      video.pause(); approach?.film?.pause();
      approach?.animations.forEach(animation => animation.pause());
    }
    else if (dialog.open) {
      approach?.animations.forEach(animation => animation.play());
      if (approach?.film && !approach.film.ended) {
        const current = approach;
        current.startGate.play().catch(reason => { if (reason.name !== 'AbortError' && approach === current) { stopApproach(); playFilm(); } });
      }
      else if (video.getAttribute('src')) playFilm();
    }
  });
  function cancelApproach() {
    const wasFilming = Boolean(approach?.film); stopApproach();
    if (wasFilming && dialog.open) playFilm();
  }
  reduced.addEventListener('change', () => { discardWarmApproach(); cancelApproach(); camera?.cancel(); camera = null; });
  addEventListener('resize', () => {
    // Mobile browser chrome changes the viewport height while scrolling.
    // Keep an inline approach playing, including when the phone is rotated.
    if (!approach?.layer.classList.contains('camera-film-inline')) cancelApproach();
    if (!dialog.open) return;
    positionCinema(scene.getBoundingClientRect());
    document.body.style.removeProperty('--modal-page-width');
    document.body.style.setProperty('--modal-page-width', `${header.getBoundingClientRect().width}px`);
  }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(queueLayout).observe(scene);
  addEventListener('resize', queueLayout, { passive: true });
  const header = document.querySelector('.header');
  function updateHeader() { header.classList.toggle('scrolled', scrollY > 40); }
  addEventListener('scroll', updateHeader, { passive: true });
  updateHeader(); queueLayout();
  // Films are warmed only on pointer or keyboard intent, never on page load.

})();

