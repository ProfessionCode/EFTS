window.missingCats = {
    setLanguage: language => { document.documentElement.lang = language; },
    attachSkipToMain: () => { document.querySelector('.skip').addEventListener('click', function(e) { e.preventDefault(); const targetId = this.getAttribute('href'); const targetElement = document.querySelector(targetId); if (targetElement) { targetElement.focus(); } });  }
};
