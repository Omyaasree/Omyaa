// Portfolio interactions: expandable project rows, skill pins that highlight
// where each skill was used, and the nav rule that appears on scroll.
(function () {
  'use strict';

  // Expand / collapse project rows. The whole header is clickable; the title is the
  // keyboard-focusable button, and links inside the header open normally.
  document.querySelectorAll('.row-head').forEach(function (head) {
    var btn = head.querySelector('.row-title');
    head.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      var row = head.closest('.row');
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      row.classList.toggle('is-open', !open);
      if (open) {
        var v = row.querySelector('video');
        if (v) v.pause();
      }
    });
  });

  // Open a row when the page is visited with its id in the URL (e.g. #cinematch)
  function openFromHash() {
    var id = location.hash.slice(1);
    if (!id) return;
    var row = document.getElementById(id);
    if (row && row.classList.contains('row') && !row.classList.contains('is-open')) {
      row.querySelector('.row-title').click();
    }
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // "Demo video" links open the project and play its video in place
  document.querySelectorAll('.play-demo').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var video = document.getElementById(link.dataset.target);
      if (!video) return;
      e.preventDefault();
      var row = video.closest('.row');
      if (!row.classList.contains('is-open')) row.querySelector('.row-title').click();
      setTimeout(function () {
        video.scrollIntoView({ behavior: 'smooth', block: 'center' });
        video.play().catch(function () {});
      }, 350);
    });
  });

  // Skill pins
  var pins = Array.prototype.slice.call(document.querySelectorAll('.pin'));
  var hint = document.getElementById('chip-hint');
  var jump = document.getElementById('chip-jump');
  var clear = document.getElementById('chip-clear');
  var groups = [
    document.querySelector('.rows'),
    document.querySelector('.timeline'),
    document.querySelector('.smaller-list')
  ];
  var defaultHint = hint.textContent;

  function items() {
    return document.querySelectorAll('.row, .job, .smaller-list li');
  }

  function select(skill) {
    var projects = 0, jobs = 0;
    pins.forEach(function (p) {
      p.setAttribute('aria-pressed', String(p.dataset.skill === skill));
    });
    items().forEach(function (el) {
      var on = !!skill && (' ' + (el.dataset.skills || '') + ' ').indexOf(' ' + skill + ' ') !== -1;
      el.classList.toggle('is-match', on);
      if (on && el.matches('.row, .smaller-list li')) projects++;
      if (on && el.matches('.job')) jobs++;
    });
    groups.forEach(function (g) { if (g) g.classList.toggle('is-filtered', !!skill); });

    if (!skill) {
      hint.textContent = defaultHint;
      jump.hidden = true;
      clear.hidden = true;
      return;
    }
    var label = pins.filter(function (p) { return p.dataset.skill === skill; })[0]
      .querySelector('.pin-label').textContent;
    var parts = [];
    if (projects) parts.push(projects + (projects === 1 ? ' project' : ' projects'));
    if (jobs) parts.push(jobs + (jobs === 1 ? ' job' : ' jobs'));
    hint.innerHTML = '';
    var b = document.createElement('strong');
    b.textContent = label;
    hint.appendChild(b);
    hint.appendChild(document.createTextNode(' shows up in ' + parts.join(' and ') + ' below.'));
    jump.hidden = false;
    clear.hidden = false;
  }

  pins.forEach(function (p, i) {
    p.querySelector('.lead').style.setProperty('--i', i);
    p.addEventListener('click', function () {
      select(p.getAttribute('aria-pressed') === 'true' ? null : p.dataset.skill);
    });
  });
  clear.addEventListener('click', function () { select(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !clear.hidden) select(null);
  });

  // Power-up sweep on load, once
  var chip = document.querySelector('.chip');
  chip.classList.add('is-booting');
  setTimeout(function () { chip.classList.remove('is-booting'); }, 2400);

  // Hairline under the nav once the page scrolls
  var nav = document.getElementById('nav');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
