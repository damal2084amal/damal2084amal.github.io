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

  // Hero "search results page comes alive" animation
  const stage = document.querySelector('.serp-stage');
  const queryEl = document.getElementById('search-query');
  const listEl = document.getElementById('serp-list');
  const amalCard = document.getElementById('amal-card');
  const rankNumEl = document.getElementById('amal-rank-num');
  const statusEl = document.getElementById('serp-status');
  const announcerEl = document.getElementById('serp-announcer');
  const replayBtn = document.getElementById('replay-serp');

  if (!stage || !queryEl || !listEl || !amalCard || !rankNumEl || !statusEl || !replayBtn) {
    return;
  }

  const TARGET_QUERY = 'SEO specialist in Kochi';
  const skeletons = Array.from(listEl.querySelectorAll('.serp-skeleton'));
  const GAP = 6;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let timers = [];
  let isPlaying = false;

  const clearTimers = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  };

  const schedule = (fn, delay) => {
    const id = window.setTimeout(fn, delay);
    timers.push(id);
  };

  const getOrder = (amalIndex) => {
    const order = [...skeletons];
    order.splice(amalIndex, 0, amalCard);
    return order;
  };

  const layoutPositions = (amalIndex, skipTransition) => {
    const order = getOrder(amalIndex);
    let y = 0;

    if (skipTransition) {
      order.forEach((el) => {
        el.style.transition = 'none';
      });
    }

    order.forEach((el, idx) => {
      el.style.transform = `translateY(${y}px)`;
      el.dataset.slot = String(idx);
      if (el !== amalCard) {
        const badge = el.querySelector('.skel-rank');
        if (badge) {
          badge.textContent = String(idx + 1);
        }
      }
      y += el.offsetHeight + GAP;
    });

    listEl.style.height = `${Math.max(0, y - GAP)}px`;

    if (skipTransition) {
      // Force layout before re-enabling transitions
      void listEl.offsetHeight;
      order.forEach((el) => {
        el.style.transition = '';
      });
    }
  };

  const resetToStaticTop = () => {
    clearTimers();
    isPlaying = false;
    stage.classList.remove('is-typing', 'is-climbing', 'is-pre-reveal');
    listEl.classList.remove('is-positioned');
    listEl.style.height = '';
    queryEl.textContent = TARGET_QUERY;
    rankNumEl.textContent = '1';
    statusEl.textContent = 'Position #1';
    amalCard.classList.add('is-top');
    replayBtn.disabled = false;

    [amalCard, ...skeletons].forEach((el, idx) => {
      el.style.transform = '';
      el.style.transition = '';
      el.dataset.slot = String(idx);
      if (el !== amalCard) {
        const badge = el.querySelector('.skel-rank');
        if (badge) badge.textContent = String(idx + 1);
      }
    });
  };

  const playAnimation = (isReplay) => {
    if (reducedMotion) {
      resetToStaticTop();
      statusEl.textContent = 'Position #1 (reduced motion)';
      return;
    }

    clearTimers();
    isPlaying = true;
    replayBtn.disabled = true;
    stage.classList.add('is-typing', 'is-climbing', 'is-pre-reveal');
    amalCard.classList.remove('is-top');
    queryEl.textContent = '';
    rankNumEl.textContent = '10';
    statusEl.textContent = 'Searching…';

    // Lock container height and position Amal at #10 (index 9)
    listEl.classList.add('is-positioned');
    layoutPositions(9, true);

    // 1. Type "SEO specialist in Kochi"
    const charDelay = isReplay ? 34 : 40;
    for (let i = 1; i <= TARGET_QUERY.length; i += 1) {
      schedule(() => {
        queryEl.textContent = TARGET_QUERY.slice(0, i);
      }, i * charDelay);
    }

    const afterTyping = TARGET_QUERY.length * charDelay + 140;

    // 2. Reveal results with Amal starting at position #10
    schedule(() => {
      stage.classList.remove('is-typing', 'is-pre-reveal');
      statusEl.textContent = 'Ranking #10';
    }, afterTyping);

    // 3. Climb smoothly from position 10 -> 1
    const steps = [8, 7, 6, 5, 4, 3, 2, 1, 0];
    let elapsed = afterTyping + 360;

    steps.forEach((targetIndex, stepNo) => {
      const rank = targetIndex + 1;
      // Slight deceleration at the podium (#3 -> #2 -> #1) for dramatic punch
      const pace = rank <= 3 ? 250 : 185;
      if (stepNo > 0) elapsed += pace;

      schedule(() => {
        layoutPositions(targetIndex, false);
        rankNumEl.textContent = String(rank);
        if (rank === 1) {
          amalCard.classList.add('is-top');
          stage.classList.remove('is-climbing');
          statusEl.textContent = 'Position #1';
          if (announcerEl && isReplay) {
            announcerEl.textContent = 'Ranking animation finished. Amal Dev P G reached position 1.';
          }
          isPlaying = false;
          replayBtn.disabled = false;
        } else {
          statusEl.textContent = `Climbing… #${rank}`;
        }
      }, elapsed);
    });
  };

  replayBtn.addEventListener('click', () => {
    playAnimation(true);
  });

  // Recalculate heights cleanly on viewport resize if positioned mode is active
  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (listEl.classList.contains('is-positioned') && !isPlaying) {
        layoutPositions(0, true);
      }
    }, 120);
  });

  // Play once on initial load (unless user prefers reduced motion)
  if (reducedMotion) {
    resetToStaticTop();
  } else {
    playAnimation(false);
  }
})();
