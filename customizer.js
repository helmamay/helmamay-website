// Keep the unframed sheet preview in sync with the quote form.
(function () {
  'use strict';
  const size = document.querySelector('#print-size, #printSize');
  const sheet = document.querySelector('.print-sheet');

  function updatePreview() {
    const aspect = size?.selectedOptions[0]?.dataset.sheet;
    if (aspect) {
      sheet.style.aspectRatio = aspect;
    } else {
      sheet.style.removeProperty('aspect-ratio');
    }
  }

  window.HelmamayCustomizer = { updatePreview };
  if (!size || !sheet) return;
  size.addEventListener('change', updatePreview);
  updatePreview();
}());
