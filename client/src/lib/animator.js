export function createAnimator(steps = [], onStep = () => {}, onComplete = () => {}, options = {}) {
  let idx = 0;
  let timer = null;
  let playing = false;
  let speed = options.speed || 1; // 1x normal

  function applyStep(i) {
    const step = steps[i];
    if (!step) return;
    onStep(step);
  }

  function scheduleNext() {
    if (idx >= steps.length) {
      playing = false;
      onComplete?.();
      return;
    }
    const step = steps[idx];
    applyStep(idx);
    const dur = Math.max(50, (step.duration_ms || 700) / speed);
    timer = setTimeout(() => {
      idx += 1;
      scheduleNext();
    }, dur);
  }

  return {
    setSpeed(s) { speed = s || 1; },
    play() {
      if (playing) return;
      playing = true;
      scheduleNext();
    },
    pause() {
      if (!playing) return;
      playing = false;
      if (timer) clearTimeout(timer);
    },
    stop() {
      playing = false;
      if (timer) clearTimeout(timer);
      idx = 0;
      applyStep(0);
    },
    next() {
      if (timer) clearTimeout(timer);
      idx = Math.min(idx + 1, steps.length - 1);
      applyStep(idx);
    },
    prev() {
      if (timer) clearTimeout(timer);
      idx = Math.max(idx - 1, 0);
      applyStep(idx);
    }
  };
}
