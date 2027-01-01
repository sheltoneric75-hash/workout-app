/* Read-only exercise demo catalog. No workout or settings data is accessed here. */
(() => {
  'use strict';
  const catalog = Object.freeze({
    'Hammer curl': Object.freeze({
      id: 'hammer-curl',
      title: 'Hammer curl',
      equipment: 'Dumbbells · neutral grip',
      video: '/fit/demos/hammer-curl-motion.mp4',
      completeAt: 8,
      cues: Object.freeze([
        { at: 0, text: 'Palms face in. Elbows close.' },
        { at: 0.72, text: 'Curl with wrists neutral.' },
        { at: 1.8, text: 'Pause at the top. Torso still.' },
        { at: 2.4, text: 'Lower under control. No swinging.' }
      ])
    })
  });
  let dialog, video, title, equipment, checklist, cueHeading, opener, active, furthestTime;
  // Reveal cues once, then leave them visible, including when the video ends or is replayed.
  function revealCues(complete = false) {
    if (!active || !dialog.open) return;
    furthestTime = Math.max(furthestTime, video.currentTime || 0);
    complete = complete || furthestTime >= active.completeAt;
    if (complete) furthestTime = Infinity;
    [...checklist.children].forEach((li, i) => {
      li.hidden = !complete && active.cues[i].at > furthestTime;
    });
    cueHeading.textContent = complete ? 'Complete form checklist' : 'Form cues';
  }
  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'exercise-demo-dialog';
    dialog.id = 'exercise-demo';
    dialog.setAttribute('aria-labelledby', 'exercise-demo-title');
    dialog.innerHTML = '<div class="exercise-demo-shell"><div class="exercise-demo-top"><div><h2 id="exercise-demo-title"></h2><p class="exercise-demo-equipment"></p></div><button type="button" class="exercise-demo-close" aria-label="Close exercise demo">✕</button></div><video class="exercise-demo-video" controls muted playsinline preload="none" disablepictureinpicture aria-label="Exercise demonstration video"></video><div class="exercise-demo-checklist"><h3>Form cues</h3><ul></ul></div></div>';
    document.body.append(dialog);
    video = dialog.querySelector('video');
    title = dialog.querySelector('h2');
    equipment = dialog.querySelector('.exercise-demo-equipment');
    checklist = dialog.querySelector('ul');
    cueHeading = dialog.querySelector('.exercise-demo-checklist h3');
    video.addEventListener('timeupdate', () => revealCues());
    video.addEventListener('seeked', () => revealCues());
    video.addEventListener('ended', () => revealCues(true));
    video.addEventListener('error', () => revealCues(true));
    dialog.querySelector('.exercise-demo-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      active = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (opener?.isConnected) opener.focus({preventScroll:true});
    });
  }
  function open(demo, button) {
    if (!dialog) build();
    opener = button;
    active = demo;
    furthestTime = 0;
    title.textContent = demo.title;
    equipment.textContent = demo.equipment;
    video.setAttribute('aria-label', demo.title + ' exercise demonstration video');
    checklist.replaceChildren(...demo.cues.map(cue => {
      const li = document.createElement('li');
      li.textContent = cue.text;
      li.hidden = cue.at > 0;
      return li;
    }));
    cueHeading.textContent = 'Form cues';
    video.src = demo.video;
    dialog.showModal();
    dialog.scrollTop = 0;
    revealCues();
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
