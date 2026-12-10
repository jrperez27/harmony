# Layout inspector: finds overlapping interactive controls, clipped/overflowing elements, horizontal page scroll.
JS = r"""
() => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (el.closest('details:not([open])') && el.tagName !== 'SUMMARY' && !el.closest('summary')) return false;
    return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden]') && !el.closest('.no-layout-check'); };
  const sel = 'summary, button, select, input:not([type=hidden]), textarea, a[href], [role=tab], .hr-chip, .hr-tag';
  const modal = document.querySelector('.hr-modal-overlay');
  const els = [...document.querySelectorAll(sel)].filter(vis).filter(e => !e.classList.contains('skip-link')).filter(e => !modal || modal.contains(e));
  const lab = (e) => (e.tagName.toLowerCase() + '.' + (e.className||'').toString().split(' ').filter(Boolean).slice(0,2).join('.') + ':' + ((e.innerText||e.value||e.getAttribute('aria-label')||'').trim().slice(0,28)));
  const rects = els.map(e => ({e, r: e.getBoundingClientRect()}));
  const overlaps = [];
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j];
    if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
    const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 2 && h > 2) overlaps.push([lab(a.e), lab(b.e), Math.round(w) + 'x' + Math.round(h)]);
  }
  const doc = document.documentElement;
  const hscroll = doc.scrollWidth - doc.clientWidth;
  // controls cut off by an ancestor with overflow hidden/clip, or outside the viewport horizontally
  const clipped = [];
  for (const {e, r} of rects) {
    let scrollable = false;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if ((o === 'auto' || o === 'scroll') && a.scrollWidth > a.clientWidth) { scrollable = true; break; } }
    if (!scrollable && (r.right > doc.clientWidth + 1 || r.left < -1)) clipped.push(['offscreen', lab(e), Math.round(r.left) + '..' + Math.round(r.right)]);
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(hidden|clip)/.test(cs.overflowX)) { const pr = p.getBoundingClientRect(); if (r.right > pr.right + 1 || r.left < pr.left - 1) { clipped.push(['clipped-by', lab(e), lab(p)]); break; } }
    }
  }
  // text overflowing its own button
  const textOver = els.filter(e => e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2).map(lab);
  return { count: els.length, overlaps, hscroll, clipped, textOver };
}
"""
