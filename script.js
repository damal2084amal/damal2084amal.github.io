(() => {
  'use strict';

  document.documentElement.classList.add('js-enabled');

  // Close mobile <details> menu when a navigation link is clicked
  const mobileNav = document.querySelector('.mobile-nav');
  if (mobileNav) {
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.removeAttribute('open');
      });
    });
  }

  // Expand / collapse all client project cards
  const toggleAllBtn = document.getElementById('toggle-all-projects');
  const projectCards = Array.from(document.querySelectorAll('.serp-project'));

  if (toggleAllBtn && projectCards.length > 0) {
    const syncToggleLabel = () => {
      const allOpen = projectCards.every((card) => card.open);
      toggleAllBtn.textContent = allOpen ? 'Collapse all 9 projects' : 'Expand all 9 projects';
      toggleAllBtn.setAttribute('aria-expanded', String(allOpen));
    };

    toggleAllBtn.addEventListener('click', () => {
      const shouldOpen = !projectCards.every((card) => card.open);
      projectCards.forEach((card) => {
        card.open = shouldOpen;
      });
      syncToggleLabel();
    });

    projectCards.forEach((card) => {
      card.addEventListener('toggle', syncToggleLabel);
    });
  }

  // Print button on Resume page
  const printBtn = document.getElementById('print-resume');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Copy email button in Contact section
  const copyBtn = document.getElementById('copy-email');
  const copyStatus = document.getElementById('copy-status');
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'damal2084@gmail.com';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement('textarea');
          temp.value = email;
          temp.setAttribute('readonly', '');
          temp.style.position = 'absolute';
          temp.style.left = '-9999px';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        copyStatus.textContent = 'Email copied: ' + email;
        window.setTimeout(() => {
          copyStatus.textContent = '';
        }, 3200);
      } catch (_err) {
        copyStatus.textContent = 'Please copy ' + email + ' manually.';
      }
    });
  }

  // Measure an email enquiry click, not a submitted lead.
  // Do not include email addresses, message contents or other personal data.
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="mailto:"]') : null;
    if (link && typeof window.gtag === 'function') {
      window.gtag('event', 'seo_enquiry_click', {
        page_path: window.location.pathname
      });
    }
  });
})();
