/* Read-only exercise demo catalog. No workout or settings data is accessed here. */
(() => {
  'use strict';
  function clip(id, title, equipment, cues) {
    return Object.freeze({
      id, title, equipment, aspectRatio: '1 / 1',
      video: '/fit/demos/' + id + '.mp4',
      completeAt: 8,
      cues: Object.freeze(cues.map(([at, text]) => Object.freeze({at, text})))
    });
  }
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
    }),
    'Low incline DB press': clip('low-incline-db-press', 'Low incline dumbbell press', 'Dumbbells · bench 15–30°', [
      [0, 'Set bench low, 15–30°. Feet planted.'],
      [0.72, 'Neutral grip; keep wrists straight.'],
      [1.8, 'Press over your upper chest.'],
      [2.4, 'Lower slowly with elbows angled in.']
    ]),
    'DB floor press': clip('db-floor-press', 'Dumbbell floor press', 'Dumbbells · neutral grip', [
      [0, 'Lie flat. Bend knees; feet planted.'],
      [0.72, 'Palms face in. Keep wrists straight.'],
      [1.8, 'Press over chest. Keep hips down.'],
      [2.4, 'Lower until upper arms gently meet floor.']
    ]),
    'Cable lateral raise': clip('cable-lateral-raise', 'Cable lateral raise', 'Low pulley · single D handle', [
      [0, 'Use a light load and a low pulley.'],
      [0.72, 'Stand tall. Keep a soft elbow.'],
      [1.8, 'Raise to a comfortable shoulder-height arc.'],
      [2.4, 'Lower smoothly; avoid shrugging.']
    ]),
    'Rope pushdown': clip('rope-pushdown', 'Rope pushdown', 'High pulley · triceps rope', [
      [0, 'Grip both ends of the rope.'],
      [0.72, 'Keep upper arms by your ribs.'],
      [1.8, 'Extend elbows; separate rope ends slightly.'],
      [2.4, 'Return slowly. Keep your torso still.']
    ]),
    'DB lateral raise': clip('db-lateral-raise', 'Dumbbell lateral raise', 'Dumbbells · bilateral', [
      [0, 'Stand tall with light dumbbells.'],
      [0.72, 'Soft elbows; lift slightly forward.'],
      [1.8, 'Stop at shoulder height or lower.'],
      [2.4, 'Lower slowly. No swinging.']
    ]),
    'Single-arm pressdown': clip('single-arm-pressdown', 'Single-arm pressdown', 'High pulley · single D handle', [
      [0, 'Start with elbow bent near your ribs.'],
      [0.72, 'Keep upper arm and shoulder quiet.'],
      [1.8, 'Straighten the elbow toward your thigh.'],
      [2.4, 'Return slowly; avoid leaning.']
    ]),
    'Neutral pulldown': clip('neutral-pulldown', 'Neutral-grip pulldown', 'High pulley · neutral-grip handle', [
      [0, 'Secure thighs. Keep palms facing in.'],
      [0.72, 'Sit tall; pull elbows toward ribs.'],
      [1.8, 'Bring handle toward upper chest.'],
      [2.4, 'Extend arms slowly; avoid rocking.']
    ]),
    'Chest-supported row': clip('chest-supported-row', 'Chest-supported row', 'Dumbbells · incline bench', [
      [0, 'Support chest on the bench.'],
      [0.72, 'Pull elbows back toward hips.'],
      [1.8, 'Pause briefly with chest supported.'],
      [2.4, 'Lower smoothly; do not lift torso.']
    ]),
    'Glute bridge': clip('glute-bridge', 'Glute bridge', 'Bodyweight · floor', [
      [0, 'Lie flat; bend knees with feet planted.'],
      [0.72, 'Drive through feet and lift hips.'],
      [1.8, 'Squeeze glutes without arching.'],
      [2.4, 'Lower hips slowly.']
    ]),
    'Seated cable row': clip('seated-cable-row', 'Seated cable row', 'Low pulley · neutral-grip handle', [
      [0, 'Brace feet; sit tall with soft knees.'],
      [0.72, 'Pull elbows back close to sides.'],
      [1.8, 'Handle toward lower ribs; torso still.'],
      [2.4, 'Extend arms under control. No rocking.']
    ]),
    'Sliding hamstring curl': clip('sliding-hamstring-curl', 'Sliding hamstring curl', 'Floor · sliders or smooth surface', [
      [0, 'Lie on your back with heels on sliders.'],
      [0.72, 'Lift hips to a comfortable bridge.'],
      [1.8, 'Slide heels away; shorten range if needed.'],
      [2.4, 'Curl heels back. Keep hips steady.']
    ]),
    'Face pull': clip('face-pull', 'Face pull', 'Face-height pulley · rope', [
      [0, 'Set pulley near face height. Use a light load.'],
      [0.72, 'Pull rope gently toward your nose.'],
      [1.8, 'Separate rope ends; shoulders stay relaxed.'],
      [2.4, 'Return slowly. Keep torso still.']
    ]),
    'Cable curl': clip('cable-curl', 'Cable curl', 'Low pulley · curl bar', [
      [0, 'Grip the bar palms up.'],
      [0.72, 'Keep elbows close to ribs.'],
      [1.8, 'Curl smoothly; wrists stay aligned.'],
      [2.4, 'Lower with control. No swinging.']
    ]),
    'Pallof press': clip('pallof-press', 'Pallof press', 'Chest-height pulley · D handle', [
      [0, 'Stand sideways to the cable.'],
      [0.72, 'Brace your torso; handle at chest.'],
      [1.8, 'Press forward without rotating.'],
      [2.4, 'Return slowly; repeat on the other side.']
    ]),
    '90/90 hip switches': clip('hip-switch-90-90', '90/90 hip switches', 'Bodyweight · floor', [
      [0, 'Sit with knees bent; use hands for support.'],
      [0.72, 'Gently rotate both knees through center.'],
      [1.8, 'Settle into the opposite side.'],
      [2.4, 'Return slowly; stay in comfortable range.']
    ])
  });
  const groups = Object.freeze({
    'Mobility flow': ['90/90 hip switches', 'Open books', 'Adductor rock-backs', 'Ankle rocks'],
    'Mobility': ['90/90 hip switches', 'Open books', 'Ankle rocks']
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
    video.style.aspectRatio = demo.aspectRatio || '576 / 626';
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
      const labelButton = (demo, label) => '<button type="button" class="exercise-demo-button" data-exercise-demo="' + demo.id + '" aria-label="Watch ' + demo.title + ' demo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg> ' + label + '</button>';
      if (Object.prototype.hasOwnProperty.call(groups, name)) {
        const buttons = groups[name].filter(item => Object.prototype.hasOwnProperty.call(catalog, item)).map(item => labelButton(catalog[item], catalog[item].title));
        return buttons.length ? '<div class="exercise-demo-group">' + buttons.join('') + '</div>' : '';
      }
      if (!Object.prototype.hasOwnProperty.call(catalog, name)) return '';
      return labelButton(catalog[name], 'Demo');
    }
  });
})();
