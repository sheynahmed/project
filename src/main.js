import './style.css';

// Global Application State
let globalRecipes = [];
let filteredRecipes = [];
let uniqueCuisines = ['All'];
let activeCuisine = 'All';
let searchKeyword = '';

// DOM Elements
const tabRecipesBtn = document.getElementById('tab-recipes-btn');
const tabConverterBtn = document.getElementById('tab-converter-btn');
const recipesSection = document.getElementById('recipes-section-wrapper');
const converterSection = document.getElementById('converter-section-wrapper');
const heroActionBtn = document.getElementById('hero-action-btn');

const recipesGrid = document.getElementById('recipes-grid');
const searchInput = document.getElementById('recipe-search-input');
const countBadge = document.getElementById('recipes-count-badge');
const cuisinePillsContainer = document.getElementById('cuisine-pills-container');

// Modal Elements
const modalWrapper = document.getElementById('recipe-detail-modal-wrapper');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalFooterCloseBtn = document.getElementById('modal-footer-close-btn');
const modalTitle = document.getElementById('modal-recipe-title');
const modalImg = document.getElementById('modal-recipe-img');
const modalCuisine = document.getElementById('modal-recipe-cuisine');
const modalMeal = document.getElementById('modal-recipe-meal');
const modalPrep = document.getElementById('modal-recipe-prep');
const modalCook = document.getElementById('modal-recipe-cook');
const modalServings = document.getElementById('modal-recipe-servings');
const modalCalories = document.getElementById('modal-recipe-calories');
const modalIngredients = document.getElementById('modal-recipe-ingredients');
const modalInstructions = document.getElementById('modal-recipe-instructions');

// Converter Elements
const inputCelsius = document.getElementById('input-celsius');
const inputFahrenheit = document.getElementById('input-fahrenheit');

const inputVolVal = document.getElementById('input-volume-val');
const selectVolFrom = document.getElementById('select-volume-from');
const selectVolTo = document.getElementById('select-volume-to');
const outputVolResult = document.getElementById('volume-result-output');

const inputWtVal = document.getElementById('input-weight-val');
const selectWtFrom = document.getElementById('select-weight-from');
const selectWtTo = document.getElementById('select-weight-to');
const outputWtResult = document.getElementById('weight-result-output');

