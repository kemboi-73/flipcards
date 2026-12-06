/* ==========================================================================
   COMP 316 Flashcards - Application Logic
   Plain JavaScript (no frameworks) with:
   - 15 Starter COMP 316 Web Design Core cards
   - Server-side Gemini API card generation (/api/generate-cards)
   - 4 Physical Card Designs + 4 Colour Themes persisted in localStorage
   - Progress tracking, filters, keyboard shortcuts, Undo delete, JSON export
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Storage keys and starter deck (15 core COMP 316 topics) */
  const STORAGE_KEY = 'comp316_flashcards_v1';
  const PREFS_KEY = 'comp316_flashcards_prefs_v1';

  const STARTER_CARDS = [
    {
      id: 'starter-1',
      topic: 'Semantic HTML',
      question:
        'Why should you use semantic HTML elements like <header>, <nav>, <main>, <article>, and <footer> instead of generic <div> tags?',
      answer:
        'Semantic elements describe the meaning and role of content in the document. They improve screen-reader navigation, search engine understanding, and code readability without needing extra class names just to explain structure.',
      status: 'learning',
    },
    {
      id: 'starter-2',
      topic: 'CSS Box Model',
      question:
        'What are the four layers of the CSS box model from inside to outside, and what does `box-sizing: border-box` change?',
      answer:
        'From inside out: content, padding, border, and margin. By default, width and height apply only to the content box; `box-sizing: border-box` includes padding and border inside the declared width and height, making layouts much more predictable.',
      status: 'learning',
    },
    {
      id: 'starter-3',
      topic: 'Selectors & Specificity',
      question:
        'When two CSS rules target the same element, how does specificity decide which declaration wins?',
      answer:
        'Browsers compare selectors in order of weight: inline styles, then ID selectors (`#id`), then classes, attributes, and pseudo-classes (`.class`, `:hover`), and finally element and pseudo-element selectors (`p`, `::before`). If specificity ties, the later rule in the stylesheet wins.',
      status: 'learning',
    },
    {
      id: 'starter-4',
      topic: 'CSS Selectors',
      question:
        'What is the difference between a class selector (`.card`), an ID selector (`#hero`), and a descendant selector (`nav a`)?',
      answer:
        'A class selector (`.card`) can be reused on many elements, an ID selector (`#hero`) targets one unique element on the page, and a descendant selector (`nav a`) matches any <a> element nested anywhere inside a <nav>.',
      status: 'learning',
    },
    {
      id: 'starter-5',
      topic: 'Flexbox',
      question:
        'In CSS Flexbox, what is the difference between `justify-content` and `align-items`?',
      answer:
        '`justify-content` distributes space and aligns flex items along the main axis (horizontal in a row, vertical in a column), while `align-items` aligns items along the perpendicular cross axis.',
      status: 'learning',
    },
    {
      id: 'starter-6',
      topic: 'CSS Grid',
      question:
        'When is CSS Grid a better choice than Flexbox, and what does the `fr` unit represent?',
      answer:
        'CSS Grid excels at two-dimensional layouts where you control both rows and columns at the same time (Flexbox is best for one-dimensional rows or columns). The `fr` unit represents a fraction of the available free space in the grid container.',
      status: 'learning',
    },
    {
      id: 'starter-7',
      topic: 'Media Queries',
      question:
        'What is a mobile-first media query strategy, and how is it written in CSS?',
      answer:
        'Mobile-first CSS writes base styles for small screens first, then progressively enhances the layout for wider screens using `@media (min-width: ...)` breakpoints. This keeps mobile styles lightweight and avoids overriding complex desktop rules.',
      status: 'learning',
    },
    {
      id: 'starter-8',
      topic: 'Viewport Meta Tag',
      question:
        'Why is <meta name="viewport" content="width=device-width, initial-scale=1.0"> essential for responsive web pages?',
      answer:
        'Without it, mobile browsers render the page as if it were a wide desktop screen and zoom it out, making text tiny and media queries misfire. Setting `width=device-width` matches the CSS viewport to the device screen width at a 1:1 scale.',
      status: 'learning',
    },
    {
      id: 'starter-9',
      topic: 'Accessibility · Alt Text',
      question:
        'How should you write `alt` attributes for informative images compared with purely decorative images?',
      answer:
        'Informative images need concise, descriptive `alt` text conveying the same information as the image (without writing "image of"). Purely decorative images should use an empty `alt=""` so screen readers skip them cleanly.',
      status: 'learning',
    },
    {
      id: 'starter-10',
      topic: 'Accessibility · Keyboard',
      question:
        'What makes a website usable with a keyboard alone, and why should you avoid setting `outline: none` without a replacement?',
      answer:
        'Use native interactive elements (<button>, <a href>, form controls) in a logical tab order, support Enter and Space activation, and keep a clear `:focus-visible` indicator. Removing focus outlines hides where keyboard users are on the page.',
      status: 'learning',
    },
    {
      id: 'starter-11',
      topic: 'Colour Contrast',
      question:
        'What are the WCAG AA minimum contrast ratios for normal text and large text, and why should state never rely on colour alone?',
      answer:
        'WCAG AA requires at least 4.5:1 contrast for normal body text and 3:1 for large text (18pt regular or 14pt bold). Pairing colour with text labels, icons, or borders ensures users with colour vision deficiency still understand every state.',
      status: 'learning',
    },
    {
      id: 'starter-12',
      topic: 'Typography',
      question:
        'What typography settings make body copy comfortable to read on the web?',
      answer:
        'Aim for at least `1rem` (16px) body text, a `line-height` between 1.5 and 1.7, and a readable line length (measure) of roughly 45 to 75 characters. Limit font families to one or two and use size and weight to establish a clear hierarchy.',
      status: 'learning',
    },
    {
      id: 'starter-13',
      topic: 'Layout Principles',
      question:
        'How do visual hierarchy, proximity, alignment, and white space work together in a web layout?',
      answer:
        'Visual hierarchy guides the eye to what matters most, proximity groups related items together, alignment creates order across sections, and generous white space reduces cognitive load so content feels calm and scannable.',
      status: 'learning',
    },
    {
      id: 'starter-14',
      topic: 'File Structure',
      question:
        'Why should a web project organise files into clear folders with lowercase names and relative paths?',
      answer:
        'Separating HTML, CSS, JavaScript, and media into consistent lowercase folders (avoiding spaces) prevents broken links on case-sensitive web servers, makes projects easier to maintain, and ensures relative paths like `./style.css` work anywhere the site is hosted.',
      status: 'learning',
    },
    {
      id: 'starter-15',
      topic: 'Image Formats',
      question:
        'When should you choose SVG, PNG, JPEG, or WebP for images on a website?',
      answer:
        'Use SVG for scalable icons and simple vector graphics, JPEG for photographs where small file size matters, PNG when lossless detail or sharp transparency is needed, and WebP as a modern default offering strong compression for both photos and transparency.',
      status: 'learning',
    },
  ];

  const VALID_THEMES = ['navy', 'forest', 'terracotta', 'charcoal'];
  const VALID_CARD_STYLES = ['index', 'pastel', 'blueprint', 'midnight'];

  /* 2. Application state */
  let cards = [];
  let activeFilter = 'all'; // 'all' | 'learning' | 'known'
  let currentIndex = 0;
  let isFlipped = false;
  let isGenerating = false;
  let lastDeleted = null;
  let feedbackTimer = null;

  let activeTheme = 'navy';
  let activeCardStyle = 'index';

  /* 3. DOM element references */
  const htmlEl = document.documentElement;
  const navGenerateBtn = document.getElementById('nav-generate-btn');

  const cardCounterEl = document.getElementById('card-counter');
  const progressPercentEl = document.getElementById('progress-percent');
  const progressSummaryEl = document.getElementById('progress-summary');
  const progressBarEl = document.getElementById('progress-bar');
  const progressFillEl = document.getElementById('progress-fill');

  const filterTabBtns = Array.from(document.querySelectorAll('.filter-tab'));
  const countAllEl = document.getElementById('count-all');
  const countLearningEl = document.getElementById('count-learning');
  const countKnownEl = document.getElementById('count-known');

  const deckStackEl = document.getElementById('deck-stack');
  const flashcardEl = document.getElementById('flashcard');
  const cardFrontEl = document.getElementById('card-front');
  const cardBackEl = document.getElementById('card-back');
  const frontIndexEl = document.getElementById('front-index');
  const backIndexEl = document.getElementById('back-index');
  const frontTopicEl = document.getElementById('front-topic');
  const backTopicEl = document.getElementById('back-topic');
  const frontStatusEl = document.getElementById('front-status');
  const backStatusEl = document.getElementById('back-status');
  const cardQuestionEl = document.getElementById('card-question');
  const cardAnswerEl = document.getElementById('card-answer');

  const emptyStateEl = document.getElementById('empty-state');
  const emptyStateTitleEl = document.getElementById('empty-state-title');
  const emptyStateTextEl = document.getElementById('empty-state-text');
  const emptyActionBtn = document.getElementById('empty-action-btn');

  const deckDotsNavEl = document.getElementById('deck-dots-nav');
  const deckDotsEl = document.getElementById('deck-dots');

  const learningBtn = document.getElementById('learning-btn');
  const knownBtn = document.getElementById('known-btn');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const shuffleBtn = document.getElementById('shuffle-btn');
  const deleteBtn = document.getElementById('delete-btn');

  const feedbackTextEl = document.getElementById('feedback-text');
  const undoBtn = document.getElementById('undo-btn');

  const cardStyleBtns = Array.from(document.querySelectorAll('.style-option'));
  const themeSwatchBtns = Array.from(document.querySelectorAll('.theme-swatch'));

  const generateSectionEl = document.getElementById('generate-section');
  const generateFormEl = document.getElementById('generate-form');
  const genTopicInputEl = document.getElementById('gen-topic-input');
  const genCountSelectEl = document.getElementById('gen-count-select');
  const genDifficultySelectEl = document.getElementById('gen-difficulty-select');
  const generateSubmitBtn = document.getElementById('generate-submit-btn');
  const generateBtnLabelEl = document.getElementById('generate-btn-label');
  const generateStatusEl = document.getElementById('generate-status');
  const generateErrorEl = document.getElementById('generate-error');

  const addCardPanelEl = document.getElementById('add-card-panel');
  const addCardFormEl = document.getElementById('add-card-form');
  const topicInputEl = document.getElementById('topic-input');
  const questionInputEl = document.getElementById('question-input');
  const answerInputEl = document.getElementById('answer-input');
  const formErrorEl = document.getElementById('form-error');

  const footerDeckStatsEl = document.getElementById('footer-deck-stats');
  const footerTopicBtns = Array.from(document.querySelectorAll('.footer-link-btn'));
  const exportDeckBtn = document.getElementById('export-deck-btn');
  const resetDeckBtn = document.getElementById('reset-deck-btn');

  /* 4. Persistence helpers (localStorage for deck and design preferences) */
  function cloneStarterCards() {
    return STARTER_CARDS.map((card) => ({ ...card }));
  }

  function loadPreferences() {
    try {
      const savedPrefs = window.localStorage.getItem(PREFS_KEY);
      if (savedPrefs) {
        const parsed = JSON.parse(savedPrefs);
        if (parsed && VALID_THEMES.includes(parsed.theme)) {
          activeTheme = parsed.theme;
        }
        if (parsed && VALID_CARD_STYLES.includes(parsed.cardStyle)) {
          activeCardStyle = parsed.cardStyle;
        }
      }
    } catch (_error) {
      // Fall back to default Oxford Navy & Ruled Index Card
    }
    applyVisualPreferences();
  }

  function savePreferences() {
    try {
      window.localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ theme: activeTheme, cardStyle: activeCardStyle })
      );
    } catch (_error) {
      // Ignore storage errors silently
    }
  }

  function applyVisualPreferences() {
    htmlEl.setAttribute('data-theme', activeTheme);
    htmlEl.setAttribute('data-card-style', activeCardStyle);

    cardStyleBtns.forEach((btn) => {
      const isSelected = btn.dataset.cardStyle === activeCardStyle;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    themeSwatchBtns.forEach((btn) => {
      const isSelected = btn.dataset.theme === activeTheme;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function loadState() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        cards = cloneStarterCards();
        currentIndex = 0;
        return;
      }

      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.cards)) {
        cards = parsed.cards
          .filter(
            (item) =>
              item &&
              typeof item.question === 'string' &&
              typeof item.answer === 'string' &&
              item.question.trim() !== '' &&
              item.answer.trim() !== ''
          )
          .map((item, idx) => ({
            id: typeof item.id === 'string' ? item.id : `card-${Date.now()}-${idx}`,
            topic:
              typeof item.topic === 'string' && item.topic.trim()
                ? item.topic.trim()
                : 'Web Design',
            question: item.question.trim(),
            answer: item.answer.trim(),
            status: item.status === 'known' ? 'known' : 'learning',
          }));

        const savedIndex = Number.isInteger(parsed.currentIndex) ? parsed.currentIndex : 0;
        currentIndex = cards.length > 0 ? Math.max(0, Math.min(savedIndex, cards.length - 1)) : 0;
        return;
      }
    } catch (_error) {
      // Fall back to starter deck safely
    }

    cards = cloneStarterCards();
    currentIndex = 0;
  }

  function saveState() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cards, currentIndex })
      );
    } catch (_error) {
      // Ignore storage quota or private-mode errors
    }
  }

  /* 5. Filtered deck helper */
  function getVisibleCards() {
    if (activeFilter === 'known') {
      return cards.filter((card) => card.status === 'known');
    }
    if (activeFilter === 'learning') {
      return cards.filter((card) => card.status !== 'known');
    }
    return cards;
  }

  /* 6. Safe inline code formatting for HTML tags & backtick properties */
  function renderCardText(container, text) {
    container.textContent = '';
    const tokenPattern = /(<\/?[a-z][a-z0-9-]*(?:\s+[^<>]+)?>|`[^`]+`)/gi;
    const parts = text.split(tokenPattern);

    parts.forEach((part) => {
      if (!part) return;
      if (part.startsWith('<') && part.endsWith('>')) {
        const codeEl = document.createElement('code');
        codeEl.textContent = part;
        container.appendChild(codeEl);
      } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        const codeEl = document.createElement('code');
        codeEl.textContent = part.slice(1, -1);
        container.appendChild(codeEl);
      } else {
        container.appendChild(document.createTextNode(part));
      }
    });
  }

  function triggerCardEntrance() {
    flashcardEl.classList.remove('is-entering');
    void flashcardEl.offsetWidth;
    flashcardEl.classList.add('is-entering');
  }

  /* 7. Inline feedback message helper */
  function showFeedback(message, options = {}) {
    const { showUndo = false, duration = 3500 } = options;

    if (feedbackTimer) {
      window.clearTimeout(feedbackTimer);
      feedbackTimer = null;
    }

    feedbackTextEl.textContent = message;
    undoBtn.hidden = !showUndo;

    if (message && duration > 0) {
      feedbackTimer = window.setTimeout(() => {
        feedbackTextEl.textContent = '';
        undoBtn.hidden = true;
        lastDeleted = null;
      }, duration);
    }
  }

  /* 8. Render clickable deck navigation dots */
  function renderDeckDots(visibleCards) {
    deckDotsEl.textContent = '';

    if (visibleCards.length <= 1) {
      deckDotsNavEl.hidden = true;
      return;
    }

    deckDotsNavEl.hidden = false;

    visibleCards.forEach((card, index) => {
      const dotBtn = document.createElement('button');
      dotBtn.type = 'button';
      dotBtn.className = 'deck-dot';
      if (card.status === 'known') dotBtn.classList.add('is-known');
      if (index === currentIndex) dotBtn.classList.add('is-current');

      dotBtn.setAttribute(
        'aria-label',
        `Go to card ${index + 1} of ${visibleCards.length}: ${card.topic}`
      );
      if (index === currentIndex) {
        dotBtn.setAttribute('aria-current', 'step');
      }

      dotBtn.addEventListener('click', () => {
        if (index === currentIndex) return;
        currentIndex = index;
        isFlipped = false;
        saveState();
        render();
        triggerCardEntrance();
      });

      deckDotsEl.appendChild(dotBtn);
    });
  }

  /* 9. Main UI render function */
  function render() {
    const totalAll = cards.length;
    const knownCount = cards.filter((card) => card.status === 'known').length;
    const learningCount = totalAll - knownCount;

    // Update hero progress bar, filter counts, and footer deck stats
    const percent = totalAll > 0 ? Math.round((knownCount / totalAll) * 100) : 0;
    progressPercentEl.textContent = `${percent}%`;
    progressSummaryEl.textContent = `${knownCount} known · ${learningCount} still learning`;
    progressBarEl.setAttribute('aria-valuenow', String(percent));
    progressFillEl.style.width = `${percent}%`;

    countAllEl.textContent = String(totalAll);
    countLearningEl.textContent = String(learningCount);
    countKnownEl.textContent = String(knownCount);
    footerDeckStatsEl.textContent = `${totalAll} ${totalAll === 1 ? 'card' : 'cards'} saved locally in this browser`;

    filterTabBtns.forEach((btn) => {
      const isActive = btn.dataset.filter === activeFilter;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    const visibleCards = getVisibleCards();
    const visibleTotal = visibleCards.length;

    if (visibleTotal === 0) {
      cardCounterEl.textContent = 'Card 0 of 0';
      deckStackEl.hidden = true;
      deckDotsNavEl.hidden = true;
      emptyStateEl.hidden = false;
      setControlsDisabled(true);

      if (totalAll === 0) {
        emptyStateTitleEl.textContent = 'No flashcards in this deck';
        emptyStateTextEl.textContent =
          'Generate fresh cards with Gemini below, write your own, or restore the 15 starter cards.';
        emptyActionBtn.textContent = 'Restore starter deck';
        emptyActionBtn.dataset.mode = 'restore';
      } else if (activeFilter === 'learning') {
        emptyStateTitleEl.textContent = 'Every card marked as known';
        emptyStateTextEl.textContent =
          'Great revision session. Switch to All to review the full deck or generate more cards below.';
        emptyActionBtn.textContent = 'Show all cards';
        emptyActionBtn.dataset.mode = 'show-all';
      } else {
        emptyStateTitleEl.textContent = 'No cards marked as known yet';
        emptyStateTextEl.textContent =
          'Flip through the deck and select "Got it" on cards you feel confident about.';
        emptyActionBtn.textContent = 'Show all cards';
        emptyActionBtn.dataset.mode = 'show-all';
      }
      return;
    }

    deckStackEl.hidden = false;
    emptyStateEl.hidden = true;
    setControlsDisabled(false);

    if (currentIndex >= visibleTotal) currentIndex = visibleTotal - 1;
    if (currentIndex < 0) currentIndex = 0;

    deckStackEl.classList.toggle('is-single', visibleTotal <= 1);

    const currentCard = visibleCards[currentIndex];
    const isKnown = currentCard.status === 'known';

    // Update counter and padded index label
    cardCounterEl.textContent = `Card ${currentIndex + 1} of ${visibleTotal}`;
    const paddedNumber = String(currentIndex + 1).padStart(2, '0');
    frontIndexEl.textContent = paddedNumber;
    backIndexEl.textContent = paddedNumber;

    const topicLabel = currentCard.topic || 'Web Design';
    frontTopicEl.textContent = topicLabel;
    backTopicEl.textContent = topicLabel;

    const statusLabel = isKnown ? 'Known' : 'Still learning';
    frontStatusEl.textContent = statusLabel;
    backStatusEl.textContent = statusLabel;
    frontStatusEl.classList.toggle('is-known', isKnown);
    backStatusEl.classList.toggle('is-known', isKnown);

    renderCardText(cardQuestionEl, currentCard.question);
    renderCardText(cardAnswerEl, currentCard.answer);

    // Sync 3D flip state and ARIA accessibility properties
    flashcardEl.classList.toggle('is-flipped', isFlipped);
    flashcardEl.setAttribute('aria-pressed', String(isFlipped));
    cardFrontEl.setAttribute('aria-hidden', String(isFlipped));
    cardBackEl.setAttribute('aria-hidden', String(!isFlipped));
    flashcardEl.setAttribute(
      'aria-label',
      isFlipped
        ? `Answer: ${currentCard.answer}. Press Enter or Space to flip back to the question.`
        : `Question: ${currentCard.question}. Press Enter or Space to flip to the answer.`
    );

    knownBtn.setAttribute('aria-pressed', String(isKnown));
    learningBtn.setAttribute('aria-pressed', String(!isKnown));

    const disableNav = visibleTotal <= 1;
    prevBtn.disabled = disableNav;
    nextBtn.disabled = disableNav;
    shuffleBtn.disabled = totalAll <= 1;

    renderDeckDots(visibleCards);
  }

  function setControlsDisabled(disabled) {
    learningBtn.disabled = disabled;
    knownBtn.disabled = disabled;
    prevBtn.disabled = disabled;
    nextBtn.disabled = disabled;
    shuffleBtn.disabled = disabled;
    deleteBtn.disabled = disabled;
  }

  /* 10. Core flashcard & deck actions */
  function flipCard() {
    if (getVisibleCards().length === 0) return;
    flashcardEl.classList.remove('is-entering');
    isFlipped = !isFlipped;
    render();
  }

  function goToCard(nextIdx) {
    const visibleCards = getVisibleCards();
    if (visibleCards.length === 0) return;

    currentIndex = (nextIdx + visibleCards.length) % visibleCards.length;
    isFlipped = false;
    saveState();
    render();
    triggerCardEntrance();
  }

  function nextCard() {
    goToCard(currentIndex + 1);
  }

  function prevCard() {
    goToCard(currentIndex - 1);
  }

  function setFilter(nextFilter) {
    if (activeFilter === nextFilter) return;
    activeFilter = nextFilter;
    currentIndex = 0;
    isFlipped = false;
    render();
    triggerCardEntrance();
  }

  function setCardStatus(status) {
    const visibleCards = getVisibleCards();
    if (visibleCards.length === 0) return;

    const targetCard = visibleCards[currentIndex];
    targetCard.status = status;
    if (activeFilter !== 'all') {
      isFlipped = false;
    }

    saveState();
    render();
    showFeedback(status === 'known' ? 'Marked as known.' : 'Marked as still learning.', {
      duration: 2200,
    });
  }

  function shuffleDeck() {
    if (cards.length <= 1) return;

    const visibleBefore = getVisibleCards();
    const currentId = visibleBefore[currentIndex] ? visibleBefore[currentIndex].id : null;

    // Fisher-Yates shuffle
    const shuffled = [...cards];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    cards = shuffled;
    const visibleAfter = getVisibleCards();
    if (currentId && visibleAfter.length > 1 && visibleAfter[0].id === currentId) {
      const idx0 = cards.findIndex((c) => c.id === visibleAfter[0].id);
      const idx1 = cards.findIndex((c) => c.id === visibleAfter[1].id);
      if (idx0 !== -1 && idx1 !== -1) {
        [cards[idx0], cards[idx1]] = [cards[idx1], cards[idx0]];
      }
    }

    currentIndex = 0;
    isFlipped = false;
    saveState();
    render();
    triggerCardEntrance();
    showFeedback('Deck shuffled.', { duration: 2400 });
  }

  function deleteCurrentCard() {
    const visibleCards = getVisibleCards();
    if (visibleCards.length === 0) return;

    const targetCard = visibleCards[currentIndex];
    const masterIndex = cards.findIndex((c) => c.id === targetCard.id);
    if (masterIndex === -1) return;

    lastDeleted = { card: targetCard, index: masterIndex };
    cards.splice(masterIndex, 1);

    const updatedVisible = getVisibleCards();
    if (currentIndex >= updatedVisible.length && updatedVisible.length > 0) {
      currentIndex = updatedVisible.length - 1;
    }

    isFlipped = false;
    saveState();
    render();
    showFeedback('Card deleted.', { showUndo: true, duration: 6000 });
  }

  function undoDelete() {
    if (!lastDeleted) return;

    const restoreIndex = Math.min(lastDeleted.index, cards.length);
    cards.splice(restoreIndex, 0, lastDeleted.card);

    activeFilter = 'all';
    currentIndex = restoreIndex;
    isFlipped = false;
    lastDeleted = null;

    saveState();
    render();
    triggerCardEntrance();
    showFeedback('Card restored.', { duration: 2400 });
  }

  function restoreStarterDeck() {
    cards = cloneStarterCards();
    activeFilter = 'all';
    currentIndex = 0;
    isFlipped = false;
    lastDeleted = null;
    saveState();
    render();
    triggerCardEntrance();
    showFeedback('Starter deck restored (15 cards).', { duration: 2800 });
  }

  function exportDeckJson() {
    const blob = new Blob([JSON.stringify(cards, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'comp316-flashcards.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showFeedback(`Exported ${cards.length} flashcards as JSON.`, { duration: 2600 });
  }

  /* 11. Generate More Flashcards via Server-Side Gemini API */
  async function handleGenerateCards(event) {
    event.preventDefault();
    if (isGenerating) return;

    const topic = genTopicInputEl.value.trim() || 'All COMP 316 Core Topics';
    const count = Number.parseInt(genCountSelectEl.value, 10) || 5;
    const difficulty = genDifficultySelectEl.value || 'Core Exam';

    isGenerating = true;
    generateErrorEl.hidden = true;
    generateErrorEl.textContent = '';
    generateSubmitBtn.disabled = true;
    generateSubmitBtn.classList.add('is-loading');
    generateBtnLabelEl.textContent = `Generating ${count} cards...`;
    generateStatusEl.textContent = 'Asking Gemini for fresh COMP 316 revision cards...';

    try {
      const response = await fetch('/api/generate-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          count,
          difficulty,
          existingQuestions: cards.map((card) => card.question),
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || 'Could not generate flashcards right now.');
      }

      if (!Array.isArray(payload.cards) || payload.cards.length === 0) {
        throw new Error('No flashcards were returned. Please try again.');
      }

      const startIndex = cards.length;
      const timestamp = Date.now();
      const newCards = payload.cards.map((item, idx) => ({
        id: `gemini-${timestamp}-${idx}`,
        topic: item.topic || topic,
        question: item.question,
        answer: item.answer,
        status: 'learning',
      }));

      cards.push(...newCards);
      activeFilter = 'all';
      currentIndex = startIndex;
      isFlipped = false;

      saveState();
      render();
      triggerCardEntrance();

      generateStatusEl.textContent = `Added ${newCards.length} new cards to your deck.`;
      showFeedback(`Generated ${newCards.length} new flashcards — now viewing the first new card.`, {
        duration: 4200,
      });

      // Smoothly bring the newly generated flashcard into view
      deckStackEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to generate flashcards. Please try again.';
      generateErrorEl.textContent = message;
      generateErrorEl.hidden = false;
      generateStatusEl.textContent = 'Generation did not complete.';
    } finally {
      isGenerating = false;
      generateSubmitBtn.disabled = false;
      generateSubmitBtn.classList.remove('is-loading');
      generateBtnLabelEl.textContent = 'Generate More Cards';
    }
  }

  /* 12. Manual "Add a new card" submission */
  function handleAddCard(event) {
    event.preventDefault();

    const topic = topicInputEl.value.trim() || 'Custom';
    const question = questionInputEl.value.trim();
    const answer = answerInputEl.value.trim();

    if (!question || !answer) {
      formErrorEl.textContent = 'Please enter both a question and an answer before adding a card.';
      formErrorEl.hidden = false;
      if (!question) {
        questionInputEl.focus();
      } else {
        answerInputEl.focus();
      }
      return;
    }

    formErrorEl.hidden = true;
    formErrorEl.textContent = '';

    cards.push({
      id: `custom-${Date.now()}`,
      topic,
      question,
      answer,
      status: 'learning',
    });

    activeFilter = 'all';
    currentIndex = cards.length - 1;
    isFlipped = false;
    saveState();
    render();
    triggerCardEntrance();

    addCardFormEl.reset();
    addCardPanelEl.open = false;
    showFeedback(`Added card ${cards.length} of ${cards.length}.`, { duration: 2800 });
    flashcardEl.focus();
  }

  /* 13. Event listeners */
  navGenerateBtn.addEventListener('click', () => {
    generateSectionEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => genTopicInputEl.focus(), 250);
  });

  flashcardEl.addEventListener('click', flipCard);

  flashcardEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      flipCard();
    }
  });

  filterTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter || 'all'));
  });

  cardStyleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const style = btn.dataset.cardStyle;
      if (!style || !VALID_CARD_STYLES.includes(style)) return;
      activeCardStyle = style;
      applyVisualPreferences();
      savePreferences();
    });
  });

  themeSwatchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      if (!theme || !VALID_THEMES.includes(theme)) return;
      activeTheme = theme;
      applyVisualPreferences();
      savePreferences();
    });
  });

  footerTopicBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenTopic = btn.dataset.quickTopic || '';
      genTopicInputEl.value = chosenTopic;
      generateSectionEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      genTopicInputEl.focus();
    });
  });

  learningBtn.addEventListener('click', () => setCardStatus('learning'));
  knownBtn.addEventListener('click', () => setCardStatus('known'));
  prevBtn.addEventListener('click', prevCard);
  nextBtn.addEventListener('click', nextCard);
  shuffleBtn.addEventListener('click', shuffleDeck);
  deleteBtn.addEventListener('click', deleteCurrentCard);
  undoBtn.addEventListener('click', undoDelete);
  exportDeckBtn.addEventListener('click', exportDeckJson);
  resetDeckBtn.addEventListener('click', restoreStarterDeck);

  emptyActionBtn.addEventListener('click', () => {
    if (emptyActionBtn.dataset.mode === 'show-all') {
      setFilter('all');
    } else {
      restoreStarterDeck();
    }
  });

  generateFormEl.addEventListener('submit', handleGenerateCards);
  addCardFormEl.addEventListener('submit', handleAddCard);
  addCardFormEl.addEventListener('reset', () => {
    formErrorEl.hidden = true;
    formErrorEl.textContent = '';
  });

  // Global keyboard shortcuts (disabled while typing in inputs, textareas, or selects)
  document.addEventListener('keydown', (event) => {
    const activeEl = document.activeElement;
    const isTypingField =
      activeEl &&
      (activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.tagName === 'SELECT' ||
        activeEl.isContentEditable);

    if (isTypingField || event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      nextCard();
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prevCard();
      return;
    }

    if (event.key === 'g' || event.key === 'G') {
      event.preventDefault();
      setCardStatus('known');
      return;
    }

    if (event.key === 'l' || event.key === 'L') {
      event.preventDefault();
      setCardStatus('learning');
      return;
    }

    const isOtherInteractive =
      activeEl &&
      activeEl !== flashcardEl &&
      (activeEl.tagName === 'BUTTON' ||
        activeEl.tagName === 'A' ||
        activeEl.tagName === 'SUMMARY');

    if (!isOtherInteractive && (event.key === ' ' || event.key === 'Enter')) {
      if (activeEl !== flashcardEl) {
        event.preventDefault();
        flipCard();
      }
    }
  });

  /* 14. Initialise app on load */
  loadPreferences();
  loadState();
  render();
})();
