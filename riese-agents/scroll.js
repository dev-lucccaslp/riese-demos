(() => {
  const root = document.querySelector('.scroll-scrub');
  if (!root) return;
  const band = root.querySelector('.scroll-scrub__chapter');
  const layer = root.querySelector('.scroll-scrub__layer');
  const mobile = matchMedia('(max-width: 860px), (hover: none) and (pointer: coarse)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let video, raf = 0;
  function paint() {
    raf = 0;
    if (!video || !Number.isFinite(video.duration) || !video.duration) return;
    const rect = band.getBoundingClientRect();
    const range = Math.max(1, rect.height - innerHeight * 0.44);
    const ratio = Math.max(0, Math.min(1, -rect.top / range));
    root.style.setProperty('--ss-progress', String(ratio));
    if (video.seeking || rect.bottom < 0 || rect.top > innerHeight) return;
    const time = ratio * Math.max(0, video.duration - 1 / 24);
    if (Math.abs(time - video.currentTime) > 1 / 48) video.currentTime = time;
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(paint); }
  function mount() {
    if (video) { video.remove(); video = null; }
    if (reduced.matches) { root.style.removeProperty('--ss-progress'); return; }
    const clip = document.createElement('video');
    clip.className = 'scroll-scrub__video';
    clip.preload = 'auto';
    clip.playsInline = true;
    clip.muted = true;
    clip.disablePictureInPicture = true;
    clip.setAttribute('aria-hidden', 'true');
    clip.style.opacity = '0';
    clip.addEventListener('loadeddata', () => { clip.style.opacity = '1'; schedule(); });
    clip.addEventListener('seeked', schedule);
    clip.addEventListener('error', () => { clip.style.opacity = '0'; });
    clip.src = mobile.matches ? './assets/world/riese-mobile.mp4' : './assets/world/riese.mp4';
    video = clip;
    layer.append(clip);
    schedule();
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule, {passive:true});
  for (const query of [mobile, reduced]) query.addEventListener('change', mount);
  mount();
})();

