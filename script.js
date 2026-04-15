/* ============================================================
   LA CUCINA ITALIANA — SCRIPT

   HOW THE STEP SYSTEM WORKS
   --------------------------
   Each recipe has an array of `steps`. Every step object holds:
     • instruction  — the text shown in the step card
     • ingredients  — an array of ingredient strings used IN that step
                      (used to highlight the sidebar and show pill tags)
     • timer        — duration in SECONDS (0 = no timer for this step)

   `currentStepIndex` tracks which step the user is on.
   Calling renderStep() redraws the card, highlights sidebar
   ingredients, and resets the timer.

   HOW THE COUNTDOWN TIMER WORKS
   --------------------------------
   Each step with timer > 0 shows a countdown display (MM:SS).
   `timerInterval` holds the setInterval reference so we can
   clear it when pausing, resetting, or changing steps.
   `timerRemaining` is decremented every second. When it hits 0
   the interval clears, the display shows "Done!" and a sound-
   free visual cue plays.

   HOW AUTH & FAVORITES WORK
   --------------------------------
   Supabase handles user accounts (email/password). On sign-in,
   the user's favorited recipe IDs are fetched from the `favorites`
   table and stored in `userFavorites` (a Set). Star buttons on
   cards reflect this state. Toggling a star writes to Supabase
   so favorites persist across sessions and devices.
   ============================================================ */

