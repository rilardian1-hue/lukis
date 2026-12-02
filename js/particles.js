// js/particles.js — Cute Animated Paper Backgrounds (Stars, Sakura Petals, Soft Bubbles)

export function renderPaperParticlesHtml(bgId, paused = false) {
  if (!['stars', 'sakura', 'bubbles'].includes(bgId)) return '';

  const items = [];
  const count = 14;

  for (let i = 0; i < count; i++) {
    const left = ((i * 7.3 + (i % 3) * 4) % 94) + 3;
    const delay = -((i * 1.1) % 8).toFixed(2);
    const dur = (bgId === 'stars' ? 2.8 + (i % 4) * 0.9 : 8 + (i % 5) * 1.6).toFixed(1);

    if (bgId === 'stars') {
      const top = ((i * 13.7 + 7) % 88) + 4;
      const size = 6 + (i % 3) * 3;
      items.push(`<span class="paper-particle particle-star" style="left:${left}%; top:${top}%; width:${size}px; height:${size}px; --dur:${dur}s; --delay:${delay}s;">
        <svg viewBox="0 0 24 24" fill="#fde68a" width="100%" height="100%"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z"/></svg>
      </span>`);
    } else if (bgId === 'sakura') {
      const size = 10 + (i % 3) * 4;
      items.push(`<span class="paper-particle particle-sakura" style="left:${left}%; top:0; width:${size}px; height:${size}px; --dur:${dur}s; --delay:${delay}s;">
        <svg viewBox="0 0 24 24" fill="#fda4af" width="100%" height="100%"><path d="M12 3c3 3 5 6.5 4 10-1 3.5-4 5-4 8 0-3-3-4.5-4-8-1-3.5 1-7 4-10z"/></svg>
      </span>`);
    } else if (bgId === 'bubbles') {
      const size = 10 + (i % 4) * 5;
      items.push(`<span class="paper-particle particle-bubble" style="left:${left}%; bottom:0; width:${size}px; height:${size}px; border-radius:9999px; border:1.5px solid rgba(56,189,248,0.55); background:rgba(186,230,253,0.35); --dur:${dur}s; --delay:${delay}s;"></span>`);
    }
  }

  return `<div class="paper-particles ${paused ? 'paused' : ''}" aria-hidden="true">${items.join('')}</div>`;
}

