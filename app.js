(() => {
  const menu = document.querySelector('.menu');
  const toggle = menu.querySelector('summary');
  menu.addEventListener('click', e => {
    if (e.target.closest('.small-nav a')) menu.open = false;
  });
  document.addEventListener('click', e => {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      toggle.focus();
    }
  });
  const container = document.querySelector('.scene-chooser');
  const buttons = Array.from(container.querySelectorAll('button'));
  const images = Array.from(document.querySelectorAll('.hero-scenes .scene'));
  const caption = document.querySelector('.hero-place span');
  const labels = ['לילה סביב המדורה', 'סווטלודג׳ במדבר', 'מחנה בין הגבעות'];
  let requested = 0;
  async function activate(index) {
    requested = index;
    const picture = images[index];
    if (picture.dataset.src) {
      picture.src = picture.dataset.src;
      delete picture.dataset.src;
    }
    try { await picture.decode(); } catch { if (!picture.naturalWidth) return; }
    if (requested !== index) return;
    images.forEach((img,i) => img.classList.toggle('current', i === index));
    buttons.forEach((btn,i) => btn.setAttribute('aria-pressed', String(i === index)));
    caption.textContent = labels[index];
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => activate(i)));
  container.hidden = false;
})();

(() => {
  const meetings = document.getElementById('meetings');
  if (!meetings) return;

  const dial = meetings.querySelector('.lp-meeting-dialog');
  const more = meetings.querySelector('.lp-meetings-more');
  const extra = meetings.querySelectorAll('[data-additional]');
  const close = meetings.querySelector('.lp-meeting-close');
  let trigger;
  let backdropPressed = false;

  extra.forEach(item => { item.hidden = true; });
  more.hidden = false;
  more.addEventListener('click', () => {
    const showAll = more.getAttribute('aria-expanded') !== 'true';
    extra.forEach(item => { item.hidden = !showAll; });
    more.setAttribute('aria-expanded', String(showAll));
    more.querySelector('span').textContent = showAll ? 'להציג פחות' : 'לכל המפגשים';
    if (showAll) extra[0].querySelector('a').focus();
  });

  if (typeof dial.showModal !== 'function') return;
  meetings.querySelectorAll('.lp-meeting-open').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const card = link.closest('.lp-meeting');
      const photo = link.querySelector('img').cloneNode();
      photo.loading = 'eager';
      dial.querySelector('.lp-meeting-dialog-photo').replaceChildren(photo);
      dial.querySelector('.lp-meetings-kicker').textContent = card.dataset.kind;
      dial.querySelector('h2').textContent = link.querySelector('h3').textContent;
      dial.querySelector('.lp-meeting-story').replaceChildren(card.querySelector('template').content.cloneNode(true));
      dial.querySelector('.lp-meeting-contact').href = link.dataset.contact;
      trigger = link;
      dial.showModal();
    });
  });
  close.addEventListener('click', () => dial.close());
  dial.addEventListener('pointerdown', event => { backdropPressed = event.target === dial; });
  dial.addEventListener('click', event => {
    if (backdropPressed && event.target === dial) dial.close();
    backdropPressed = false;
  });
  dial.addEventListener('close', () => {
    if (trigger) trigger.focus({ preventScroll: true });
    trigger = undefined;
    backdropPressed = false;
  });
})();

(() => {
  const gallery = document.querySelector('[data-lp-gallery]');
  const dialog = document.querySelector('.lp-lightbox');
  if (!gallery || !dialog || typeof dialog.showModal !== 'function') return;

  const tiles = Array.from(gallery.querySelectorAll('.lp-gallery-tile'));
  const photo = dialog.querySelector('.lp-lightbox-photo');
  const caption = dialog.querySelector('.lp-lightbox-caption');
  const position = dialog.querySelector('.lp-lightbox-position');
  let current = 0;
  let trigger = null;
  let touchOrigin = null;

  function display(index) {
    current = (index + tiles.length) % tiles.length;
    const tile = tiles[current];
    photo.src = tile.href;
    photo.alt = tile.querySelector('img').alt;
    caption.textContent = tile.dataset.caption;
    position.textContent = (current + 1) + ' מתוך ' + tiles.length;
  }

  gallery.addEventListener('click', event => {
    const tile = event.target.closest('.lp-gallery-tile');
    if (!tile || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = tile;
    display(tiles.indexOf(tile));
    dialog.showModal();
  });

  dialog.querySelector('.lp-lightbox-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.lp-gallery-back').addEventListener('click', () => display(current - 1));
  dialog.querySelector('.lp-gallery-next').addEventListener('click', () => display(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    display(current + (event.key === 'ArrowLeft' ? 1 : -1));
  });
  photo.addEventListener('touchstart', event => {
    touchOrigin = event.touches.length === 1 ? event.changedTouches[0] : null;
  }, {passive: true});
  photo.addEventListener('touchend', event => {
    if (!touchOrigin) return;
    const dx = event.changedTouches[0].clientX - touchOrigin.clientX;
    const dy = event.changedTouches[0].clientY - touchOrigin.clientY;
    touchOrigin = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
      display(current + (dx > 0 ? 1 : -1));
    }
  }, {passive: true});
  photo.addEventListener('touchcancel', () => { touchOrigin = null; }, {passive: true});
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    touchOrigin = null;
    if (trigger) trigger.focus({ preventScroll: true });
  });
})();