// --- 1. Tab Toggling & Initialization ---
function initTabs() {
  tabRecipesBtn.addEventListener('click', (e) => {
    e.preventDefault();
    toggleTab('recipes');
  });

  tabConverterBtn.addEventListener('click', (e) => {
    e.preventDefault();
    toggleTab('converter');
  });

  heroActionBtn.addEventListener('click', (e) => {
    // Smooth scroll to explore section
    const target = document.querySelector(heroActionBtn.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

function toggleTab(tabName) {
  if (tabName === 'recipes') {
    tabRecipesBtn.classList.add('active');
    tabConverterBtn.classList.remove('active');
    recipesSection.style.display = 'block';
    converterSection.style.display = 'none';
  } else {
    tabConverterBtn.classList.add('active');
    tabRecipesBtn.classList.remove('active');
    recipesSection.style.display = 'none';
    converterSection.style.display = 'block';
  }
}

// --- 2. API Queries & Render Card Items ---
async function fetchRecipes() {
  try {
    const response = await fetch('https://dummyjson.com/recipes');
    const data = await response.json();
    if (data && data.recipes) {
      globalRecipes = data.recipes;
      filteredRecipes = data.recipes;
      
      // Extract unique cuisines
      const cuisinesList = globalRecipes.map(r => r.cuisine);
      uniqueCuisines = ['All', ...new Set(cuisinesList)];
      
      renderCuisinePills();
      renderRecipesGrid();
    }
  } catch (error) {
    console.error('Error fetching recipes:', error);
    recipesGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="fa-solid fa-triangle-exclamation fa-3x text-danger mb-3"></i>
        <h5 class="text-danger">Failed to fetch culinary recipes</h5>
        <p class="text-secondary">Please check your network connection and reload.</p>
      </div>
    `;
  }
}

function renderCuisinePills() {
  cuisinePillsContainer.innerHTML = '';
  uniqueCuisines.forEach(cuisine => {
    const btn = document.createElement('button');
    btn.className = `btn btn-cuisine-pill ${cuisine === activeCuisine ? 'active' : ''}`;
    btn.textContent = cuisine;
    btn.addEventListener('click', () => {
      activeCuisine = cuisine;
      // Toggle active states on DOM siblings
      document.querySelectorAll('.btn-cuisine-pill').forEach(el => el.classList.remove('active'));
      btn.classList.add('active');
      filterRecipes();
    });
    cuisinePillsContainer.appendChild(btn);
  });
}

function renderRecipesGrid() {
  recipesGrid.innerHTML = '';
  countBadge.textContent = `${filteredRecipes.length} Recipes Available`;

  if (filteredRecipes.length === 0) {
    recipesGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="fa-solid fa-utensils-slash fa-3x text-muted mb-3"></i>
        <h5 class="text-muted fw-bold">No recipes matched your selection</h5>
        <p class="text-secondary small">Try adjusting your keyword keywords or cuisine pills.</p>
      </div>
    `;
    return;
  }

  filteredRecipes.forEach(recipe => {
    const col = document.createElement('div');
    col.className = 'col';
    col.innerHTML = `
      <div class="recipe-card">
        <div class="recipe-img-container">
          <span class="cuisine-badge">${recipe.cuisine}</span>
          <img src="${recipe.image}" alt="${recipe.name}" class="recipe-img">
        </div>
        <div class="recipe-body">
          <h5 class="recipe-title">${recipe.name}</h5>
          <div class="recipe-meta-grid">
            <span class="meta-item">
              <i class="fa-solid fa-clock"></i> ${recipe.prepTimeMinutes + recipe.cookTimeMinutes} mins
            </span>
            <span class="meta-item">
              <i class="fa-solid fa-fire-burner"></i> ${recipe.difficulty}
            </span>
            <span class="meta-item">
              <i class="fa-solid fa-star"></i> ${recipe.rating} (${recipe.reviewCount})
            </span>
          </div>
          <button class="btn btn-view-recipe" data-id="${recipe.id}">
            <i class="fa-solid fa-book-open me-2"></i>View Full Recipe
          </button>
        </div>
      </div>
    `;
    
    // Bind click trigger for view details
    col.querySelector('.btn-view-recipe').addEventListener('click', () => {
      openModal(recipe);
    });
    
    recipesGrid.appendChild(col);
  });
}

function filterRecipes() {
  let result = [...globalRecipes];

  // Category filter
  if (activeCuisine !== 'All') {
    result = result.filter(r => r.cuisine.toLowerCase() === activeCuisine.toLowerCase());
  }

  // Keyword filter
  if (searchKeyword.trim() !== '') {
    const keyword = searchKeyword.toLowerCase();
    result = result.filter(r => 
      r.name.toLowerCase().includes(keyword) ||
      r.tags.some(t => t.toLowerCase().includes(keyword)) ||
      r.ingredients.some(i => i.toLowerCase().includes(keyword))
    );
  }

  filteredRecipes = result;
  renderRecipesGrid();
}

// --- 3. Modal Bindings ---
function openModal(recipe) {
  modalTitle.innerHTML = `<i class="fa-solid fa-carrot me-2 text-warning"></i>${recipe.name}`;
  modalImg.src = recipe.image;
  modalImg.alt = recipe.name;
  modalCuisine.textContent = recipe.cuisine;
  modalMeal.textContent = recipe.mealType.join(', ');
  modalPrep.textContent = `${recipe.prepTimeMinutes} mins`;
  modalCook.textContent = `${recipe.cookTimeMinutes} mins`;
  modalServings.textContent = recipe.servings;
  modalCalories.textContent = `${recipe.caloriesPerServing} kcal / serving`;

  // Render Ingredients checklists
  modalIngredients.innerHTML = '';
  recipe.ingredients.forEach(ing => {
    const label = document.createElement('label');
    label.className = 'ingredient-check-item';
    label.innerHTML = `
      <input type="checkbox" class="ingredient-checkbox">
      <span class="ingredient-text">${ing}</span>
    `;
    modalIngredients.appendChild(label);
  });

  // Render instructions steps
  modalInstructions.innerHTML = '';
  recipe.instructions.forEach((step, index) => {
    const div = document.createElement('div');
    div.className = 'instruction-step';
    div.innerHTML = `
      <span class="step-number">${index + 1}</span>
      <p class="step-text">${step}</p>
    `;
    modalInstructions.appendChild(div);
  });

  // Show modal container
  modalWrapper.style.display = 'flex';
  document.body.style.overflow = 'hidden'; // Lock body scroll
}

function closeModal() {
  modalWrapper.style.display = 'none';
  document.body.style.overflow = 'auto'; // Release body scroll
}

function initModalEvents() {
  modalCloseBtn.addEventListener('click', closeModal);
  modalFooterCloseBtn.addEventListener('click', closeModal);
  modalWrapper.addEventListener('click', (e) => {
    if (e.target === modalWrapper) {
      closeModal();
    }
  });
}

// --- 4. Kitchen Conversions Logic ---
function initConverterEvents() {
  // Oven Temp
  inputCelsius.addEventListener('input', () => {
    const val = parseFloat(inputCelsius.value);
    if (!isNaN(val)) {
      inputFahrenheit.value = Math.round((val * 9) / 5 + 32);
    } else {
      inputFahrenheit.value = '';
    }
  });

  inputFahrenheit.addEventListener('input', () => {
    const val = parseFloat(inputFahrenheit.value);
    if (!isNaN(val)) {
      inputCelsius.value = Math.round(((val - 32) * 5) / 9);
    } else {
      inputCelsius.value = '';
    }
  });

  // Volume conversions
  const volCoefficients = {
    cups: 236.588, // 1 cup = 236.588 ml
    tbsp: 14.7868, // 1 tbsp = 14.7868 ml
    tsp: 4.92892,  // 1 tsp = 4.92892 ml
    ml: 1          // 1 ml = 1 ml
  };

  function convertVolume() {
    const val = parseFloat(inputVolVal.value);
    if (isNaN(val)) {
      outputVolResult.textContent = '---';
      return;
    }
    const fromUnit = selectVolFrom.value;
    const toUnit = selectVolTo.value;

    const valueInMl = val * volCoefficients[fromUnit];
    const finalVal = valueInMl / volCoefficients[toUnit];

    outputVolResult.textContent = `${finalVal.toFixed(2)} ${toUnit}`;
  }

  inputVolVal.addEventListener('input', convertVolume);
  selectVolFrom.addEventListener('change', convertVolume);
  selectVolTo.addEventListener('change', convertVolume);

  // Weight conversions
  const wtCoefficients = {
    g: 1,          // 1 gram = 1 gram
    kg: 1000,      // 1 kg = 1000 grams
    oz: 28.3495,   // 1 oz = 28.3495 grams
    lb: 453.592    // 1 lb = 453.592 grams
  };

  function convertWeight() {
    const val = parseFloat(inputWtVal.value);
    if (isNaN(val)) {
      outputWtResult.textContent = '---';
      return;
    }
    const fromUnit = selectWtFrom.value;
    const toUnit = selectWtTo.value;

    const valueInG = val * wtCoefficients[fromUnit];
    const finalVal = valueInG / wtCoefficients[toUnit];

    outputWtResult.textContent = `${finalVal.toFixed(2)} ${toUnit}`;
  }

  inputWtVal.addEventListener('input', convertWeight);
  selectWtFrom.addEventListener('change', convertWeight);
  selectWtTo.addEventListener('change', convertWeight);
}

// --- 5. Event Listeners ---
searchInput.addEventListener('input', (e) => {
  searchKeyword = e.target.value;
  filterRecipes();
});

// App Startup
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  fetchRecipes();
  initModalEvents();
  initConverterEvents();
});
