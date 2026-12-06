// All treatment films are silent web exports; the paint view is a comparison.
// Politur: Anfahrt einmal, danach endlos hin und zurück; an beiden Wenden abbremsen, kurz halten, wieder anfahren (Film v7, Bauanleitung: Tim Bilder/Politur-Schleife-2026-12-06). Bilal, 2026-12-06.
(() => {
const ceramicComparison = {
  knowledge: 'wissen-keramik', title: 'Wasser trifft auf. Perlen rollen ab.', label: 'Abperlen',
  video: 'assets/garage/keramik-makro-v8-kling-4k.mp4', loop: false,
  poster: 'assets/garage/keramik-makro-v8-kling-4k-rekonstruiert-v2.webp',
  description: 'Die Makroaufnahme zeigt Wasserperlen auf glattem, versiegeltem Lack. Tropfen verbinden sich und bewegen sich über die geneigte Oberfläche.'
};
window.BMD_GARAGE = {
  polish: {
    knowledge: 'wissen-politur',
    title: 'Polieren', eyebrow: 'LACKAUFBEREITUNG', service: 'Lackaufbereitung',
    continuous: true,
    description: 'Vom ersten Polierzug bis zur klaren Reflexion. Entdecke die Arbeit am Lack und das Finish danach.',
    steps: [
      { title: 'Die Politur', label: 'Polieren', video: 'assets/garage/politur-gesamt-v7-schleife-4k.mp4', loop: true, loopFrom: 140 / 24, poster: 'assets/garage/tim-garage-gesicht-v24-1080.webp', description: 'Die Maschine wird in überlappenden Bahnen über die Haube geführt. Feine Schleifkörper gleichen leichte Defekte in der obersten Lackschicht aus. So werden Reflexionen wieder klarer; tiefe Kratzer lassen sich nicht beliebig auspolieren.' },
      { title: 'Gleiches Licht. Klareres Lackbild.', label: 'Vorher / Nachher', video: null, poster: 'assets/garage/lack-nachher-v3-rekonstruiert-v2.webp', before: 'assets/garage/lack-vorher-v3-rekonstruiert-v2.webp', after: 'assets/garage/lack-nachher-v3-rekonstruiert-v2.webp', description: 'Unter gleicher Prüfleuchte: Feine Waschkratzer streuen das Licht um den Lichtpunkt. Nach der Korrektur zeigt der glatte Klarlack ruhigere, klarere Reflexionen. Ziehe den Regler für den Vergleich.' },
      { ...ceramicComparison, label: 'Keramik' }
    ]
  },
  wheels: {
    knowledge: 'wissen-felgen',
    title: 'Felgen', eyebrow: 'FELGENREINIGUNG', service: 'Felgenreinigung',
    description: 'Sorgfalt bis ins Detail. Vom Felgenreiniger über die Arbeit mit der Bürste bis zum sauberen Ergebnis.',
    continuous: true,
    steps: [{ title: 'Schmutz lösen. Glanz freilegen.', label: 'Felgen', video: 'assets/garage/felgen-gesamt-v9-durchgehend-1080p.mp4', loop: false, poster: 'assets/garage/felgen-ablauf-v8-farbabgleich-rekonstruiert-v2.webp', description: 'Reaktive Reiniger können sich bei Kontakt mit eisenhaltigen Partikeln violett färben. Eine weiche Bürste unterstützt das Lösen; Abspülen entfernt die Rückstände. Die Einwirkzeit ist im Film verkürzt.' }]
  },
  leather: {
    knowledge: 'wissen-leder',
    title: 'Leder', eyebrow: 'LEDERAUFBEREITUNG', service: 'Lederaufbereitung',
    continuous: true,
    description: 'Vom Einstieg bis zur Sitzfläche. Entdecke die Reinigung mit weicher Bürste und kreisenden Bewegungen.',
    steps: [
      { title: 'Weiche Bürste. Kreisende Reinigung.', label: 'Beifahrer', video: 'assets/garage/leder-beifahrer-gesamt-v50-4k.mp4', loop: false, poster: 'assets/garage/leder-beifahrer-schritt-zurueck-v2-rekonstruiert-v2.webp', description: 'Tim macht Platz. Durch die geöffnete Beifahrertür geht es zur Sitzfläche: Eine weiche Bürste arbeitet den Reinigungsschaum in kreisenden Bewegungen ein.' }
    ]
  },
  cargo: {
    knowledge: 'wissen-innenraum',
    title: 'Kofferraum', eyebrow: 'INNENREINIGUNG', service: 'Innenraumaufbereitung',
    continuous: true,
    description: 'Vom offenen Heck bis in die Teppichfasern. Sorgfältige Innenreinigung, passend zu Material und Zustand.',
    steps: [{ title: 'Sauber bis ins Muster.', label: 'Reinigung & Bürstenmuster', video: 'assets/garage/kofferraum-gesamt-v4-durchgehend-1080p.mp4', loop: false, poster: 'assets/garage/kofferraum-reinigung-buerste-final-v3-4k-rekonstruiert-v2.webp', description: 'Zuerst werden lose Partikel abgesaugt. Anschließend legt eine Teppichbürste den sauberen Flor in unterschiedliche Richtungen. So wirken benachbarte Bahnen heller oder dunkler. Welche weiteren Reinigungsschritte nötig sind, entscheidet Tim nach dem Zustand der Materialien.' }]
  },
  wash: {
    knowledge: 'wissen-waesche',
    title: 'Außenwäsche', eyebrow: 'SNOW FOAM', service: 'Außenwäsche',
    continuous: true,
    description: 'Der Anfang eines guten Finishs. Gründliche Vorreinigung und eine schonende Wäsche des Fahrzeugs.',
    steps: [{ title: 'Schaum auftragen. Gründlich abspülen.', label: 'Snow Foam', video: 'assets/garage/waesche-gesamt-v4-ohne-m-1080p.mp4', loop: false, poster: 'assets/garage/waesche-behandlung-final-v3-4k-rekonstruiert-v2.webp', description: 'Tenside helfen, fettigen Straßenfilm anzulösen. Der Schaum hält den Reiniger auf der Fläche; abgespült werden Reiniger und gelöster Schmutz. Die Einwirkzeit ist verkürzt dargestellt; danach folgt die Handwäsche.' }]
  },
  ceramic: {
    knowledge: 'wissen-keramik',
    title: 'Keramik', eyebrow: 'KERAMIKVERSIEGELUNG', service: 'Keramikversiegelung',
    continuous: true,
    description: 'Vom Kotflügel in die nahe Makroaufnahme: Wasser trifft auf glatten Lack und bildet sichtbare Perlen.',
    steps: [{ ...ceramicComparison, video: 'assets/garage/keramik-gesamt-makro-v9-smooth-4k.mp4', poster: 'assets/garage/tim-garage-gesicht-v24-1080.webp' }]
  }
};
})();
