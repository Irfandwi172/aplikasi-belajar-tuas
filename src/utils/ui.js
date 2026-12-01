import { playSfx } from './audio';

export function showChoiceAnim(cardEl, callback) {
  playSfx('click');
  if (cardEl) {
    cardEl.style.transform = 'scale(0.95)';
    setTimeout(() => {
      cardEl.style.transform = '';
      callback && callback();
    }, 140);
  } else callback && callback();
}

export function peekLook(cardEl) {
  if (!cardEl || !cardEl.parentElement) return;
  const siblings = Array.from(cardEl.parentElement.children);
  const idx = siblings.indexOf(cardEl);
  const wrapper = cardEl.closest('.peek-wrapper');
  if (!wrapper) return;
  wrapper.querySelectorAll('.peek-ava').forEach((a) => {
    a.classList.remove('look-left', 'look-right');
    if (idx === 0) a.classList.add('look-left');
    else if (idx === siblings.length - 1) a.classList.add('look-right');
  });
}

export function peekReset() {
  document.querySelectorAll('.peek-ava').forEach((a) => a.classList.remove('look-left', 'look-right'));
}
