document.getElementById('activate').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const steveUrl = chrome.runtime.getURL('frustrated-4201046_1280.jpg');

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (steveUrl) => {
      const imageExtensions = /\.(jpg|jpeg|png|gif|webp|svg|avif|bmp|ico|tiff?)(\?|$|#)/i;

      function hasImageUrl(str) {
        return str && imageExtensions.test(str);
      }

      function steveifyElement(el) {
        if (el.dataset?.stevified) return;

        let changed = false;

        // Always replace <img> tags regardless of URL format
        if (el.tagName === 'IMG') {
          if (el.src && el.src !== steveUrl) {
            el.src = steveUrl;
            changed = true;
          }
          if (el.srcset) {
            el.srcset = '';
            changed = true;
          }
        }

        // Always replace <source> inside <picture>
        if (el.tagName === 'SOURCE' && el.closest('picture')) {
          if (el.srcset) {
            el.srcset = steveUrl;
            changed = true;
          }
        }

        // Always replace SVG <image> elements
        if (el.tagName === 'IMAGE') {
          const href = el.getAttribute('href') || el.getAttribute('xlink:href');
          if (href && href !== steveUrl) {
            el.setAttribute('href', steveUrl);
            el.removeAttribute('xlink:href');
            changed = true;
          }
        }

        // Always replace video posters
        if (el.tagName === 'VIDEO' && el.poster && el.poster !== steveUrl) {
          el.poster = steveUrl;
          changed = true;
        }

        // For other elements, check for image URLs by extension
        if (el.src && hasImageUrl(el.src) && el.src !== steveUrl) {
          el.src = steveUrl;
          changed = true;
        }

        if (el.srcset && hasImageUrl(el.srcset)) {
          el.srcset = steveUrl;
          changed = true;
        }

        // Check common data attributes used for lazy loading
        const dataAttrs = ['data-src', 'data-lazy-src', 'data-original', 'data-srcset',
                          'data-lazy-srcset', 'data-bg', 'data-background', 'data-image',
                          'data-poster', 'data-thumb', 'data-full', 'data-lazy', 'data-url'];
        dataAttrs.forEach(attr => {
          const val = el.getAttribute(attr);
          if (val && (hasImageUrl(val) || el.tagName === 'IMG') && val !== steveUrl) {
            el.setAttribute(attr, steveUrl);
            changed = true;
          }
        });

        // Check inline style for background images
        const inlineStyle = el.getAttribute('style');
        if (inlineStyle && /url\s*\(/i.test(inlineStyle) && !inlineStyle.includes(steveUrl)) {
          el.setAttribute('style', inlineStyle.replace(/url\s*\([^)]+\)/gi, `url("${steveUrl}")`));
          changed = true;
        }

        // Check computed background-image
        const bg = getComputedStyle(el).backgroundImage;
        if (bg && bg !== 'none' && bg.includes('url(') && !bg.includes(steveUrl)) {
          el.style.backgroundImage = `url("${steveUrl}")`;
          changed = true;
        }

        if (changed) {
          el.dataset.stevified = 'true';
        }
      }

      function steveifyAll() {
        document.querySelectorAll('*').forEach(steveifyElement);
      }

      // Initial replacement
      steveifyAll();

      // Watch for new elements being added
      const observer = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === 1) {
              steveifyElement(node);
              node.querySelectorAll?.('*').forEach(steveifyElement);
            }
          });
        });
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    },
    args: [steveUrl]
  });

  window.close();
});