// ============================================================
// RECIPE DATA
// ============================================================
const recipes = [
  {
    id: 'carbonara',
    title: 'Spaghetti Carbonara',
    emoji: '🍝',
    servings: '2 servings · 30 min',
    ingredients: [
      '200 g spaghetti',
      '100 g guanciale (or pancetta)',
      '2 large eggs + 1 yolk',
      '50 g Pecorino Romano, grated',
      '50 g Parmesan, grated',
      'Freshly ground black pepper',
      'Salt (for pasta water)',
    ],
    steps: [
      {
        instruction:
          'Bring a large pot of water to a rolling boil. Add a generous pinch of salt — the water should taste like the sea. Drop in the spaghetti and cook until al dente per package directions.',
        ingredients: ['200 g spaghetti', 'Salt (for pasta water)'],
        timer: 480, // 8 minutes
      },
      {
        instruction:
          'While the pasta cooks, slice the guanciale into small lardons. Place in a cold skillet, then turn heat to medium. Cook, stirring occasionally, until the fat renders and the edges turn golden and crispy.',
        ingredients: ['100 g guanciale (or pancetta)'],
        timer: 300, // 5 minutes
      },
      {
        instruction:
          'In a bowl, whisk together the eggs, extra yolk, Pecorino Romano, and Parmesan until you have a smooth, pale cream. Season generously with black pepper.',
        ingredients: [
          '2 large eggs + 1 yolk',
          '50 g Pecorino Romano, grated',
          '50 g Parmesan, grated',
          'Freshly ground black pepper',
        ],
        timer: 0, // no timer — just mixing
      },
      {
        instruction:
          'Remove the skillet from heat. Reserve 1 cup of pasta cooking water, then drain the spaghetti. Add the hot pasta to the skillet and toss to coat with the rendered fat.',
        ingredients: ['200 g spaghetti', '100 g guanciale (or pancetta)'],
        timer: 0,
      },
      {
        instruction:
          'Off the heat, pour the egg-cheese mixture over the pasta. Quickly toss and stir, adding pasta water a splash at a time until you have a glossy, creamy sauce that coats every strand. Serve immediately with extra Pecorino and pepper.',
        ingredients: [
          '2 large eggs + 1 yolk',
          '50 g Pecorino Romano, grated',
          '50 g Parmesan, grated',
          'Freshly ground black pepper',
        ],
        timer: 60, // 1 minute — quick tossing window
      },
    ],
  },

  {
    id: 'pizza',
    title: 'Margherita Pizza',
    emoji: '🍕',
    servings: '2 servings · 1 hr 30 min',
    ingredients: [
      '300 g 00 flour (or bread flour)',
      '1 tsp active dry yeast',
      '180 ml warm water',
      '1 tsp salt',
      '1 tsp olive oil',
      '150 ml San Marzano tomato sauce',
      '200 g fresh mozzarella, torn',
      'Fresh basil leaves',
      'Extra-virgin olive oil (for drizzle)',
    ],
    steps: [
      {
        instruction:
          'Dissolve the yeast in warm water (around 38 °C / 100 °F) and let it sit until foamy, about 5 minutes. Mix flour and salt in a large bowl, then pour in the yeast water and olive oil. Knead on a floured surface for 8–10 minutes until smooth and elastic.',
        ingredients: [
          '300 g 00 flour (or bread flour)',
          '1 tsp active dry yeast',
          '180 ml warm water',
          '1 tsp salt',
          '1 tsp olive oil',
        ],
        timer: 300, // 5-minute yeast proof
      },
      {
        instruction:
          'Shape the dough into a ball, place in a lightly oiled bowl, and cover with a damp cloth. Let rise in a warm place until doubled in size.',
        ingredients: ['1 tsp olive oil'],
        timer: 3600, // 60-minute rise
      },
      {
        instruction:
          'Preheat your oven to its maximum temperature (250–280 °C / 480–540 °F) with a pizza stone or heavy baking sheet inside. Punch down the risen dough. On a floured surface, stretch and shape it into a 30 cm round, keeping the edges slightly thicker.',
        ingredients: ['300 g 00 flour (or bread flour)'],
        timer: 1800, // 30-minute preheat
      },
      {
        instruction:
          'Spoon the tomato sauce over the base, spreading to within 1 cm of the edge. Scatter the torn mozzarella evenly. Slide onto the preheated stone.',
        ingredients: [
          '150 ml San Marzano tomato sauce',
          '200 g fresh mozzarella, torn',
        ],
        timer: 0,
      },
      {
        instruction:
          'Bake until the crust is charred at the edges and the cheese is bubbling and golden in spots. Remove from oven, immediately add fresh basil leaves, and finish with a drizzle of extra-virgin olive oil.',
        ingredients: [
          'Fresh basil leaves',
          'Extra-virgin olive oil (for drizzle)',
        ],
        timer: 600, // 10-minute bake
      },
    ],
  },

  {
    id: 'alfredo',
    title: 'Fettuccine Alfredo',
    emoji: '🍜',
    servings: '2 servings · 25 min',
    ingredients: [
      '200 g fettuccine',
      '115 g unsalted butter',
      '120 ml heavy cream',
      '100 g Parmesan, freshly grated',
      'Salt (for pasta water)',
      'Freshly ground black pepper',
      'Fresh parsley (optional garnish)',
    ],
    steps: [
      {
        instruction:
          'Bring a large pot of heavily salted water to a boil. Cook the fettuccine until al dente. Reserve 1 cup of pasta water before draining.',
        ingredients: ['200 g fettuccine', 'Salt (for pasta water)'],
        timer: 480, // 8 minutes
      },
      {
        instruction:
          'In a wide skillet over medium-low heat, melt the butter completely. Pour in the heavy cream and stir gently to combine. Let the mixture warm through and barely begin to simmer.',
        ingredients: ['115 g unsalted butter', '120 ml heavy cream'],
        timer: 180, // 3 minutes
      },
      {
        instruction:
          'Remove the pan from heat. Add the freshly grated Parmesan in two additions, stirring vigorously after each. The residual heat will melt the cheese into a silky sauce. Season with black pepper.',
        ingredients: [
          '100 g Parmesan, freshly grated',
          'Freshly ground black pepper',
        ],
        timer: 0,
      },
      {
        instruction:
          'Add the drained fettuccine to the sauce. Toss with tongs, adding splashes of reserved pasta water to loosen the sauce to a creamy, flowing consistency that clings to every noodle. Garnish with parsley and serve at once.',
        ingredients: [
          '200 g fettuccine',
          'Fresh parsley (optional garnish)',
        ],
        timer: 60, // 1 minute tossing
      },
    ],
  },

  {
    id: 'lasagna',
    title: 'Lasagna',
    emoji: '🫕',
    servings: '6 servings · 2 hr 30 min',
    ingredients: [
      '12 lasagna sheets (no-boil or pre-cooked)',
      '500 g ground beef',
      '500 g ground pork',
      '1 onion, finely diced',
      '2 garlic cloves, minced',
      '400 g crushed tomatoes',
      '2 tbsp tomato paste',
      '1 tsp dried oregano',
      '60 g unsalted butter',
      '60 g all-purpose flour',
      '700 ml whole milk',
      'Pinch of nutmeg',
      '250 g ricotta cheese',
      '200 g mozzarella, shredded',
      '60 g Parmesan, grated',
      'Salt & black pepper',
      '2 tbsp olive oil',
    ],
    steps: [
      {
        instruction:
          'Heat olive oil in a large pot over medium-high heat. Sauté the diced onion until translucent (3–4 min), then add the garlic and cook 1 minute more. Add the ground beef and pork, breaking up lumps, and cook until no longer pink.',
        ingredients: [
          '500 g ground beef',
          '500 g ground pork',
          '1 onion, finely diced',
          '2 garlic cloves, minced',
          '2 tbsp olive oil',
        ],
        timer: 420, // 7 minutes
      },
      {
        instruction:
          'Stir in the tomato paste and cook for 2 minutes. Add the crushed tomatoes, oregano, salt and pepper. Reduce heat to low and simmer, partially covered, stirring occasionally, until the sauce is rich and thickened.',
        ingredients: [
          '400 g crushed tomatoes',
          '2 tbsp tomato paste',
          '1 tsp dried oregano',
          'Salt & black pepper',
        ],
        timer: 1800, // 30-minute simmer
      },
      {
        instruction:
          'Make the béchamel: melt butter in a saucepan over medium heat. Whisk in flour and cook, stirring constantly, for 2 minutes to form a pale roux. Gradually pour in the warm milk, whisking constantly to prevent lumps. Simmer, stirring, until the sauce thickens. Season with salt, pepper, and a pinch of nutmeg.',
        ingredients: [
          '60 g unsalted butter',
          '60 g all-purpose flour',
          '700 ml whole milk',
          'Pinch of nutmeg',
          'Salt & black pepper',
        ],
        timer: 480, // 8 minutes
      },
      {
        instruction:
          'Preheat oven to 190 °C / 375 °F. In a 23×33 cm baking dish, spread a thin layer of meat sauce. Layer: lasagna sheets → meat sauce → dollops of ricotta → béchamel → shredded mozzarella. Repeat layers, finishing with béchamel, mozzarella, and a generous dusting of Parmesan.',
        ingredients: [
          '12 lasagna sheets (no-boil or pre-cooked)',
          '250 g ricotta cheese',
          '200 g mozzarella, shredded',
          '60 g Parmesan, grated',
        ],
        timer: 0,
      },
      {
        instruction:
          'Cover tightly with foil and bake. Then uncover and bake until the top is bubbling and deep golden brown. Remove from oven and let rest before slicing — this is the hardest but most important step!',
        ingredients: [],
        timer: 4500, // 75 minutes total bake
      },
    ],
  },
];

