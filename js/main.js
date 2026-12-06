/* ==========================================================================
   Sidharth Mudgal — Minimal Progressive Enhancement
   Theme switching, XOR-gated contact reveal/copy, and BibTeX drawers.
   ========================================================================== */

(function () {
  'use strict';

  var ALLOWED_THEMES = ['light', 'dark'];
  var root = document.documentElement;
  var themeToggleBtn = document.getElementById('theme-toggle');
  var themeLabel = document.getElementById('theme-label');

  function getSystemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function getSavedTheme() {
    try {
      var stored = window.localStorage.getItem('sm_theme');
      if (stored && ALLOWED_THEMES.indexOf(stored) !== -1) {
        return stored;
      }
    } catch (_) {
      // Ignore storage errors in strict privacy modes
    }
    return null;
  }

  function getEffectiveTheme() {
    var explicit = root.getAttribute('data-theme');
    if (explicit && ALLOWED_THEMES.indexOf(explicit) !== -1) {
      return explicit;
    }
    return getSystemTheme();
  }

  function applyTheme(theme, persist) {
    if (ALLOWED_THEMES.indexOf(theme) === -1) {
      return;
    }
    root.setAttribute('data-theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Light' : 'Dark';
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to warm paper light theme' : 'Switch to dark theme'
      );
    }
    if (persist) {
      try {
        window.localStorage.setItem('sm_theme', theme);
      } catch (_) {
        // Ignore storage errors
      }
    }
  }

  var initialSaved = getSavedTheme();
  if (initialSaved) {
    applyTheme(initialSaved, false);
  } else if (themeLabel) {
    themeLabel.textContent = getSystemTheme() === 'dark' ? 'Light' : 'Dark';
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      var nextTheme = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });
  }

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) {
      mq.addEventListener('change', function () {
        if (!getSavedTheme() && themeLabel) {
          themeLabel.textContent = getSystemTheme() === 'dark' ? 'Light' : 'Dark';
        }
      });
    }
  }

  function copyWithFeedback(button, textToCopy, idleText) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      return;
    }
    navigator.clipboard.writeText(textToCopy).then(function () {
      button.textContent = 'Copied';
      button.setAttribute('data-copied', 'true');
      window.setTimeout(function () {
        button.textContent = idleText;
        button.removeAttribute('data-copied');
      }, 1800);
    }).catch(function () {
      // Clipboard write declined or unavailable
    });
  }

  // XOR-masked payload decoded strictly upon explicit click
  function unpackContact() {
    var b = [33, 32, 9, 58, 32, 45, 33, 40, 59, 61, 33, 36, 60, 45, 46, 40, 37, 103, 42, 38, 36];
    var out = '';
    for (var i = 0; i < b.length; i++) {
      out += String.fromCharCode(b[i] ^ 73);
    }
    return out;
  }

  var revealBtn = document.getElementById('contact-reveal');
  var contactValue = document.getElementById('contact-value');
  var copyBtn = document.getElementById('contact-copy');

  if (revealBtn && contactValue) {
    revealBtn.addEventListener('click', function () {
      var val = unpackContact();
      contactValue.textContent = val;
      contactValue.removeAttribute('hidden');
      revealBtn.setAttribute('hidden', '');
      if (copyBtn) {
        copyBtn.removeAttribute('hidden');
        copyWithFeedback(copyBtn, val, 'Copy');
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      copyWithFeedback(copyBtn, unpackContact(), 'Copy');
    });
  }

  var bibButtons = document.querySelectorAll('[data-bibtex-toggle]');
  bibButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-bibtex-toggle');
      if (!targetId) {
        return;
      }
      var drawer = document.getElementById(targetId);
      if (!drawer) {
        return;
      }
      var isHidden = drawer.hasAttribute('hidden');
      if (isHidden) {
        drawer.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        drawer.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  var copyBibButtons = document.querySelectorAll('[data-copy-bibtex]');
  copyBibButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var preId = btn.getAttribute('data-copy-bibtex');
      if (!preId) {
        return;
      }
      var pre = document.getElementById(preId);
      if (pre && pre.textContent) {
        copyWithFeedback(btn, pre.textContent.trim(), 'Copy');
      }
    });
  });
})();
