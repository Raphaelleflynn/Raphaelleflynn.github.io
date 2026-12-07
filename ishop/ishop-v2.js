(() => {
  const demos = new Map();

  function syncPlayback(demo) {
    const { video, inView, pausedByViewer } = demo;
    const shouldPlay = inView && !pausedByViewer && !document.hidden;

    video.autoplay = shouldPlay;
    if (shouldPlay) {
      video.play().catch(() => {
        // Leave the poster and manual play control available.
      });
    } else {
      video.pause();
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const demo = demos.get(entry.target);
      demo.inView = entry.isIntersecting;
      syncPlayback(demo);
    }
  });

  for (const video of document.querySelectorAll('.case-video')) {
    video.muted = true;
    const wrapper = document.createElement('div');
    wrapper.className = 'motion-demo';
    video.before(wrapper);
    wrapper.append(video);

    const button = document.createElement('button');
    button.className = 'motion-toggle';
    button.type = 'button';
    wrapper.append(button);

    const demo = { video, inView: false, pausedByViewer: false };
    demos.set(video, demo);

    function updateControl() {
      button.setAttribute('aria-label', (video.paused ? 'Play: ' : 'Pause: ') + video.getAttribute('aria-label'));
    }

    button.addEventListener('click', () => {
      demo.pausedByViewer = !video.paused;
      syncPlayback(demo);
    });
    video.addEventListener('play', updateControl);
    video.addEventListener('pause', updateControl);
    updateControl();
    observer.observe(video);
  }

  const syncDemos = () => demos.forEach(syncPlayback);
  document.addEventListener('visibilitychange', syncDemos);
  window.addEventListener('pageshow', syncDemos);
})();
