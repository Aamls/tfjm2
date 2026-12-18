// HTML counterpart of the todonotes connectors drawn by tfjmnote.sty: from
// each margin note, a short horizontal stub then a right-angle blue line
// ending in an arrowhead at the spot in the text where \note{...} was written.
// tfjm4ht.cfg emits <span class="tfjmnote-anchor"> right before each
// <span class="tfjmnote">. Arrows are redrawn whenever the layout changes
// (MathJax rendering, web fonts, window resize).
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var COLOR = 'blue';
  var svg = null;
  var pending = false;

  function draw() {
    pending = false;
    if (svg) svg.remove();
    var root = document.documentElement;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'tfjmnote-links');
    svg.setAttribute('width', root.scrollWidth);
    svg.setAttribute('height', root.scrollHeight);
    svg.innerHTML =
      '<defs><marker id="tfjmnote-arrow" viewBox="0 0 10 10" refX="10" refY="5"' +
      ' markerWidth="7" markerHeight="7" orient="auto">' +
      '<path d="M0,0 L10,5 L0,10 L3,5 z" fill="' + COLOR + '"/></marker></defs>';

    var notes = document.querySelectorAll('span.tfjmnote');
    for (var i = 0; i < notes.length; i++) {
      var note = notes[i];
      var anchor = note.previousElementSibling;
      if (!anchor || !anchor.classList.contains('tfjmnote-anchor')) continue;
      var a = anchor.getBoundingClientRect();
      var n = note.getBoundingClientRect();
      var sx = window.scrollX, sy = window.scrollY;
      // Start on the note's first line, on the side facing the anchor.
      var noteOnRight = n.left >= a.left;
      var x0 = (noteOnRight ? n.left - 3 : n.right + 3) + sx;
      var y0 = n.top + 7 + sy;
      // End just under the anchor, at the text baseline.
      var x1 = a.left + sx;
      var y1 = a.bottom - 2 + sy;
      // Same staggering as tfjmnote.sty: stub grows for each successive note.
      var stub = (8 + 2 * i) * (noteOnRight ? -1 : 1);
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d',
        'M' + x0 + ',' + y0 + ' H' + (x0 + stub) + ' V' + y1 + ' H' + x1);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', COLOR);
      path.setAttribute('stroke-width', '1');
      path.setAttribute('marker-end', 'url(#tfjmnote-arrow)');
      svg.appendChild(path);
    }
    document.body.appendChild(svg);
  }

  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }

  window.addEventListener('load', schedule);
  window.addEventListener('resize', schedule);
  document.addEventListener('DOMContentLoaded', function () {
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
    if (document.fonts) document.fonts.ready.then(schedule);
    schedule();
  });
})();
