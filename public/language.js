const preferredLanguage = navigator.languages?.[0] || navigator.language;
if (!/^ja(?:-|$)/i.test(preferredLanguage)) {
  document.documentElement.lang = 'en';
  for (const element of document.querySelectorAll('[data-en]')) {
    element.textContent = element.dataset.en;
  }
  for (const attribute of ['aria-label', 'placeholder']) {
    for (const element of document.querySelectorAll('[data-en-' + attribute + ']')) {
      element.setAttribute(attribute, element.getAttribute('data-en-' + attribute));
    }
  }
}