// ============================================================
// APPLICATION STATE
// ============================================================
let currentRecipe = null;   // The recipe object currently being viewed
let currentStepIndex = 0;   // Which step the user is on (0-based)

// Timer state
let timerInterval  = null;  // setInterval reference
let timerRemaining = 0;     // Seconds left on the current step's timer
let timerRunning   = false; // Whether the timer is actively counting down

// Auth & favorites state
let currentUser    = null;        // Supabase User object, or null
const userFavorites = new Set();  // Set of favorited recipe IDs
let activeTab      = 'all';       // 'all' | 'favorites'
let authMode       = 'signin';    // 'signin' | 'signup'

// ============================================================
// PAGE NAVIGATION
// ============================================================

/** Show a named page and hide all others. */
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
}

// ============================================================
// HOMEPAGE — Build recipe cards
// ============================================================

function buildHomepage() {
  const grid = document.getElementById('recipe-grid');
  grid.innerHTML = '';

  // Which recipes to show
  const displayed = activeTab === 'favorites'
    ? recipes.filter(r => userFavorites.has(r.id))
    : recipes;

  // Empty state
  if (displayed.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'favorites-empty';
    if (!currentUser) {
      empty.innerHTML = `
        <span class="fav-icon">&#9733;</span>
        <p>Sign in to save and view your favorite recipes.</p>
        <button class="btn-auth" onclick="openAuthModal('signin')">Sign In</button>
      `;
    } else {
      empty.innerHTML = `
        <span class="fav-icon">&#9734;</span>
        <p>No favorites yet.</p>
        <p class="fav-sub">Tap the &#9734; on any recipe card to save it here.</p>
      `;
    }
    grid.appendChild(empty);
    return;
  }

  displayed.forEach(recipe => {
    const isFav = userFavorites.has(recipe.id);
    const card  = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `
      <button class="star-btn ${isFav ? 'starred' : ''}" data-star="${recipe.id}"
        title="${isFav ? 'Remove from favorites' : 'Add to favorites'}">${isFav ? '&#9733;' : '&#9734;'}</button>
      <div class="card-body">
        <div class="card-title">${recipe.title}</div>
        <div class="card-meta">${recipe.servings}</div>
        <button class="card-btn">Start Cooking &#8594;</button>
      </div>
    `;

    // Star button — stop propagation so it doesn't open the recipe
    card.querySelector('.star-btn').addEventListener('click', e => {
      e.stopPropagation();
      toggleFavorite(recipe.id);
    });

    card.addEventListener('click', () => openRecipe(recipe));
    grid.appendChild(card);
  });
}

