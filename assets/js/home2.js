/**
 * GLOWLY — HOME 2
 * Interactive ritual builder: pick one product per step, watch the bundle
 * price update, and unlock 15% off once all four steps are filled.
 */

const RITUAL_STEPS = [
  {
    key: 'cleanse',
    label: 'Cleanse',
    icon: 'ph-drop',
    options: [
      { name: 'Purifying Gel Cleanser', price: 24, note: 'Low-foam gel · 0.5% salicylic acid', best: 'Oily / combination' },
      { name: 'Oat Milk Cleansing Balm', price: 28, note: 'Melting balm · 3% colloidal oat', best: 'Dry / sensitive' }
    ]
  },
  {
    key: 'treat',
    label: 'Treat',
    icon: 'ph-sparkle',
    options: [
      { name: '10% Niacinamide Clarity Serum', price: 32, note: 'Evens tone · controls oil', best: 'Breakouts / dark spots' },
      { name: 'Dewy Hydrating Serum', price: 38, note: '2% hyaluronic acid · panthenol', best: 'Dryness / dullness' }
    ]
  },
  {
    key: 'moisturize',
    label: 'Moisturize',
    icon: 'ph-cloud',
    options: [
      { name: 'Weightless Gel Moisturizer', price: 36, note: 'Oil-free · sits under SPF', best: 'Oily / combination' },
      { name: 'Barrier Repair Cream', price: 42, note: '3% ceramide complex · cica', best: 'Dry / reactive' }
    ]
  },
  {
    key: 'protect',
    label: 'Protect',
    icon: 'ph-sun',
    options: [
      { name: 'Invisible Sunscreen SPF 50', price: 34, note: '12% zinc oxide · no white cast', best: 'Every skin type' },
      { name: 'Mineral Glow Fluid SPF 30', price: 30, note: 'Sheer tint · mineral filters only', best: 'Dry / sensitive' }
    ]
  }
];

const BUNDLE_DISCOUNT = 0.15;

document.addEventListener('DOMContentLoaded', () => {
  initReviewSlider();

  const builder = document.getElementById('ritualBuilder');
  if (!builder) return;

  // stepKey -> option index, or null when the step is skipped
  const picks = { cleanse: 0, treat: 1, moisturize: 1, protect: 0 };

  renderSteps(picks);
  updateSummary(picks);

  builder.addEventListener('click', e => {
    const option = e.target.closest('.ritual-option');
    if (!option) return;

    const { step, index } = option.dataset;
    const current = picks[step];
    // Clicking the selected option again skips that step
    picks[step] = current === Number(index) ? null : Number(index);

    renderSteps(picks);
    updateSummary(picks);
  });

  const reset = document.getElementById('ritualReset');
  if (reset) {
    reset.addEventListener('click', () => {
      Object.keys(picks).forEach(k => { picks[k] = null; });
      renderSteps(picks);
      updateSummary(picks);
    });
  }
});

// ==========================================
// TESTIMONIAL SLIDER
// `photo` drives both the large portrait and the avatar strip — the markup's
// initial src is replaced from here on load, so change the paths below.
// ==========================================
const REVIEWS = [
  {
    name: 'Priya N.',
    photo: 'assets/images/review-portrait-1.jpg',
    meta: 'Combination skin · Ritual: gel cleanser, niacinamide, gel cream',
    when: '6 weeks in',
    rating: 5,
    result: 'Fewer breakouts along the jawline',
    quote: 'I stopped switching products every fortnight and just followed the four steps. By week three the congestion around my jaw had calmed down, and my makeup finally sits flat instead of separating by lunchtime.'
  },
  {
    name: 'Daniel R.',
    photo: 'assets/images/review-portrait-2.jpg',
    meta: 'Oily skin · Ritual: gel cleanser, niacinamide, SPF 50',
    when: '3 months in',
    rating: 5,
    result: 'Shine under control by mid-afternoon',
    quote: 'I always assumed sunscreen would make me greasier, so I skipped it for years. The SPF 50 sits under nothing and disappears — it is genuinely the first one I have finished the bottle of.'
  },
  {
    name: 'Amelia K.',
    photo: 'assets/images/review-portrait-3.jpg',
    meta: 'Sensitive skin · Ritual: cleansing balm, hydrating serum, barrier cream',
    when: '2 months in',
    rating: 5,
    result: 'No stinging, no reactive flushing',
    quote: 'Reading the full ingredient list before buying was the selling point. Nothing here has set off my rosacea, and the barrier cream is the first moisturiser I have used that does not leave my cheeks hot afterwards.'
  },
  {
    name: 'Tomas L.',
    photo: 'assets/images/review-portrait-4.jpg',
    meta: 'Dry skin · Ritual: cleansing balm, hydrating serum, mineral SPF 30',
    when: '5 weeks in',
    rating: 4.5,
    result: 'Flaking around the nose gone',
    quote: 'Winter usually leaves me peeling by December. Applying the serum to damp skin — which the site actually explains — made more difference than any expensive cream I have tried before this.'
  }
];

