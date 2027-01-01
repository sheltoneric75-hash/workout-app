/* Read-only exercise demo catalog. No workout or settings data is accessed here. */
(() => {
  'use strict';
  const catalog = Object.freeze({
    'Hammer curl': Object.freeze({
      id: 'hammer-curl',
      title: 'Hammer curl',
      equipment: 'Dumbbells · neutral grip',
      video: '/fit/demos/hammer-curl.mp4',
      cues: Object.freeze([
        'Palms face in. Elbows close.',
        'Curl with wrists neutral.',
        'Pause at the top. Torso still.',
        'Lower under control. No swinging.'
      ])
    })
  });
  let dialog, video, title, equipment, checklist, opener;
  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'exercise-demo-dialog';
    dialog.id = 'exercise-demo';
    dialog.setAttribute('aria-labelledby', 'exercise-demo-title');
    dialog.innerHTML = '<div class="exercise-demo-shell"><div class="exercise-demo-top"><div><h2 id="exercise-demo-title"></h2><p class="exercise-demo-equipment"></p></div><button type="button" class="exercise-demo-close" aria-label="Close exercise demo">✕</button></div><video class="exercise-demo-video" controls muted playsinline preload="none" disablepictureinpicture aria-label="Exercise demonstration video"></video><div class="exercise-demo-checklist"><h3>Complete form checklist</h3><ul></ul></div></div>';
    document.body.append(dialog);
    video = dialog.querySelector('video');
    title = dialog.querySelector('h2');
    equipment = dialog.querySelector('.exercise-demo-equipment');
    checklist = dialog.querySelector('ul');
    dialog.querySelector('.exercise-demo-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (opener?.isConnected) opener.focus({preventScroll:true});
    });
  }
  function open(demo, button) {
    if (!dialog) build();
    opener = button;
    title.textContent = demo.title;
    equipment.textContent = demo.equipment;
    video.setAttribute('aria-label', demo.title + ' exercise demonstration video');
    checklist.replaceChildren(...demo.cues.map(cue => {
      const li = document.createElement('li');
      li.textContent = cue;
      return li;
    }));
    video.src = demo.video;
    dialog.showModal();
    dialog.scrollTop = 0;
    video.play().catch(() => { /* The native Play control remains available. */ });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest?.('button[data-exercise-demo]');
    if (!button) return;
    const demo = Object.values(catalog).find(item => item.id === button.dataset.exerciseDemo);
    if (demo) open(demo, button);
  });
  window.ForgeDemos = Object.freeze({
    button(name) {
      if (!Object.prototype.hasOwnProperty.call(catalog, name)) return '';
      const demo = catalog[name];
      return '<button type="button" class="exercise-demo-button" data-exercise-demo="' + demo.id + '" aria-label="Watch ' + demo.title + ' demo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg> Demo</button>';
    }
  });
})();