// ============================================================
// OPEN A RECIPE
// ============================================================

function openRecipe(recipe) {
  currentRecipe = recipe;
  currentStepIndex = 0;

  // Set header title
  document.getElementById('recipe-title').textContent = recipe.title;

  // Populate the full ingredients sidebar
  const list = document.getElementById('ingredients-list');
  list.innerHTML = '';
  recipe.ingredients.forEach(ing => {
    const li = document.createElement('li');
    li.textContent = ing;
    li.dataset.ingredient = ing; // used for highlighting
    list.appendChild(li);
  });

  clearTimer(); // always reset timer when opening a new recipe
  renderStep();
  updateRecipeHeaderStar();
  showPage('page-recipe');
}

// ============================================================
// STEP RENDERING
// The heart of the step system. Called every time the user
// moves to a different step.
// ============================================================

function renderStep() {
  const step  = currentRecipe.steps[currentStepIndex];
  const total = currentRecipe.steps.length;

  // -- Step text --
  document.getElementById('step-title').textContent =
    `Step ${currentStepIndex + 1}`;
  document.getElementById('step-instruction').textContent = step.instruction;

  // -- Ingredients used in this step --
  const stepIngList = document.getElementById('step-ingredients');
  stepIngList.innerHTML = '';
  if (step.ingredients.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No specific ingredients for this step';
    li.style.background = 'transparent';
    li.style.color = '#666';
    li.style.fontSize = '0.85rem';
    stepIngList.appendChild(li);
  } else {
    step.ingredients.forEach(ing => {
      const li = document.createElement('li');
      li.textContent = ing;
      stepIngList.appendChild(li);
    });
  }

  // -- Highlight matching ingredients in the sidebar --
  // First clear all highlights, then add .highlight to matches.
  document.querySelectorAll('#ingredients-list li').forEach(li => {
    li.classList.remove('highlight');
    if (step.ingredients.includes(li.dataset.ingredient)) {
      li.classList.add('highlight');
    }
  });

  // -- Timer --
  // Reset any running timer before setting up the new step's timer.
  clearTimer();
  const timerSection = document.getElementById('timer-section');

  if (step.timer > 0) {
    timerSection.classList.remove('hidden');
    timerRemaining = step.timer;
    updateTimerDisplay(timerRemaining);
    document.getElementById('btn-timer-start').disabled = false;
    document.getElementById('btn-timer-pause').disabled = true;
  } else {
    // No timer needed for this step — hide the timer UI
    timerSection.classList.add('hidden');
  }

  // -- Navigation button states --
  document.getElementById('btn-prev').disabled = currentStepIndex === 0;
  document.getElementById('btn-next').disabled =
    currentStepIndex === total - 1;

  // -- Completion banner --
  // Only shown after the last step (handled in nextStep)
  document.getElementById('completion-banner').classList.add('hidden');
}

// ============================================================
// STEP NAVIGATION
// ============================================================

function nextStep() {
  if (currentStepIndex < currentRecipe.steps.length - 1) {
    currentStepIndex++;
    renderStep();
  } else {
    // User clicked "Next" on the final step → show completion banner
    document.getElementById('completion-banner').classList.remove('hidden');
    document.getElementById('btn-next').disabled = true;
  }
}

function prevStep() {
  if (currentStepIndex > 0) {
    currentStepIndex--;
    renderStep();
  }
}

// ============================================================
// COUNTDOWN TIMER
//
// Three public functions that the HTML buttons call directly:
//   startTimer()  — begins counting down from timerRemaining
//   pauseTimer()  — freezes timerRemaining, clears the interval
//   resetTimer()  — restores timerRemaining to the step's full duration
//
// The interval fires every 1000 ms. Each tick:
//   1. Decrements timerRemaining by 1
//   2. Updates the display
//   3. If timerRemaining hits 0, stops automatically
// ============================================================

