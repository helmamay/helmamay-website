// Keep the unframed sheet preview in sync with the quote form.
(function () {
  'use strict';
  const size = document.querySelector('#print-size, #printSize');
  const sheet = document.querySelector('.print-sheet');
  const form = size?.form;
  const finishNote = document.querySelector('#print-finish-note');

  function updatePreview() {
    if (!form || !sheet) return;
    const aspect = size.selectedOptions[0]?.dataset.sheet;
    const [width, height] = (aspect || '16 / 20').split('/').map(Number);
    const border = Number(form.querySelector('[data-border]:checked')?.dataset.border || 0);
    sheet.style.aspectRatio = width + ' / ' + height;
    sheet.style.setProperty('--border-x', (100 * border / width) + '%');
    sheet.style.setProperty('--border-y', (100 * border / height) + '%');
    if (finishNote) {
      const placement = border
        ? 'The image is centered with at least ' + border + (border === 1 ? ' inch' : ' inches') + ' of white paper on each side.'
        : 'Margins can vary to preserve the full image.';
      const sizeNote = aspect ? 'The selected size is the full sheet.' : 'Custom size preview shown on a 16 × 20-inch sheet for reference.';
      finishNote.textContent = sizeNote + ' ' + placement;
    }
  }

  window.HelmamayCustomizer = { updatePreview };
  if (!form || !sheet) return;
  form.addEventListener('change', event => {
    if (event.target === size || event.target.matches('[data-border]')) updatePreview();
  });
  form.addEventListener('reset', () => setTimeout(updatePreview, 0));
  updatePreview();
}());
