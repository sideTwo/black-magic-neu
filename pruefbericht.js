/* Black Magic Detailer – „Prüfbericht“: Akte 01 Befund → Behandlung → Ergebnis, Leuchttisch der Leistungen, Einblenden.
   Ohne JavaScript ist alles sichtbar; bei reduzierter Bewegung gibt es keine Scroll-Bühne. */
(() => {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Leistungen: geöffnete Zeile zeigt ihr Foto auf dem Leuchttisch (Desktop). Nur eine Zeile offen. */
  const zeilen = $$('.pb-liste details');
  const tisch = document.querySelector('.pb-tisch');
  const tischBild = tisch?.querySelector('.pb-tisch__bild');
  const tischSchild = tisch?.querySelector('figcaption');
  let wechsel;
  zeilen.forEach((d, i) => d.addEventListener('toggle', () => {
    if (!d.open) return;
    zeilen.forEach(o => { if (o !== d && o.open) o.open = false; });
    if (!tisch) return;
    const quelle = d.querySelector('.pb-liste__bild img');
    const schild = d.querySelector('.pb-liste__bild figcaption').textContent;
    clearTimeout(wechsel);
    tisch.classList.add('wechselt');
    wechsel = setTimeout(() => {
      tischBild.src = quelle.currentSrc || quelle.src;
      tischBild.width = quelle.width; tischBild.height = quelle.height;
      tischSchild.textContent = schild;

      requestAnimationFrame(() => tisch.classList.remove('wechselt'));
    }, ruhig ? 0 : 220);
  }));
  // Anfrage-Knöpfe in den Zeilen: Formular (app.js) übernimmt die Leistung

  /* Lichtschein: jedes Bild strahlt seine eigenen Farben (oben links / unten rechts) weich in die Seite. */
  const leinwand = document.createElement('canvas');
  leinwand.width = leinwand.height = 2;
  const pinsel = leinwand.getContext('2d', { willReadFrequently: true });
  const ton = (d, i) => {
    const m = (d[i] + d[i + 1] + d[i + 2]) / 3;
    const f = [d[i], d[i + 1], d[i + 2]].map(c => Math.max(0, (m + (c - m) * 1.5) * 1.35));
    const k = Math.min(1, 165 / Math.max(1, ...f)); // helle Bilder nicht grell leuchten lassen
    const [r, g, b] = f.map(c => c * k | 0);
    return `rgb(${r} ${g} ${b} / .55)`;
  };
  const scheinen = (kasten, img) => {
    if (!img.naturalWidth) return;
    try {
      pinsel.clearRect(0, 0, 2, 2);
      pinsel.drawImage(img, 0, 0, 2, 2);
      const d = pinsel.getImageData(0, 0, 2, 2).data;
      kasten.style.setProperty('--pb-schein', `-30px -20px 90px -26px ${ton(d, 0)}, 30px 24px 90px -26px ${ton(d, 12)}`);
    } catch { /* fremde Quelle: nur Schatten */ }
  };
  [['.pb-foto', 'img'], ['.pb-vergleich__flaeche', '.pb-vorher img'], ['.pb-liste__bild', 'img'], ['.pb-tisch__rahmen', 'img'], ['.pb-tim__bild', 'img'], ['.pb-wischer', '.pb-wischer__sauber']]
    .forEach(([k, b]) => $$(k).forEach(kasten => {
      const img = kasten.querySelector(b);
      if (!img) return;
      img.addEventListener('load', () => scheinen(kasten, img));
      if (img.complete) scheinen(kasten, img);
    }));

  /* Akte 05: Tankmulden-Wischer. Regler (Tastatur) + Ziehen per Maus/Finger an jeder Stelle des Bildes. */
  $$('.pb-wischer').forEach(w => {
    const regler = w.querySelector('.pb-wischer__regler');
    const setzen = () => {
      const v = Number(regler.value);
      w.style.setProperty('--split', `${v}%`);
      regler.setAttribute('aria-valuetext', `${v} Prozent Vorher, ${100 - v} Prozent Nachher`);
    };
    const ziehen = e => {
      const r = regler.getBoundingClientRect();
      regler.value = Math.round(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)));
      setzen();
    };
    regler.addEventListener('input', setzen);
    regler.addEventListener('keydown', () => delete w.dataset.zeiger);
    regler.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      w.dataset.zeiger = ''; e.preventDefault(); regler.focus({ preventScroll: true }); regler.setPointerCapture(e.pointerId); ziehen(e);
    });
    regler.addEventListener('pointermove', e => { if (regler.hasPointerCapture(e.pointerId)) ziehen(e); });
    regler.addEventListener('pointerup', e => { if (regler.hasPointerCapture(e.pointerId)) regler.releasePointerCapture(e.pointerId); });
    setzen();
  });

  if (ruhig || !('IntersectionObserver' in window)) {
    document.querySelector('.pb-akte01')?.classList.add('pb-befund');
    $$('.pb-protokoll li').forEach(li => li.classList.add('ist-erledigt'));
    return;
  }
  document.documentElement.classList.add('pb-an');

  /* Einblenden + Befund-Marken nacheinander aufziehen */
  $$('.pb-rein').forEach(el => $$('.pb-marke', el).forEach((m, i) => m.style.setProperty('--i', i)));
  const beob = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('pb-da'); beob.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  $$('.pb-rein').forEach(el => beob.observe(el));

  /* Akte 01: Fortschritt --p über die Bühne. 0–.3 Befund, .3–.75 Behandlung (Nachher schiebt sich rein), danach Ergebnis. */
  const akte = document.querySelector('.pb-akte01');
  if (!akte) return;
  const flaeche = akte.querySelector('.pb-vergleich__flaeche');
  const stufen = $$('.pb-protokoll li', akte);
  akte.querySelectorAll('.pb-vorher .pb-marke').forEach((m, i) => { m.style.transitionDelay = `${i * 130}ms`; });
  let alt = -1, geplant = false;
  const weich = x => 1 - (1 - x) ** 3;
  const rechnen = () => {
    geplant = false;
    const r = akte.getBoundingClientRect();
    const weg = akte.offsetHeight - (innerHeight - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pb-kopf') || 84));
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, weg)));
    const w = p < .3 ? 1 : p > .75 ? 0 : 1 - weich((p - .3) / .45);
    flaeche.style.setProperty('--w', w.toFixed(4));
    flaeche.style.setProperty('--k', w > .002 && w < .998 ? 1 : 0);
    const stufe = p < .3 ? 0 : p < .75 ? 1 : 2;
    akte.classList.toggle('pb-befund', r.top < innerHeight * .55 && stufe === 0);
    if (stufe !== alt) {
      alt = stufe;
      stufen.forEach((li, i) => { li.classList.toggle('ist-dran', i === stufe); li.classList.toggle('ist-erledigt', i < stufe || (stufe === 2 && i === 2)); });
    }
  };
  const anstossen = () => { if (!geplant) { geplant = true; requestAnimationFrame(rechnen); } };
  addEventListener('scroll', anstossen, { passive: true });
  addEventListener('resize', anstossen);
  rechnen();
})();