function startTimer() {
  if (timerRunning) return; // guard against double-start
  timerRunning = true;

  document.getElementById('btn-timer-start').disabled = true;
  document.getElementById('btn-timer-pause').disabled = false;
  document.getElementById('timer-display').classList.add('running');

  timerInterval = setInterval(() => {
    timerRemaining--;
    updateTimerDisplay(timerRemaining);

    if (timerRemaining <= 0) {
      // Timer finished — stop the interval and show "Done!"
      clearInterval(timerInterval);
      timerInterval = null;
      timerRunning = false;
      document.getElementById('timer-display').textContent = 'Done! ✓';
      document.getElementById('timer-display').classList.remove('running');
      document.getElementById('btn-timer-pause').disabled = true;
    }
  }, 1000);
}

function pauseTimer() {
  if (!timerRunning) return;
  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;
  document.getElementById('btn-timer-start').disabled = false;
  document.getElementById('btn-timer-pause').disabled = true;
  document.getElementById('timer-display').classList.remove('running');
}

function resetTimer() {
  // Stop any running timer first
  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;

  // Restore to the current step's full timer value
  const step = currentRecipe.steps[currentStepIndex];
  timerRemaining = step.timer;
  updateTimerDisplay(timerRemaining);

  document.getElementById('btn-timer-start').disabled = false;
  document.getElementById('btn-timer-pause').disabled = true;
  document.getElementById('timer-display').classList.remove('running');
}

/**
 * Completely stops and hides the timer.
 * Called when navigating between steps or opening a recipe.
 */
function clearTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;
  timerRemaining = 0;
  document.getElementById('timer-display').textContent = '00:00';
  document.getElementById('timer-display').classList.remove('running');
}

/**
 * Formats a duration in seconds to MM:SS and writes it to the display.
 * e.g. 305 → "05:05"
 */
function updateTimerDisplay(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  document.getElementById('timer-display').textContent = `${m}:${s}`;
}

// ============================================================
// BACK BUTTON
// ============================================================

document.getElementById('btn-back').addEventListener('click', () => {
  clearTimer();
  showPage('page-home');
});

// ============================================================
// AUTH UI HELPERS
// ============================================================

function updateAuthUI() {
  const userBar  = document.getElementById('user-bar');
  const btnLogin = document.getElementById('btn-login');
  const emailEl  = document.getElementById('user-email');

  if (currentUser) {
    btnLogin.classList.add('hidden');
    emailEl.textContent = currentUser.email;
    userBar.classList.remove('hidden');
  } else {
    btnLogin.classList.remove('hidden');
    userBar.classList.add('hidden');
  }
}

function openAuthModal(mode) {
  setAuthMode(mode || 'signin');
  document.getElementById('auth-error').classList.add('hidden');
  document.getElementById('auth-note').classList.add('hidden');
  document.getElementById('auth-email').value = '';
  document.getElementById('auth-password').value = '';
  document.getElementById('auth-modal').classList.remove('hidden');
  setTimeout(() => document.getElementById('auth-email').focus(), 50);
}

function closeAuthModal() {
  document.getElementById('auth-modal').classList.add('hidden');
}

function setAuthMode(mode) {
  authMode = mode;
  const isSignin = mode === 'signin';
  document.getElementById('auth-title').textContent      = isSignin ? 'Sign In' : 'Create Account';
  document.getElementById('auth-submit-btn').textContent = isSignin ? 'Sign In' : 'Create Account';
  document.getElementById('tab-signin').classList.toggle('active', isSignin);
  document.getElementById('tab-signup').classList.toggle('active', !isSignin);
}

// ============================================================
// FAVORITES
// ============================================================

async function loadFavorites() {
  if (!currentUser) return;
  const { data, error } = await supabase
    .from('favorites')
    .select('recipe_id');
  if (!error && data) {
    userFavorites.clear();
    data.forEach(row => userFavorites.add(row.recipe_id));
  }
}