function initReviewSlider() {
  const root = document.getElementById('reviewSlider');
  if (!root) return;

  const photo = document.getElementById('reviewPhoto');
  const quote = document.getElementById('reviewQuote');
  const name = document.getElementById('reviewName');
  const meta = document.getElementById('reviewMeta');
  const when = document.getElementById('reviewWhen');
  const stars = document.getElementById('reviewStars');
  const result = document.getElementById('reviewResult');
  const counter = document.getElementById('reviewCounter');
  const dots = document.getElementById('reviewDots');
  const thumbs = document.getElementById('reviewThumbs');

  let current = 0;
  let timer = null;

  dots.innerHTML = REVIEWS
    .map((r, i) => `<button class="review-dot" data-go="${i}" aria-label="Review ${i + 1} by ${r.name}"></button>`)
    .join('');

  thumbs.innerHTML = REVIEWS.map((r, i) => `
    <button class="review-thumb" data-go="${i}">
      <img src="${r.photo}" alt="" loading="lazy" width="34" height="34">
      <span>${r.name}</span>
    </button>`).join('');

  function starMarkup(rating) {
    let out = '';
    for (let i = 0; i < 5; i++) {
      if (i < Math.floor(rating)) out += '<i class="ph-fill ph-star"></i>';
      else if (i === Math.floor(rating) && rating % 1 >= 0.5) out += '<i class="ph-fill ph-star-half"></i>';
      else out += '<i class="ph ph-star"></i>';
    }
    return out;
  }

  function show(index) {
    current = (index + REVIEWS.length) % REVIEWS.length;
    const r = REVIEWS[current];

    photo.src = r.photo;
    photo.alt = r.name;
    quote.textContent = r.quote;
    name.textContent = r.name;
    meta.textContent = r.meta;
    when.textContent = r.when;
    stars.innerHTML = starMarkup(r.rating);
    result.innerHTML = `<i class="ph ph-trend-up"></i> ${r.result}`;
    counter.textContent =
      `${String(current + 1).padStart(2, '0')} / ${String(REVIEWS.length).padStart(2, '0')}`;

    // Replay the entrance animation on the text column
    const body = quote.closest('.review-body');
    body.classList.remove('review-fade');
    void body.offsetWidth;
    body.classList.add('review-fade');

    dots.querySelectorAll('.review-dot')
      .forEach((d, i) => d.classList.toggle('active', i === current));
    thumbs.querySelectorAll('.review-thumb')
      .forEach((t, i) => t.classList.toggle('active', i === current));
  }

  function play() {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(() => show(current + 1), 7000);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function goTo(index) {
    show(index);
    play();
  }

  document.getElementById('reviewPrev').addEventListener('click', () => goTo(current - 1));
  document.getElementById('reviewNext').addEventListener('click', () => goTo(current + 1));

  [dots, thumbs].forEach(group => {
    group.addEventListener('click', e => {
      const btn = e.target.closest('[data-go]');
      if (btn) goTo(Number(btn.dataset.go));
    });
  });

  // Pause while the reader is actually looking at it
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', play);

  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  show(0);
  play();
}

function renderSteps(picks) {
  const wrap = document.getElementById('ritualSteps');
  if (!wrap) return;

  wrap.innerHTML = RITUAL_STEPS.map((step, i) => {
    const chosen = picks[step.key];

    const options = step.options.map((opt, index) => `
        <button class="ritual-option${chosen === index ? ' selected' : ''}"
                data-step="${step.key}" data-index="${index}"
                aria-pressed="${chosen === index}">
          <span class="ritual-check"><i class="ph ph-check"></i></span>
          <span class="ritual-option-body">
            <span class="ritual-name">${opt.name}</span>
            <span class="ritual-note">${opt.note}</span>
            <span class="ritual-best">Best for ${opt.best}</span>
          </span>
          <span class="ritual-price">$${opt.price}</span>
        </button>`).join('');

    return `
      <div class="ritual-step${chosen === null ? ' skipped' : ''}">
        <div class="ritual-step-head">
          <span class="ritual-step-icon"><i class="ph ${step.icon}"></i></span>
          <div>
            <span class="ritual-step-num">Step ${i + 1}</span>
            <h4>${step.label}</h4>
          </div>
          <span class="ritual-step-state">${chosen === null ? 'Skipped' : 'Added'}</span>
        </div>
        <div class="ritual-options">${options}</div>
      </div>`;
  }).join('');
}

function updateSummary(picks) {
  const list = document.getElementById('ritualList');
  const subtotalEl = document.getElementById('ritualSubtotal');
  const savingRow = document.getElementById('ritualSavingRow');
  const savingEl = document.getElementById('ritualSaving');
  const totalEl = document.getElementById('ritualTotal');
  const progressEl = document.getElementById('ritualProgress');
  const barEl = document.getElementById('ritualBar');
  const hintEl = document.getElementById('ritualHint');

  const chosen = RITUAL_STEPS
    .map(step => {
      const index = picks[step.key];
      return index === null ? null : { step: step.label, ...step.options[index] };
    })
    .filter(Boolean);

  const subtotal = chosen.reduce((sum, item) => sum + item.price, 0);
  const complete = chosen.length === RITUAL_STEPS.length;
  const saving = complete ? Math.round(subtotal * BUNDLE_DISCOUNT) : 0;

  if (list) {
    list.innerHTML = chosen.length
      ? chosen.map(item => `
          <li>
            <span class="summary-step">${item.step}</span>
            <span class="summary-name">${item.name}</span>
            <span class="summary-price">$${item.price}</span>
          </li>`).join('')
      : '<li class="summary-empty">Nothing selected yet — pick a product from any step.</li>';
  }

  if (subtotalEl) subtotalEl.textContent = `$${subtotal}`;
  if (savingEl) savingEl.textContent = `−$${saving}`;
  if (savingRow) savingRow.style.display = complete ? 'flex' : 'none';
  if (totalEl) totalEl.textContent = `$${subtotal - saving}`;

  if (progressEl) progressEl.textContent = `${chosen.length} of ${RITUAL_STEPS.length} steps`;
  if (barEl) barEl.style.width = `${(chosen.length / RITUAL_STEPS.length) * 100}%`;

  if (hintEl) {
    hintEl.innerHTML = complete
      ? '<i class="ph ph-sparkle"></i> Full ritual unlocked — 15% off applied.'
      : `<i class="ph ph-info"></i> Add all four steps to save 15%.`;
    hintEl.classList.toggle('unlocked', complete);
  }
}
