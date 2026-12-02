// Keep the unframed sheet preview in sync with the quote form.
(function () {
  'use strict';
  const size = document.querySelector('#print-size, #printSize');
  const sheet = document.querySelector('.print-sheet');
  const form = size?.form;
  const borderOptions = Array.from(form?.querySelectorAll('[data-border]') ?? []);
  const standardPrint = borderOptions.find(option => option.dataset.border === '0');
  const finishNote = document.querySelector('#print-finish-note');

  function updatePreview() {
    if (!form || !sheet) return;
    const aspect = size.selectedOptions[0]?.dataset.sheet;
    const [width, height] = (aspect || '16 / 20').split('/').map(Number);
    const smallSheet = width === 8 && height === 10;
    for (const option of borderOptions) {
      const unavailable = smallSheet && Number(option.dataset.border) > 1;
      if (unavailable && option.checked && standardPrint) standardPrint.checked = true;
      option.disabled = unavailable;
      option.closest('label').style.display = unavailable ? 'none' : '';
    }
    const border = Number(borderOptions.find(option => option.checked && !option.disabled)?.dataset.border || 0);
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