async function toggleFavorite(recipeId) {
  if (!currentUser) {
    openAuthModal('signin');
    return;
  }

  const wasFav = userFavorites.has(recipeId);

  if (wasFav) {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', currentUser.id)
      .eq('recipe_id', recipeId);
    if (error) { console.error('Remove favorite failed:', error.message); return; }
    userFavorites.delete(recipeId);
  } else {
    const { error } = await supabase
      .from('favorites')
      .insert({ user_id: currentUser.id, recipe_id: recipeId });
    if (error) { console.error('Add favorite failed:', error.message); return; }
    userFavorites.add(recipeId);
  }

  // If on favorites tab an item was unfavorited, do a full rebuild
  // so it disappears from the list. Otherwise just refresh stars.
  if (activeTab === 'favorites') {
    buildHomepage();
  } else {
    refreshStarButtons();
  }

  updateRecipeHeaderStar();
}

/** Re-renders all star buttons on cards to match current userFavorites. */
function refreshStarButtons() {
  document.querySelectorAll('[data-star]').forEach(btn => {
    const id  = btn.dataset.star;
    const fav = userFavorites.has(id);
    btn.innerHTML = fav ? '&#9733;' : '&#9734;';
    btn.classList.toggle('starred', fav);
    btn.title = fav ? 'Remove from favorites' : 'Add to favorites';
  });
}

/** Syncs the star button in the recipe detail header. */
function updateRecipeHeaderStar() {
  if (!currentRecipe) return;
  const btn  = document.getElementById('btn-star-recipe');
  const isFav = userFavorites.has(currentRecipe.id);
  btn.innerHTML = isFav ? '&#9733; Favorited' : '&#9734; Favorite';
  btn.classList.toggle('starred', isFav);
}

// ============================================================
// TAB SWITCHING
// ============================================================

function switchTab(tab) {
  activeTab = tab;
  document.getElementById('tab-all').classList.toggle('active', tab === 'all');
  document.getElementById('tab-favorites').classList.toggle('active', tab === 'favorites');
  buildHomepage();
}

// ============================================================
// AUTH EVENT LISTENERS
// ============================================================

document.getElementById('tab-signin').addEventListener('click', () => setAuthMode('signin'));
document.getElementById('tab-signup').addEventListener('click', () => setAuthMode('signup'));
document.getElementById('auth-modal-close').addEventListener('click', closeAuthModal);
document.getElementById('btn-login').addEventListener('click', () => openAuthModal('signin'));
document.getElementById('btn-logout').addEventListener('click', () => supabase.auth.signOut());
document.getElementById('btn-star-recipe').addEventListener('click', () => {
  if (currentRecipe) toggleFavorite(currentRecipe.id);
});

// Close modal when clicking the dark backdrop
document.getElementById('auth-modal').addEventListener('click', e => {
  if (e.target.id === 'auth-modal') closeAuthModal();
});

document.getElementById('auth-form').addEventListener('submit', async e => {
  e.preventDefault();
  const email     = document.getElementById('auth-email').value.trim();
  const password  = document.getElementById('auth-password').value;
  const errorEl   = document.getElementById('auth-error');
  const noteEl    = document.getElementById('auth-note');
  const submitBtn = document.getElementById('auth-submit-btn');

  submitBtn.disabled = true;
  submitBtn.textContent = 'Please wait…';
  errorEl.classList.add('hidden');
  noteEl.classList.add('hidden');

  try {
    let result;
    if (authMode === 'signin') {
      result = await supabase.auth.signInWithPassword({ email, password });
    } else {
      result = await supabase.auth.signUp({ email, password });
    }

    if (result.error) {
      errorEl.textContent = result.error.message;
      errorEl.classList.remove('hidden');
    } else if (authMode === 'signup' && !result.data.session) {
      // Email confirmation required — Supabase didn't auto-sign-in
      noteEl.classList.remove('hidden');
    } else {
      closeAuthModal();
    }
  } catch (err) {
    errorEl.textContent = 'Connection error: ' + (err.message || 'Could not reach Supabase.');
    errorEl.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = authMode === 'signin' ? 'Sign In' : 'Create Account';
  }
});

// ============================================================
// SUPABASE AUTH STATE LISTENER
// Fires on page load (with existing session) and on
// every sign-in / sign-out event.
// ============================================================

supabase.auth.onAuthStateChange(async (event, session) => {
  currentUser = session ? session.user : null;
  updateAuthUI();

  if (currentUser) {
    await loadFavorites();
  } else {
    userFavorites.clear();
    // If the user was on the favorites tab, reset to All Recipes
    if (activeTab === 'favorites') switchTab('all');
  }

  buildHomepage();
  updateRecipeHeaderStar();
});

// ============================================================
// INITIALISE
// ============================================================
buildHomepage();
