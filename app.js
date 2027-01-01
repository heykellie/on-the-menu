
// ========================================
// ON THE MENU
// Build 0.1 — Application shell
// ========================================

"use strict";


// APPLICATION CONFIGURATION

const APP_VERSION = "0.6.0";

const DEFAULT_CATEGORIES = [
    "Breakfast",
    "Lunch & Dinner",
    "Snacks"
];

const DEFAULT_LOCATIONS = [
    "Fridge",
    "Freezer",
    "Pantry",
    "Other"
];


// APPLICATION STATE

let currentScreen = "menu";
let previousScreen = "menu";

let appData = null;
let selectedMealId = null;
let editorReturnScreen = "library";
let mealDetailReturnScreen = "library";
let saving = false;
let selectedCategoryId = null;
let selectedIngredientId = null;
let selectedLocationId = null;

// ICONS
// Inline SVGs keep the app self-contained.

const icons = {

    x: '<path d="M6 6l12 12M18 6L6 18"/>',

    circle: `
        <circle cx="12" cy="12" r="8"/>
    `,


    up: `
        <path d="M12 19V5"/>
        <path d="m5 12 7-7 7 7"/>
    `,

    down: `
        <path d="M12 5v14"/>
        <path d="m5 12 7 7 7-7"/>
    `,


    plus: `
        <path d="M12 5v14"/>
        <path d="M5 12h14"/>
    `,

    chevron: `
        <path d="m9 18 6-6-6-6"/>
    `,

    notes: `
        <rect x="5" y="3" width="15" height="18" rx="2"/>
        <path d="M9 7h7"/>
        <path d="M9 11h7"/>
        <path d="M9 15h4"/>
    `,

    edit: `
        <path d="m15 5 4 4"/>
        <path d="m4 20 4-1L20 7l-4-4L4 15z"/>
    `,



    menu: `
        <path d="M3 2v7a4 4 0 0 0 8 0V2"/>
        <path d="M7 2v20"/>
        <path d="M21 2c-4 2-6 6-6 11h6"/>
        <path d="M21 2v20"/>
    `,

    library: `
        <path d="M12 7v14"/>
        <path d="M3 4c4-1 6 0 9 3
                 3-3 5-4 9-3v15
                 c-4-1-6 0-9 2
                 -3-2-5-3-9-2z"/>
    `,

    kitchen: `
        <rect x="5" y="2" width="14" height="20" rx="2"/>
        <path d="M5 10h14"/>
        <path d="M9 5v2"/>
        <path d="M9 13v4"/>
    `,

    groceries: `
        <path d="M2 3h3l3 13h12l2-10H6"/>
        <circle cx="9" cy="21" r="1"/>
        <circle cx="19" cy="21" r="1"/>
    `,

    settings: `
        <path d="M10 2h4l.6 3
                 2 .9 2.6-1.7 2.8 2.8
                 -1.7 2.6.9 2 3 .6v4
                 l-3 .6-.9 2 1.7 2.6
                 -2.8 2.8-2.6-1.7
                 -2 .9-.6 3h-4
                 l-.6-3-2-.9-2.6 1.7
                 -2.8-2.8 1.7-2.6
                 -.9-2-3-.6v-4
                 l3-.6.9-2-1.7-2.6
                 2.8-2.8 2.6 1.7
                 2-.9z"
              transform="translate(2 0) scale(.83)"/>
        <circle cx="12" cy="12" r="3"/>
    `,

    clock: `
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 7v5l3 2"/>
    `,

    back: `
        <path d="M19 12H5"/>
        <path d="m12 5-7 7 7 7"/>
    `,

    check: `
        <path d="m5 12 4 4L19 6"/>
    `
};


function icon(name) {
    return `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.8"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">
            ${icons[name] || ""}
        </svg>
    `;
}


// DATA HELPERS

function escapeHTML(value) {

    const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => characters[character]
    );
}


function createId() {

    if (typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    return Array.from(
        crypto.getRandomValues(new Uint8Array(16)),
        byte => byte.toString(16).padStart(2, "0")
    ).join("");
}


function getMeal(id) {

    return appData.meals.find(meal => meal.id === id);
}


function getCategoryName(id) {

    const category = appData.categories.find(
        item => item.id === id
    );

    return category ? category.name : "Uncategorized";
}


async function updateData(change) {

    if (saving) {
        return false;
    }

    saving = true;

    try {

        const updatedData = JSON.parse(
            JSON.stringify(appData)
        );

        change(updatedData);

        await Storage.save(updatedData);

        appData = updatedData;

        return true;

    } catch (error) {

        console.error("Unable to save data:", error);

        alert(
            "Your changes could not be saved. " +
            "Please try again."
        );

        return false;

    } finally {

        saving = false;
    }
}


function showFormError(message) {

    const errorElement =
        document.getElementById("form-error");

    if (errorElement) {
        errorElement.textContent = message;
        errorElement.hidden = false;
    }
}



// SCREEN COMPONENTS

function emptyState(iconName, heading, message, action = "") {
    return `
        <div class="empty-state">
            <div class="empty-icon">
                ${icon(iconName)}
            </div>
            <h2>${heading}</h2>
            <p>${message}</p>
            ${action}
        </div>
    `;
}


// MENU SCREEN


function renderMenu() {

    const availableMeals = appData.meals.filter(
        meal => isMealAvailable(meal)
    );

    const priorityMeals = availableMeals
        .filter(meal => meal.eatFirst)
        .sort((a, b) =>
            a.name.localeCompare(b.name)
        );

    const priorityRows = priorityMeals
        .map(renderMenuMealRow)
        .join("");

    const hideEmpty =
        appData.settings.hideEmptyCategories;

    const sections = appData.categories.map(category => {

        const meals = availableMeals
            .filter(meal =>
                meal.categoryId === category.id
            )
            .sort((a, b) =>
                a.name.localeCompare(b.name)
            );

        if (hideEmpty && meals.length === 0) {
            return "";
        }

        const rows = meals
            .map(renderMenuMealRow)
            .join("");

        return `

            <section class="section">

                <h2 class="section-title">
                    ${escapeHTML(category.name)}
                </h2>

                <div class="meal-list">

                    ${rows || `

                        <p class="empty-row">
                            Nothing on the menu yet.
                        </p>

                    `}

                </div>

            </section>

        `;

    }).join("");

    return `

        <p class="screen-intro menu-intro">
            Here's what's available in your kitchen.
        </p>

        <section class="card eat-first">

            <h2 class="card-heading">
                ${icon("clock")}
                Eat First
            </h2>

            ${priorityRows ? `

                <div class="meal-list">
                    ${priorityRows}
                </div>

            ` : `

                <p class="empty-row">
                    Nothing marked to eat first.
                </p>

            `}

        </section>

        ${availableMeals.length === 0 && hideEmpty ? `

            <p class="muted menu-empty-message">
                Nothing on the menu yet.
            </p>

        ` : ""}

        ${sections}

        <button class="secondary-button"
                data-go-to="library">

            Browse your library

        </button>

    `;
}

function renderMenuMealRow(meal) {

    return `
        <button class="meal-row"
                data-action="view-meal"
                data-id="${escapeHTML(meal.id)}">

            <div class="meal-info">

                <div class="meal-name">
                    ${escapeHTML(meal.name)}
                </div>

                ${meal.eatFirst ? `

                    <div class="meal-meta eat-first-meta">
                        ${icon("clock")}
                        Eat First
                    </div>

                ` : ""}

                ${meal.notes ? `

                    <div class="meal-meta">
                        ${icon("notes")}
                        Prep notes
                    </div>

                ` : ""}

            </div>

            ${icon("chevron")}

        </button>
    `;
}


// LIBRARY SCREEN

function renderLibrary() {

    const toolbar = `
        <div class="toolbar">
            <p class="screen-intro">
                Your collection of meals and snacks.
            </p>

            <button class="primary-button"
                    data-action="add-meal">
                ${icon("plus")}
                Add meal
            </button>
        </div>
    `;

    if (appData.meals.length === 0) {

        return toolbar + emptyState(
            "library",
            "Your library is empty",
            "Add your favorite meals and snacks to get started."
        );
    }

    const sections = appData.categories.map(category => {

        const meals = appData.meals
            .filter(meal => meal.categoryId === category.id)
            .sort((a, b) => a.name.localeCompare(b.name));

        if (
            meals.length === 0 &&
            appData.settings.hideEmptyCategories
        ) {
            return "";
        }

        const rows = meals.map(meal => {

    const available = isMealAvailable(meal);

    const automatic =
        getMealAvailabilityMode(meal) === "automatic";

    return `

        <div class="library-meal-row">

            <button class="library-meal-button"
                    data-action="view-meal"
                    data-id="${escapeHTML(meal.id)}">

                <div class="meal-name">

                    ${escapeHTML(meal.name)}

                </div>

                <div class="availability-mode-label">

                    ${automatic ? "Automatic" : "Manual"}

                </div>

                ${meal.eatFirst ? `

    <div class="meal-meta eat-first-meta">
        ${icon("clock")}
        Eat First
    </div>

` : ""}

                ${meal.notes ? `

                    <div class="meal-meta">
                        ${icon("notes")}
                        Prep notes
                    </div>

                ` : ""}

            </button>

            <button class="stock-button
                           library-availability-button
                           ${available
                               ? "in-stock"
                               : "out-of-stock"}"

                    data-action="toggle-meal-availability"

                    data-id="${escapeHTML(meal.id)}"

                    aria-label="${escapeHTML(
                        meal.name +
                        (available
                            ? ": available. Mark as out."
                            : ": out. Mark as available.")
                        + (automatic
                            ? " This creates a manual override."
                            : "")
                    )}">

                ${icon(available ? "check" : "circle")}

                ${available ? "Available" : "Out"}

            </button>

        </div>
    `;

}).join("");

        return `
            <section class="section">

                <h2 class="section-title">
                    ${escapeHTML(category.name)}
                    <span class="category-count">
                        ${meals.length}
                    </span>
                </h2>

                ${meals.length ? `
                    <div class="meal-list">
                        ${rows}
                    </div>
                ` : `
                    <p class="empty-row">
                        No meals added yet.
                    </p>
                `}

            </section>
        `;

    }).join("");

    return toolbar + sections;
}


// MEAL DETAIL SCREEN

function renderMealDetail() {

    const meal = getMeal(selectedMealId);

    if (!meal) {
        return emptyState(
            "library",
            "Meal not found",
            "Return to your library to select another meal."
        );
    }

    return `
        <div class="detail-card">

            <h2 class="detail-name">
                ${escapeHTML(meal.name)}
            </h2>

            <p class="detail-category">
                ${escapeHTML(getCategoryName(meal.categoryId))}
            </p>
            <div class="detail-availability">

    ${renderAvailabilitySummary(meal)}

</div>

${renderEatFirstToggle(meal)}

${renderMealIngredients(meal)}
            ${meal.notes ? `

                <section class="detail-notes">

                    <h3 class="card-heading">
                        ${icon("notes")}
                        Prep notes
                    </h3>

                    <p>${escapeHTML(meal.notes)}</p>

                </section>

            ` : ""}

        </div>

       <div class="detail-actions">

    <button class="secondary-button"

            data-action="toggle-meal-availability"

            data-id="${escapeHTML(meal.id)}">

        ${icon(isMealAvailable(meal)
            ? "circle"
            : "check")}

        ${isMealAvailable(meal)
            ? "Mark as out"
            : "Mark as available"}

    </button>

    ${getMealAvailabilityMode(meal) === "automatic"
        ? `

            <p class="form-hint">
                Changing availability here creates
                a manual override.
            </p>

        ` : ""}

    <button class="primary-button"
            data-action="edit-meal">

        ${icon("edit")}
        Edit meal

    </button>

    <button class="secondary-button"
            data-go-to="${mealDetailReturnScreen}">

        ${mealDetailReturnScreen === "menu"
            ? "Back to menu"
            : "Back to library"}

    </button>

</div>
    `;
}

// ========================================
// MEAL AVAILABILITY
// ========================================

function getMealAvailabilityMode(meal) {

    if (meal?.availabilityMode === "automatic") {
        return "automatic";
    }

    return meal?.manuallyAvailable
        ? "available"
        : "out";
}


function getMissingIngredients(meal) {

    const ids = meal?.ingredientIds ?? [];

    return ids.filter(id => {

        const ingredient = appData.ingredients.find(
            item => item.id === id
        );

        return !ingredient || !ingredient.inStock;

    }).map(id => {

        const ingredient = appData.ingredients.find(
            item => item.id === id
        );

        return ingredient?.name ?? "Unknown ingredient";
    });
}


function isMealAvailable(meal) {

    const mode = getMealAvailabilityMode(meal);

    if (mode === "automatic") {

        const ids = meal?.ingredientIds ?? [];

        return ids.length > 0 &&
            getMissingIngredients(meal).length === 0;
    }

    return mode === "available";
}

async function toggleMealAvailability(id) {

    if (saving) {
        return;
    }

    const meal = getMeal(id);

    if (!meal) {
        return;
    }

    const nextAvailability = !isMealAvailable(meal);

    const content = document.getElementById(
        "screen-content"
    );

    const scrollPosition = content.scrollTop;

    const success = await updateData(data => {

        const updatedMeal = data.meals.find(
            item => item.id === id
        );

        updatedMeal.availabilityMode = "manual";

        updatedMeal.manuallyAvailable =
            nextAvailability;

        updatedMeal.updatedAt =
            new Date().toISOString();
    });

    if (success) {

        navigateTo(currentScreen);

        content.scrollTop = scrollPosition;
    }
}

// ========================================
// EAT FIRST
// ========================================

async function toggleEatFirst(id) {

    if (saving) {
        return;
    }

    const meal = getMeal(id);

    if (!meal) {
        return;
    }

    const content = document.getElementById(
        "screen-content"
    );

    const scrollPosition = content.scrollTop;

    const success = await updateData(data => {

        const updatedMeal = data.meals.find(
            item => item.id === id
        );

        updatedMeal.eatFirst =
            !updatedMeal.eatFirst;

        updatedMeal.updatedAt =
            new Date().toISOString();
    });

    if (success) {

        navigateTo(currentScreen);

        content.scrollTop = scrollPosition;
    }
}


function renderEatFirstToggle(meal) {

    const prioritized = Boolean(meal.eatFirst);

    return `
        <button class="eat-first-toggle
                       ${prioritized
                           ? "is-priority"
                           : ""}"

                data-action="toggle-eat-first"

                data-id="${escapeHTML(meal.id)}"

                aria-pressed="${prioritized}">

            ${icon("clock")}

            <div class="eat-first-toggle-text">

                <div class="eat-first-toggle-title">
                    Eat First
                </div>

                <div class="eat-first-toggle-description">

                    ${prioritized
                        ? "Prioritized when available"
                        : "Prioritize this meal on your Menu"}

                </div>

            </div>

            ${icon(prioritized ? "check" : "circle")}

        </button>
    `;
}

function getAvailabilityDescription(meal) {

    const mode = getMealAvailabilityMode(meal);

    if (mode === "available") {

        return "Manually marked as available.";
    }

    if (mode === "out") {

        return "Manually marked as out.";
    }

    if (!(meal?.ingredientIds ?? []).length) {

        return "No ingredients linked.";
    }

    const missing = getMissingIngredients(meal);

    if (missing.length) {

        return "Missing: " + missing.join(", ");
    }

    return "All linked ingredients are in stock.";
}


function renderAvailabilitySummary(meal) {

    const available = isMealAvailable(meal);

    return `
        <div class="availability-summary
                     ${available
                         ? "is-available"
                         : "is-unavailable"}">

            <div class="availability-label">

                ${icon(available ? "check" : "circle")}

                ${available
                    ? "Available"
                    : "Out"}

            </div>

            <p class="availability-description">

                ${escapeHTML(
                    getAvailabilityDescription(meal)
                )}

            </p>

        </div>
    `;
}
function renderAvailabilityEditor(meal) {

    const mode = getMealAvailabilityMode(meal);

    const hasIngredients =
        (meal?.ingredientIds ?? []).length > 0;

    return `
        <div class="form-field">

            <h3 class="form-label">
                Availability
            </h3>

            <div id="meal-availability-summary"
                 aria-live="polite">

                ${renderAvailabilitySummary(meal)}

            </div>

            <div class="availability-options">

                <label class="radio-option">

                    <input type="radio"
                           name="mealAvailability"
                           value="automatic"
                           ${mode === "automatic"
                               ? "checked"
                               : ""}
                           ${!hasIngredients
                               ? "disabled"
                               : ""}>

                    <span class="availability-option-text">

                        <span class="availability-option-title">
                            Automatic
                        </span>

                        <span class="availability-option-description">
                            Available when all linked
                            ingredients are in stock.
                        </span>

                    </span>

                </label>

                <label class="radio-option">

                    <input type="radio"
                           name="mealAvailability"
                           value="available"
                           ${mode === "available"
                               ? "checked"
                               : ""}>

                    <span class="availability-option-text">

                        <span class="availability-option-title">
                            Available
                        </span>

                        <span class="availability-option-description">
                            Manually keep this meal
                            on the Menu.
                        </span>

                    </span>

                </label>

                <label class="radio-option">

                    <input type="radio"
                           name="mealAvailability"
                           value="out"
                           ${mode === "out"
                               ? "checked"
                               : ""}>

                    <span class="availability-option-text">

                        <span class="availability-option-title">
                            Out
                        </span>

                        <span class="availability-option-description">
                            Manually keep this meal
                            off the Menu.
                        </span>

                    </span>

                </label>

            </div>

            <p id="automatic-availability-hint"
               class="form-hint"
               ${hasIngredients ? "hidden" : ""}>

                Link ingredients to enable
                automatic availability.

            </p>

        </div>
    `;
}


function updateMealAvailabilityPreview(form) {

    if (!form) {
        return;
    }

    const ingredientIds = Array.from(

        form.querySelectorAll(
            'input[name="ingredientIds"]:checked'
        ),

        input => input.value
    );

    const automatic = form.querySelector(
        'input[name="mealAvailability"][value="automatic"]'
    );

    const out = form.querySelector(
        'input[name="mealAvailability"][value="out"]'
    );

    const hint = document.getElementById(
        "automatic-availability-hint"
    );

    if (automatic) {

        automatic.disabled =
            ingredientIds.length === 0;

        if (automatic.disabled && automatic.checked) {

            out.checked = true;
        }
    }

    if (hint) {

        hint.hidden = ingredientIds.length > 0;
    }

    const mode = form.querySelector(
        'input[name="mealAvailability"]:checked'
    )?.value ?? "out";

    const draft = {

        ingredientIds,

        availabilityMode:
            mode === "automatic"
                ? "automatic"
                : "manual",

        manuallyAvailable:
            mode === "available"
    };

    const summary = document.getElementById(
        "meal-availability-summary"
    );

    if (summary) {

        summary.innerHTML =
            renderAvailabilitySummary(draft);
    }
}

// ========================================
// MEAL INGREDIENT LINKING
// ========================================

function getLinkedIngredients(meal) {

    const ids = meal?.ingredientIds ?? [];

    return appData.ingredients
        .filter(item => ids.includes(item.id))
        .sort((a, b) => a.name.localeCompare(b.name));
}


function renderIngredientStatus(ingredient) {

    return `
        <span class="ingredient-status
                     ${ingredient.inStock
                         ? "in-stock"
                         : "out-of-stock"}">

            ${ingredient.inStock ? "In stock" : "Out"}

        </span>
    `;
}


function renderLinkedIngredientRows(ingredients) {

    return ingredients.map(item => `

        <div class="linked-ingredient-row">

            <span class="linked-ingredient-name">
                ${escapeHTML(item.name)}
            </span>

            ${renderIngredientStatus(item)}

        </div>

    `).join("");
}


function renderSelectedIngredients(ids) {

    const ingredients = appData.ingredients
        .filter(item => ids.includes(item.id))
        .sort((a, b) => a.name.localeCompare(b.name));

    return `
        <p class="selected-ingredients-heading">

            ${ingredients.length}
            ${ingredients.length === 1
                ? "ingredient"
                : "ingredients"}
            selected

        </p>

        ${ingredients.length
            ? renderLinkedIngredientRows(ingredients)
            : `
                <p class="form-hint">
                    No ingredients linked to this meal.
                </p>
            `}
    `;
}


// INGREDIENT PICKER

function renderIngredientPicker(meal) {

    const selectedIds = meal?.ingredientIds ?? [];

    const groups = appData.locations.map(location => {

        const ingredients = appData.ingredients
            .filter(item => item.locationId === location.id)
            .sort((a, b) => a.name.localeCompare(b.name));

        if (!ingredients.length) {
            return "";
        }

        const choices = ingredients.map(item => `

            <div class="ingredient-choice">

                <label class="checkbox-row">

                    <input type="checkbox"
                           name="ingredientIds"
                           value="${escapeHTML(item.id)}"
                           ${selectedIds.includes(item.id)
                               ? "checked"
                               : ""}>

                    <span>
                        ${escapeHTML(item.name)}
                    </span>

                </label>

                ${renderIngredientStatus(item)}

            </div>

        `).join("");

        return `
            <section class="picker-location">

                <h4 class="picker-location-title">
                    ${escapeHTML(location.name)}
                </h4>

                ${choices}

            </section>
        `;

    }).join("");

    return `
        <div class="ingredient-picker"
     id="meal-ingredient-picker">

            <div class="form-field">

                <h3 class="form-label">

                    Ingredients
                    <span class="optional">(optional)</span>

                </h3>

                <p class="form-hint">
                    Select the ingredients needed for this meal.
                </p>

            </div>

            <div class="selected-ingredients"
                 id="selected-ingredients"
                 aria-live="polite">

                ${renderSelectedIngredients(selectedIds)}

            </div>

            ${appData.ingredients.length ? `

                <details>

                    <summary>
                        Choose kitchen ingredients
                    </summary>

                    <div class="picker-content">
                        ${groups}
                    </div>

                </details>

            ` : `

                <p class="form-hint">
                    Your kitchen is empty.
                    Create an ingredient below to get started.
                </p>

            `}
<button class="secondary-button ingredient-create-button"
        type="button"
        data-action="open-inline-ingredient">

    ${icon("plus")}
    Create new ingredient

</button>

<div id="inline-ingredient-container"
     hidden></div>

<p id="ingredient-picker-message"
   class="ingredient-picker-message"
   role="status"
   hidden></p>
        </div>
    `;
}


// UPDATE INGREDIENT SELECTION PREVIEW

function updateIngredientSelection(form) {

    const selectedIds = Array.from(

        form.querySelectorAll(
            'input[name="ingredientIds"]:checked'
        ),

        input => input.value
    );

    const summary = document.getElementById(
        "selected-ingredients"
    );

    if (summary) {

        summary.innerHTML =
            renderSelectedIngredients(selectedIds);
    }
}


// INGREDIENTS IN MEAL DETAILS

function renderMealIngredients(meal) {

    const ingredients = getLinkedIngredients(meal);

    if (!ingredients.length) {
        return "";
    }

    return `
        <section class="detail-ingredients">

            <h3 class="card-heading">
                Ingredients
            </h3>

            ${ingredients.map(item => `

                <div class="linked-ingredient-row">

                    ${icon(item.inStock ? "check" : "circle")}

                    <span class="linked-ingredient-name">
                        ${escapeHTML(item.name)}
                    </span>

                    ${renderIngredientStatus(item)}

                </div>

            `).join("")}

        </section>
    `;
}

// ========================================
// INLINE INGREDIENT CREATION
// ========================================

function openInlineIngredient() {

    const container = document.getElementById(
        "inline-ingredient-container"
    );

    const openButton = document.querySelector(
        '[data-action="open-inline-ingredient"]'
    );

    const message = document.getElementById(
        "ingredient-picker-message"
    );

    if (!container || !openButton) {
        return;
    }

    const options = appData.locations.map(location => `

        <option value="${escapeHTML(location.id)}">
            ${escapeHTML(location.name)}
        </option>

    `).join("");

    container.innerHTML = `

        <div class="inline-ingredient-panel">

            <h4 class="inline-ingredient-heading">
                New ingredient
            </h4>

            <div class="form-field">

                <label class="form-label"
                       for="inline-ingredient-name">

                    Ingredient name

                </label>

                <input class="form-input"
                       id="inline-ingredient-name"
                       type="text"
                       maxlength="120"
                       placeholder="e.g. Honey">

            </div>

            <div class="form-field">

                <label class="form-label"
                       for="inline-ingredient-location">

                    Kitchen location

                </label>

                <select class="form-select"
                        id="inline-ingredient-location">

                    ${options}

                </select>

            </div>

            <label class="checkbox-row">

                <input type="checkbox"
                       id="inline-ingredient-stock"
                       checked>

                Currently in stock

            </label>

            <p class="form-hint">
                This ingredient will be saved to your
                Kitchen immediately.
            </p>

            <p id="inline-ingredient-error"
               class="form-error"
               role="alert"
               hidden></p>

            <div class="form-actions">

                <button class="primary-button"
                        type="button"
                        data-action="save-inline-ingredient">

                    Add to kitchen &amp; meal

                </button>

                <button class="text-button"
                        type="button"
                        data-action="cancel-inline-ingredient">

                    Cancel

                </button>

            </div>

        </div>
    `;

    container.hidden = false;
    openButton.hidden = true;

    if (message) {
        message.hidden = true;
    }

    document.getElementById(
        "inline-ingredient-name"
    ).focus();
}


function closeInlineIngredient() {

    const container = document.getElementById(
        "inline-ingredient-container"
    );

    const openButton = document.querySelector(
        '[data-action="open-inline-ingredient"]'
    );

    if (container) {

        container.innerHTML = "";
        container.hidden = true;
    }

    if (openButton) {

        openButton.hidden = false;
        openButton.focus();
    }
}


function showInlineIngredientError(message) {

    const error = document.getElementById(
        "inline-ingredient-error"
    );

    if (error) {

        error.textContent = message;
        error.hidden = false;
    }
}
async function saveInlineIngredient() {

    if (saving) {
        return;
    }

    const nameInput = document.getElementById(
        "inline-ingredient-name"
    );

    const locationInput = document.getElementById(
        "inline-ingredient-location"
    );

    const stockInput = document.getElementById(
        "inline-ingredient-stock"
    );

    const form = document.getElementById("meal-form");

    const picker = document.getElementById(
        "meal-ingredient-picker"
    );

    if (
        !nameInput ||
        !locationInput ||
        !stockInput ||
        !form ||
        !picker
    ) {
        return;
    }

    const name = nameInput.value.trim();
    const locationId = locationInput.value;
    const inStock = stockInput.checked;

    if (!name) {

        showInlineIngredientError(
            "Please enter an ingredient name."
        );

        return;
    }

    if (!appData.locations.some(
        location => location.id === locationId
    )) {

        showInlineIngredientError(
            "Please select a valid kitchen location."
        );

        return;
    }

    const duplicate = appData.ingredients.some(
        item =>
            item.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {

        showInlineIngredientError(
            "This ingredient already exists in your kitchen. " +
            "Select it from your existing ingredients instead."
        );

        return;
    }

    const selectedIds = Array.from(

        form.querySelectorAll(
            'input[name="ingredientIds"]:checked'
        ),

        input => input.value
    );

    const pickerWasOpen =
        picker.querySelector("details")?.open ?? false;

    const ingredient = {

        id: createId(),
        name,
        locationId,
        inStock,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    const controls = Array.from(
        form.querySelectorAll(
            "input, select, textarea, button"
        )
    ).map(element => ({
        element,
        wasDisabled: element.disabled
    }));

    controls.forEach(({ element }) => {

        element.disabled = true;
    });

    const success = await updateData(data => {

    data.ingredients.push(ingredient);

    syncGroceryWithStock(
        data,
        ingredient.id
    );
});

    controls.forEach(({ element, wasDisabled }) => {

        element.disabled = wasDisabled;
    });

    if (!success) {
        return;
    }

    selectedIds.push(ingredient.id);

    picker.outerHTML = renderIngredientPicker({
        ingredientIds: selectedIds
    });

    updateMealAvailabilityPreview(form);

    const updatedPicker = document.getElementById(
        "meal-ingredient-picker"
    );

    const details = updatedPicker.querySelector(
        "details"
    );

    if (details) {

        details.open = pickerWasOpen;
    }

    const message = document.getElementById(
        "ingredient-picker-message"
    );

    if (message) {

        message.textContent =
            ingredient.name +
            " added to your kitchen and selected for this meal.";

        message.hidden = false;
    }

    updatedPicker.querySelector(
        '[data-action="open-inline-ingredient"]'
    )?.focus();
}

// MEAL EDITOR

function renderMealEditor() {

    const meal = selectedMealId
        ? getMeal(selectedMealId)
        : null;

    const options = appData.categories.map(category => `

        <option value="${escapeHTML(category.id)}"
            ${meal?.categoryId === category.id
                ? "selected"
                : ""}>

            ${escapeHTML(category.name)}

        </option>

    `).join("");

    return `
        <form id="meal-form" class="editor-form">

            <div class="form-field">

                <label class="form-label"
                       for="meal-name">
                    Meal name
                </label>

                <input class="form-input"
                       id="meal-name"
                       name="name"
                       type="text"
                       maxlength="120"
                       placeholder="e.g. Cheese & crackers"
                       value="${escapeHTML(meal?.name ?? "")}"
                       required>

            </div>

            <div class="form-field">

                <label class="form-label"
                       for="meal-category">
                    Category
                </label>

                <select class="form-select"
                        id="meal-category"
                        name="categoryId"
                        required>
                    ${options}
                </select>

            </div>
${renderIngredientPicker(meal)}
${renderAvailabilityEditor(meal)}
            <div class="form-field">

                <label class="form-label"
                       for="meal-notes">
                    Prep notes
                    <span class="optional">(optional)</span>
                </label>

                <textarea class="form-textarea"
                          id="meal-notes"
                          name="notes"
                          maxlength="4000"
                          placeholder="Anything to remember before preparing this meal?"
                >${escapeHTML(meal?.notes ?? "")}</textarea>

                <p class="form-hint">
                    Preparation reminders, cooking instructions,
                    or anything else worth remembering.
                </p>

            </div>

            <p id="form-error"
               class="form-error"
               role="alert"
               hidden></p>

            <div class="form-actions">

                <button class="primary-button"
                        type="submit">
                    Save meal
                </button>

                <button class="text-button"
                        type="button"
                        data-action="cancel-editor">
                    Cancel
                </button>

                ${meal ? `

                    <button class="danger-button"
                            type="button"
                            data-action="delete-meal">
                        Delete meal
                    </button>

                ` : ""}

            </div>

        </form>
    `;
}


// SAVE MEAL

async function saveMeal(form) {

    if (saving) {
        return;
    }

    const fields = new FormData(form);

    const name = String(fields.get("name") ?? "").trim();

    const categoryId = String(
        fields.get("categoryId") ?? ""
    );

    const notes = String(
        fields.get("notes") ?? ""
    ).trim();

const ingredientIds = [
    ...new Set(
        fields.getAll("ingredientIds").map(String)
    )
].filter(id =>
    appData.ingredients.some(item => item.id === id)
);

    if (!name) {
        showFormError("Please enter a meal name.");
        return;
    }

    if (!appData.categories.some(
        category => category.id === categoryId
    )) {
        showFormError("Please select a valid category.");
        return;
    }
let availabilityChoice = String(
    fields.get("mealAvailability") ?? "out"
);

if (![
    "automatic",
    "available",
    "out"
].includes(availabilityChoice)) {

    availabilityChoice = "out";
}

if (
    availabilityChoice === "automatic" &&
    ingredientIds.length === 0
) {

    availabilityChoice = "out";
}

const availabilityMode =
    availabilityChoice === "automatic"
        ? "automatic"
        : "manual";

const manuallyAvailable =
    availabilityChoice === "available";

    const existingMeal = selectedMealId
        ? getMeal(selectedMealId)
        : null;

    const meal = {

        ...(existingMeal || {
            id: createId(),
            ingredientIds: [],
            availabilityMode: "manual",
            manuallyAvailable: false,
            eatFirst: false,
            createdAt: new Date().toISOString()
        }),


name,
categoryId,
notes,
ingredientIds,
availabilityMode,
manuallyAvailable,
updatedAt: new Date().toISOString()

    };

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    const success = await updateData(data => {

        const index = data.meals.findIndex(
            item => item.id === meal.id
        );

        if (index === -1) {
            data.meals.push(meal);
        } else {
            data.meals[index] = meal;
        }
    });

    submitButton.disabled = false;

    if (success) {
        selectedMealId = meal.id;
        navigateTo("meal-detail");
    }
}



// MEAL DELETION SCREEN

function renderMealDeletion() {

    const meal = getMeal(selectedMealId);

    if (!meal) {
        return emptyState(
            "library",
            "Meal not found",
            "Return to your library to select another meal."
        );
    }

    return `
        <div class="editor-form">

            <div class="warning-card">

                Delete
                <strong>${escapeHTML(meal.name)}</strong>
                from your library?

                <p style="margin-top: 8px;">
                    This cannot be undone.
                </p>

            </div>

            <div class="form-actions">

                <button class="danger-button"
                        data-action="confirm-delete-meal">

                    Delete meal

                </button>

                <button class="text-button"
                        data-go-to="meal-editor">

                    Cancel

                </button>

            </div>

        </div>
    `;
}


// DELETE MEAL

async function deleteMeal() {

    if (saving) {
        return;
    }

    const meal = getMeal(selectedMealId);

    if (!meal) {
        return;
    }

    const success = await updateData(data => {

        data.meals = data.meals.filter(
            item => item.id !== meal.id
        );
    });

    if (success) {

        selectedMealId = null;

        navigateTo("library");
    }
}





// KITCHEN SCREEN

function renderKitchen() {

    const toolbar = `
        <div class="toolbar">

            <p class="screen-intro">
                What's in your kitchen?
            </p>

            <button class="primary-button"
                    data-action="add-ingredient">

                ${icon("plus")}
                Add ingredient

            </button>

        </div>
    `;

    if (appData.ingredients.length === 0) {

        return toolbar + emptyState(
            "kitchen",
            "Your kitchen is empty",
            "Add ingredients and foods to keep track of what you have."
        );
    }

    const sections = appData.locations.map(location => {

        const ingredients = appData.ingredients
            .filter(item => item.locationId === location.id)
            .sort((a, b) => a.name.localeCompare(b.name));

        const inStockCount = ingredients.filter(
            item => item.inStock
        ).length;

        const rows = ingredients.map(item => `

            <div class="ingredient-row">

            <button class="ingredient-name-button"

        data-action="edit-ingredient"

        data-id="${escapeHTML(item.id)}">

    <span class="ingredient-name-text">

        ${escapeHTML(item.name)}

    </span>

    ${renderIngredientGroceryIndicator(
        item.id
    )}

</button>

                <button class="stock-button
                               ${item.inStock
                                   ? "in-stock"
                                   : "out-of-stock"}"
                        data-action="toggle-stock"
                        data-id="${escapeHTML(item.id)}"
                        aria-label="${escapeHTML(item.name)}:
                            ${item.inStock
                                ? "in stock. Mark as out"
                                : "out of stock. Mark as in stock"}">

                    ${icon(item.inStock ? "check" : "circle")}

                    ${item.inStock ? "In stock" : "Out"}

                </button>

            </div>

        `).join("");

        return `
            <section class="section">

                <div class="location-heading">

                    <h2 class="section-title">
                        ${escapeHTML(location.name)}
                    </h2>

                    <span class="location-count">
                        ${inStockCount}/${ingredients.length}
                        in stock
                    </span>

                </div>

                ${ingredients.length ? `

                    <div class="ingredient-list">
                        ${rows}
                    </div>

                ` : `

                    <p class="empty-row">
                        No ingredients added yet.
                    </p>

                `}

            </section>
        `;

    }).join("");

    return toolbar + sections;
}



// GROCERIES SCREEN

function renderGroceryRow(item) {

    const ingredient = getIngredient(
        item.ingredientId
    );

    if (!ingredient) {
        return "";
    }

    const status = item.purchased

        ? "In stock"

        : ingredient.inStock

            ? "Restocking · Still in stock"

            : "Out of stock";

    return `

        <div class="grocery-row
                    ${item.purchased
                        ? "is-purchased"
                        : ""}">

            <label class="checkbox-row grocery-checkbox">

                <input type="checkbox"

                       data-grocery-id="${escapeHTML(
                           ingredient.id
                       )}"

                       ${item.purchased
                           ? "checked"
                           : ""}>

                <span class="grocery-item-info">

                    <span class="grocery-item-name">

                        ${escapeHTML(ingredient.name)}

                    </span>

                    <span class="grocery-item-status">

                        ${status}

                    </span>

                </span>

            </label>

            ${!item.purchased ? `

                <button class="small-icon-button"

                        data-action="remove-grocery"

                        data-id="${escapeHTML(
                            ingredient.id
                        )}"

                        aria-label="${escapeHTML(
                            "Remove " + ingredient.name +
                            " without purchasing"
                        )}">

                    ${icon("x")}

                </button>

            ` : ""}

        </div>
    `;
}

function renderGroceries() {

    const groceries = appData.groceries

        .filter(item =>
            getIngredient(item.ingredientId)
        )

        .sort((a, b) =>

            getIngredient(a.ingredientId).name
                .localeCompare(
                    getIngredient(b.ingredientId).name
                )
        );

    const pending = groceries.filter(
        item => !item.purchased
    );

    const purchased = groceries.filter(
        item => item.purchased
    );

    const pendingRows = pending
        .map(renderGroceryRow)
        .join("");

    const purchasedRows = purchased
        .map(renderGroceryRow)
        .join("");

    return `

        <div class="toolbar">

    <p class="screen-intro">

        ${pending.length}
        ${pending.length === 1 ? "item" : "items"}
        to pick up

    </p>

    <button class="primary-button"
            data-go-to="grocery-add">

        ${icon("plus")}
        Add item

    </button>

</div>

        <section class="section">

            <h2 class="section-title">
                Shopping list
            </h2>

            ${pendingRows ? `

                <div class="grocery-list">
                    ${pendingRows}
                </div>

            ` : emptyState(

                "groceries",

                purchased.length
                    ? "Shopping complete!"
                    : "All stocked up?",

                purchased.length
                    ? "Nothing left to pick up."
                    : "Your grocery list is empty."

            )}

        </section>

        ${purchased.length ? `

            <section class="section">

                <div class="grocery-section-heading">

                    <h2 class="section-title">
                        Purchased
                    </h2>

                    <button class="text-button"
                            data-action="clear-purchased">

                        Clear purchased

                    </button>

                </div>

                <div class="grocery-list">
                    ${purchasedRows}
                </div>

                <div id="clear-purchased-confirmation"
                     class="card grocery-confirmation"
                     hidden>

                    <h3 class="card-heading">
                        Clear purchased items?
                    </h3>

                    <p class="muted">

                        Your ingredients will remain
                        in stock in Kitchen.

                    </p>

                    <button class="primary-button"
                            data-action="confirm-clear-purchased">

                        Clear purchased

                    </button>

                    <button class="secondary-button"
                            data-action="cancel-clear-purchased">

                        Cancel

                    </button>

                </div>

            </section>

        ` : ""}

        <p class="grocery-footer">

            Checking off an item updates its
            stock status in Kitchen.

        </p>

    `;
}


// SETTINGS SCREEN

function renderSettings() {
    return `
        <section class="section">
            <h2 class="section-title">Organization</h2>

            <div class="settings-group">
                
<button class="settings-row settings-link"
        data-go-to="categories">

    <span class="settings-row-label">
        Meal categories
    </span>

    ${icon("chevron")}

</button>


                
<button class="settings-row settings-link"
        data-go-to="locations">

    <span class="settings-row-label">
        Kitchen locations
    </span>

    ${icon("chevron")}

</button>

        </section>

        <section class="section">
            <h2 class="section-title">Data & Backup</h2>

            <div class="settings-group">
                <div class="settings-row">
                    <span class="settings-row-label">
                        Export backup
                    </span>
                    <span class="settings-row-detail">
                        Coming soon
                    </span>
                </div>

                <div class="settings-row">
                    <span class="settings-row-label">
                        Restore backup
                    </span>
                    <span class="settings-row-detail">
                        Coming soon
                    </span>
                </div>
            </div>
        </section>

        <section class="section">
            <h2 class="section-title">Appearance</h2>

            <div class="settings-group">
                <div class="settings-row">
                    <span class="settings-row-label">
                        Theme
                    </span>
                    <span class="settings-row-detail">
                        Deep Teal
                    </span>
                </div>

                <div class="settings-row">
                    <span class="settings-row-label">
                        Display mode
                    </span>
                    <span class="settings-row-detail">
                        Light
                    </span>
                </div>
            </div>
        </section>

        <p class="version">
            On the Menu<br>
            Development build ${APP_VERSION}
        </p>
    `;
}



// ========================================
// CATEGORY MANAGEMENT
// ========================================

function getCategory(id) {

    return appData.categories.find(
        category => category.id === id
    );
}


function countCategoryMeals(id) {

    return appData.meals.filter(
        meal => meal.categoryId === id
    ).length;
}


// CATEGORY LIST

function renderCategories() {

    const rows = appData.categories.map(
        (category, index) => {

            const count = countCategoryMeals(category.id);

            return `
                <div class="organization-row">

                    <div class="organization-info">

                        <div class="organization-name">
                            ${escapeHTML(category.name)}
                        </div>

                        <div class="organization-count">
                            ${count}
                            ${count === 1 ? "meal" : "meals"}
                        </div>

                    </div>

                    <div class="organization-actions">

                        <button class="small-icon-button"
                                data-action="move-category-up"
                                data-id="${escapeHTML(category.id)}"
                                aria-label="Move ${escapeHTML(category.name)} up"
                                ${index === 0 ? "disabled" : ""}>

                            ${icon("up")}

                        </button>

                        <button class="small-icon-button"
                                data-action="move-category-down"
                                data-id="${escapeHTML(category.id)}"
                                aria-label="Move ${escapeHTML(category.name)} down"
                                ${index === appData.categories.length - 1
                                    ? "disabled"
                                    : ""}>

                            ${icon("down")}

                        </button>

                        <button class="small-icon-button"
                                data-action="edit-category"
                                data-id="${escapeHTML(category.id)}"
                                aria-label="Edit ${escapeHTML(category.name)}">

                            ${icon("edit")}

                        </button>

                    </div>

                </div>
            `;
        }
    ).join("");

    return `
        <p class="screen-intro">
            Organize your library and choose the order
            categories appear on your menu.
        </p>

        <div class="organization-list">
            ${rows}
        </div>

        <div class="form-actions">

            <button class="primary-button"
                    data-action="add-category">

                ${icon("plus")}
                Add category

            </button>

        </div>

        <section class="section"
                 style="margin-top: 28px;">

            <h2 class="section-title">Display</h2>

            <div class="card">

                <label class="checkbox-row">

                    <input type="checkbox"
                           id="hide-empty-categories"
                           ${appData.settings.hideEmptyCategories
                               ? "checked"
                               : ""}>

                    <span>Hide empty categories</span>

                </label>

                <p class="form-hint">
                    Applies to your Menu and Library,
                    not category management.
                </p>

            </div>

        </section>
    `;
}


// CATEGORY EDITOR

function renderCategoryEditor() {

    const category = selectedCategoryId
        ? getCategory(selectedCategoryId)
        : null;

    const isLastCategory =
        appData.categories.length === 1;

    return `
        <form id="category-form" class="editor-form">

            <div class="form-field">

                <label class="form-label"
                       for="category-name">

                    Category name

                </label>

                <input class="form-input"
                       id="category-name"
                       name="name"
                       type="text"
                       maxlength="60"
                       placeholder="e.g. Desserts"
                       value="${escapeHTML(category?.name ?? "")}"
                       required>

            </div>

            ${category ? `
                <p class="form-hint">
                    Renaming this category will not
                    affect the meals assigned to it.
                </p>
            ` : ""}

            <p id="form-error"
               class="form-error"
               role="alert"
               hidden></p>

            <div class="form-actions">

                <button class="primary-button"
                        type="submit">

                    Save category

                </button>

                <button class="text-button"
                        type="button"
                        data-go-to="categories">

                    Cancel

                </button>

                ${category ? `

                    <button class="danger-button"
                            type="button"
                            data-action="delete-category"
                            ${isLastCategory ? "disabled" : ""}>

                        Delete category

                    </button>

                    ${isLastCategory ? `
                        <p class="form-hint">
                            You must keep at least one category.
                        </p>
                    ` : ""}

                ` : ""}

            </div>

        </form>
    `;
}


// SAVE CATEGORY

async function saveCategory(form) {

    if (saving) {
        return;
    }

    const fields = new FormData(form);

    const name = String(
        fields.get("name") ?? ""
    ).trim();

    if (!name) {
        showFormError("Please enter a category name.");
        return;
    }

    const duplicate = appData.categories.some(
        category =>
            category.id !== selectedCategoryId &&
            category.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        showFormError("A category with that name already exists.");
        return;
    }

    const categoryId =
        selectedCategoryId || createId();

    const success = await updateData(data => {

        const category = data.categories.find(
            item => item.id === categoryId
        );

        if (category) {

            category.name = name;

        } else {

            data.categories.push({
                id: categoryId,
                name
            });
        }
    });

    if (success) {

        selectedCategoryId = null;

        navigateTo("categories");
    }
}


// REORDER CATEGORIES

async function moveCategory(id, direction) {

    if (saving) {
        return;
    }

    const index = appData.categories.findIndex(
        category => category.id === id
    );

    const target = index + direction;

    if (
        index < 0 ||
        target < 0 ||
        target >= appData.categories.length
    ) {
        return;
    }

    const scrollPosition =
        document.getElementById("screen-content").scrollTop;

    const success = await updateData(data => {

        const [category] =
            data.categories.splice(index, 1);

        data.categories.splice(target, 0, category);
    });

    if (success) {

        navigateTo("categories");

        document.getElementById(
            "screen-content"
        ).scrollTop = scrollPosition;
    }
}


// CATEGORY DELETION SCREEN

function renderCategoryDeletion() {

    const category = getCategory(selectedCategoryId);

    if (!category || appData.categories.length <= 1) {

        return `
            <p class="form-error">
                This category cannot be deleted.
            </p>

            <button class="secondary-button"
                    data-go-to="categories">
                Back to categories
            </button>
        `;
    }

    const count = countCategoryMeals(category.id);

    const options = appData.categories
        .filter(item => item.id !== category.id)
        .map(item => `

            <option value="${escapeHTML(item.id)}">
                ${escapeHTML(item.name)}
            </option>

        `).join("");

    return `
        <form id="delete-category-form"
              class="editor-form">

            <div class="warning-card">

                Delete the category
                <strong>${escapeHTML(category.name)}</strong>?

                ${count > 0 ? `

                    <p style="margin-top: 8px;">
                        This category contains ${count}
                        ${count === 1 ? "meal" : "meals"}.
                        Choose another category for them below.
                        Your meals will not be deleted.
                    </p>

                ` : `

                    <p style="margin-top: 8px;">
                        This category contains no meals.
                    </p>

                `}

            </div>

            ${count > 0 ? `

                <div class="form-field">

                    <label class="form-label"
                           for="destination-category">

                        Move meals to

                    </label>

                    <select class="form-select"
                            id="destination-category"
                            name="destination"
                            required>

                        <option value="">
                            Select a category
                        </option>

                        ${options}

                    </select>

                </div>

            ` : ""}

            <p id="form-error"
               class="form-error"
               role="alert"
               hidden></p>

            <div class="form-actions">

                <button class="danger-button"
                        type="submit">

                    Delete category

                </button>

                <button class="text-button"
                        type="button"
                        data-go-to="category-editor">

                    Cancel

                </button>

            </div>

        </form>
    `;
}


// DELETE CATEGORY AND PRESERVE MEALS

async function deleteCategory(form) {

    if (saving) {
        return;
    }

    const category = getCategory(selectedCategoryId);

    if (!category || appData.categories.length <= 1) {
        return;
    }

    const fields = new FormData(form);

    const destination = String(
        fields.get("destination") ?? ""
    );

    const count = countCategoryMeals(category.id);

    if (count > 0) {

        const validDestination = appData.categories.some(
            item =>
                item.id === destination &&
                item.id !== category.id
        );

        if (!validDestination) {

            showFormError(
                "Please choose a category for the existing meals."
            );

            return;
        }
    }

    const success = await updateData(data => {

        data.meals.forEach(meal => {

            if (meal.categoryId === category.id) {

                meal.categoryId = destination;

                meal.updatedAt =
                    new Date().toISOString();
            }
        });

        data.categories = data.categories.filter(
            item => item.id !== category.id
        );
    });

    if (success) {

        selectedCategoryId = null;

        navigateTo("categories");
    }
}


// DISPLAY PREFERENCES

async function handleScreenChange(event) {
    if (event.target.matches(
    'input[type="checkbox"][data-grocery-id]'
)) {

    const checkbox = event.target;

    const id = checkbox.dataset.groceryId;

    const grocery = getGroceryItem(id);

    if (!grocery) {
        return;
    }

    checkbox.checked = Boolean(grocery.purchased);

    if (saving) {
        return;
    }

    checkbox.disabled = true;

    try {

        await toggleGroceryPurchased(id);

    } finally {

        checkbox.disabled = false;
    }

    return;
}

    if (
        event.target.form?.id === "meal-form"
    ) {

        if (event.target.name === "ingredientIds") {

            updateIngredientSelection(
                event.target.form
            );

            updateMealAvailabilityPreview(
                event.target.form
            );

            return;
        }

        if (
            event.target.name === "mealAvailability"
        ) {

            updateMealAvailabilityPreview(
                event.target.form
            );

            return;
        }
    }

    if (event.target.id !== "hide-empty-categories") {
        return;
    }

if (event.target.id !== "hide-empty-categories") {
return;
}

    const checkbox = event.target;

    const checked = checkbox.checked;

    checkbox.disabled = true;

    const success = await updateData(data => {

        data.settings.hideEmptyCategories = checked;
    });

    checkbox.checked = success
        ? checked
        : appData.settings.hideEmptyCategories;

    checkbox.disabled = false;
}

// ========================================
// GROCERY MANAGEMENT
// ========================================

function getGroceryItem(ingredientId) {

    return appData.groceries.find(
        item => item.ingredientId === ingredientId
    );
}

function renderIngredientGroceryIndicator(id) {

    const grocery = getGroceryItem(id);

    if (!grocery || grocery.purchased) {

        return "";
    }

    return `

        <span class="ingredient-grocery-meta">

            ${icon("groceries")}

            On grocery list

        </span>

    `;
}

function addGroceryRecord(data, ingredientId) {

    const existing = data.groceries.find(
        item => item.ingredientId === ingredientId
    );

    if (existing && !existing.purchased) {
        return;
    }

    const record = {

        ingredientId,

        addedAt: new Date().toISOString(),

        purchased: false,

        purchasedAt: null,

        previousStock: null
    };

    if (existing) {

        Object.assign(existing, record);

    } else {

        data.groceries.push(record);
    }
}


function removeGroceryRecord(data, ingredientId) {

    data.groceries = data.groceries.filter(
        item => item.ingredientId !== ingredientId
    );
}


function syncGroceryWithStock(data, ingredientId) {

    const ingredient = data.ingredients.find(
        item => item.id === ingredientId
    );

    if (!ingredient) {

        removeGroceryRecord(data, ingredientId);

        return;
    }

    if (!ingredient.inStock) {

        addGroceryRecord(data, ingredientId);

    } else {

        removeGroceryRecord(data, ingredientId);
    }
}

async function toggleGroceryPurchased(id) {

    if (saving) {
        return;
    }

    const grocery = getGroceryItem(id);

    const ingredient = getIngredient(id);

    if (!grocery || !ingredient) {
        return;
    }

    const content = document.getElementById(
        "screen-content"
    );

    const scrollPosition = content.scrollTop;

    const success = await updateData(data => {

        const item = data.groceries.find(
            entry => entry.ingredientId === id
        );

        const kitchenItem = data.ingredients.find(
            entry => entry.id === id
        );

        if (item.purchased) {

            kitchenItem.inStock =
                item.previousStock === true;

            item.purchased = false;

            item.purchasedAt = null;

            item.previousStock = null;

        } else {

            item.previousStock =
                kitchenItem.inStock;

            kitchenItem.inStock = true;

            item.purchased = true;

            item.purchasedAt =
                new Date().toISOString();
        }

        kitchenItem.updatedAt =
            new Date().toISOString();
    });

    if (success) {

        navigateTo("groceries");

        content.scrollTop = scrollPosition;
    }
}


async function removeGroceryItem(id) {

    if (saving || !getGroceryItem(id)) {
        return;
    }

    const content = document.getElementById(
        "screen-content"
    );

    const scrollPosition = content.scrollTop;

    const success = await updateData(data => {

        removeGroceryRecord(data, id);
    });

    if (success) {

        navigateTo("groceries");

        content.scrollTop = scrollPosition;
    }
}
function showClearPurchasedConfirmation() {

    const confirmation = document.getElementById(
        "clear-purchased-confirmation"
    );

    if (confirmation) {

        confirmation.hidden = false;

        confirmation.scrollIntoView({
            block: "nearest"
        });

        confirmation.querySelector("button")?.focus();
    }
}


function cancelClearPurchased() {

    const confirmation = document.getElementById(
        "clear-purchased-confirmation"
    );

    if (confirmation) {

        confirmation.hidden = true;
    }

    document.querySelector(
        '[data-action="clear-purchased"]'
    )?.focus();
}


async function clearPurchasedGroceries() {

    if (saving) {
        return;
    }

    const success = await updateData(data => {

        data.groceries = data.groceries.filter(
            item => !item.purchased
        );
    });

    if (success) {

        navigateTo("groceries");
    }
}

async function initializeGroceries() {

    const updatedData = JSON.parse(
        JSON.stringify(appData)
    );

    const ingredientIds = new Set(

        updatedData.ingredients.map(
            ingredient => ingredient.id
        )
    );

    const originalCount =
        updatedData.groceries.length;

    updatedData.groceries =
        updatedData.groceries.filter(

            item => ingredientIds.has(
                item.ingredientId
            )
        );

    let changed =

        originalCount !==
        updatedData.groceries.length;

    if (!updatedData.settings.groceriesInitialized) {

        updatedData.ingredients.forEach(ingredient => {

            if (!ingredient.inStock) {

                addGroceryRecord(
                    updatedData,
                    ingredient.id
                );
            }
        });

        updatedData.settings.groceriesInitialized =
            true;

        changed = true;
    }

    if (changed) {

        await Storage.save(updatedData);

        appData = updatedData;
    }
}

function renderGroceryAdd() {

    const availableIngredients = appData.ingredients

        .filter(ingredient => {

            const grocery = getGroceryItem(
                ingredient.id
            );

            return !grocery || grocery.purchased;
        })

        .sort((a, b) =>
            a.name.localeCompare(b.name)
        );

    const ingredientOptions = availableIngredients

        .map(ingredient => {

            const grocery = getGroceryItem(
                ingredient.id
            );

            const status = grocery?.purchased

                ? "Purchased"

                : ingredient.inStock
                    ? "In stock"
                    : "Out";

            return `

                <option value="${escapeHTML(
                    ingredient.id
                )}">

                    ${escapeHTML(ingredient.name)}
                    · ${status}

                </option>

            `;

        }).join("");

    const locationOptions = appData.locations

        .map(location => `

            <option value="${escapeHTML(location.id)}">

                ${escapeHTML(location.name)}

            </option>

        `).join("");

    return `

        <section class="card grocery-add-card">

            <h2 class="card-heading">
                Existing ingredient
            </h2>

            <form id="grocery-existing-form"
                  class="grocery-add-form">

                <p class="muted">

                    Choose something already
                    in your Kitchen.

                </p>

                <div class="form-field">

                    <label class="form-label"
                           for="grocery-ingredient">

                        Ingredient

                    </label>

                    <select id="grocery-ingredient"
                            name="ingredientId"
                            class="form-select"
                            required
                            ${!availableIngredients.length
                                ? "disabled"
                                : ""}>

                        <option value="">

                            Choose an ingredient

                        </option>

                        ${ingredientOptions}

                    </select>

                </div>

                ${!availableIngredients.length ? `

                    <p class="form-hint">

                        No existing ingredients
                        available to add.

                    </p>

                ` : ""}

                <p id="grocery-existing-error"
                   class="form-error"
                   role="alert"
                   hidden></p>

                <button class="primary-button"
                        type="submit"
                        ${!availableIngredients.length
                            ? "disabled"
                            : ""}>

                    Add to groceries

                </button>

            </form>

        </section>

        <div class="grocery-add-divider">
            or
        </div>

        <section class="card grocery-add-card">

            <h2 class="card-heading">
                New ingredient
            </h2>

            <form id="grocery-new-form"
                  class="grocery-add-form">

                <div class="form-field">

                    <label class="form-label"
                           for="grocery-new-name">

                        Ingredient name

                    </label>

                    <input id="grocery-new-name"
                           name="name"
                           class="form-input"
                           type="text"
                           maxlength="120"
                           placeholder="e.g. Strawberries"
                           required>

                </div>

                <div class="form-field">

                    <label class="form-label"
                           for="grocery-new-location">

                        Kitchen location

                    </label>

                    <select id="grocery-new-location"
                            name="locationId"
                            class="form-select"
                            required>

                        ${locationOptions}

                    </select>

                </div>

                <p class="form-hint">

                    This ingredient will be added
                    to Kitchen as out of stock.

                </p>

                <p id="grocery-new-error"
                   class="form-error"
                   role="alert"
                   hidden></p>

                <button class="primary-button"
                        type="submit">

                    Create &amp; add to groceries

                </button>

            </form>

        </section>

        <div class="form-actions">

            <button class="secondary-button"
                    data-go-to="groceries">

                Cancel

            </button>

        </div>

    `;
}

function showGroceryFormError(id, message) {

    const error = document.getElementById(id);

    if (error) {

        error.textContent = message;

        error.hidden = false;
    }
}

async function saveExistingGrocery(form) {

    if (saving) {
        return;
    }

    const fields = new FormData(form);

    const id = String(
        fields.get("ingredientId") ?? ""
    );

    const ingredient = getIngredient(id);

    if (!ingredient) {

        showGroceryFormError(
            "grocery-existing-error",
            "Please choose an ingredient."
        );

        return;
    }

    const grocery = getGroceryItem(id);

    if (grocery && !grocery.purchased) {

        showGroceryFormError(
            "grocery-existing-error",
            "This ingredient is already on your grocery list."
        );

        return;
    }

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    const success = await updateData(data => {

        addGroceryRecord(data, id);
    });

    submitButton.disabled = false;

    if (success) {

        navigateTo("groceries");
    }
}

async function saveNewGrocery(form) {

    if (saving) {
        return;
    }

    const fields = new FormData(form);

    const name = String(
        fields.get("name") ?? ""
    ).trim();

    const locationId = String(
        fields.get("locationId") ?? ""
    );

    if (!name) {

        showGroceryFormError(
            "grocery-new-error",
            "Please enter an ingredient name."
        );

        return;
    }

    if (!appData.locations.some(
        location => location.id === locationId
    )) {

        showGroceryFormError(
            "grocery-new-error",
            "Please choose a Kitchen location."
        );

        return;
    }

    const duplicate = appData.ingredients.some(
        ingredient =>
            ingredient.name.toLowerCase() ===
            name.toLowerCase()
    );

    if (duplicate) {

        showGroceryFormError(
            "grocery-new-error",
            "This ingredient already exists in Kitchen. " +
            "Choose it above if it isn't already " +
            "on your grocery list."
        );

        return;
    }

    const now = new Date().toISOString();

    const ingredient = {

        id: createId(),

        name,

        locationId,

        inStock: false,

        createdAt: now,

        updatedAt: now
    };

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    const success = await updateData(data => {

        data.ingredients.push(ingredient);

        addGroceryRecord(data, ingredient.id);
    });

    submitButton.disabled = false;

    if (success) {

        navigateTo("groceries");
    }
}


// ========================================
// INGREDIENT MANAGEMENT
// ========================================

function getIngredient(id) {

    return appData.ingredients.find(
        item => item.id === id
    );
}

function getMealsUsingIngredient(id) {

    return appData.meals
        .filter(meal =>
            meal.ingredientIds?.includes(id)
        )
        .sort((a, b) =>
            a.name.localeCompare(b.name)
        );
}

// INGREDIENT EDITOR

function renderIngredientEditor() {

    const ingredient = selectedIngredientId
        ? getIngredient(selectedIngredientId)
        : null;

    const inStock = ingredient?.inStock ?? true;

    const options = appData.locations.map(location => `

        <option value="${escapeHTML(location.id)}"
            ${ingredient?.locationId === location.id
                ? "selected"
                : ""}>

            ${escapeHTML(location.name)}

        </option>

    `).join("");

    return `
        <form id="ingredient-form"
              class="editor-form">

            <div class="form-field">

                <label class="form-label"
                       for="ingredient-name">

                    Ingredient name

                </label>

                <input class="form-input"
                       id="ingredient-name"
                       name="name"
                       type="text"
                       maxlength="120"
                       placeholder="e.g. Peanut butter"
                       value="${escapeHTML(ingredient?.name ?? "")}"
                       required>

            </div>

            <div class="form-field">

                <label class="form-label"
                       for="ingredient-location">

                    Kitchen location

                </label>

                <select class="form-select"
                        id="ingredient-location"
                        name="locationId"
                        required>

                    ${options}

                </select>

            </div>

            <fieldset class="form-field"
                      style="border: 0; padding: 0; min-width: 0;">

                <legend class="form-label"
                        style="margin-bottom: 8px;">

                    Availability

                </legend>

                <div class="radio-options">

                    <label class="radio-option">

                        <input type="radio"
                               name="stock"
                               value="in"
                               ${inStock ? "checked" : ""}>

                        In stock

                    </label>

                    <label class="radio-option">

                        <input type="radio"
                               name="stock"
                               value="out"
                               ${!inStock ? "checked" : ""}>

                        Out of stock

                    </label>

                </div>

            </fieldset>

            <p id="form-error"
               class="form-error"
               role="alert"
               hidden></p>

            <div class="form-actions">

                <button class="primary-button"
                        type="submit">

                    Save ingredient

                </button>

                <button class="text-button"
                        type="button"
                        data-go-to="kitchen">

                    Cancel

                </button>

                ${ingredient ? `

                    <button class="danger-button"
                            type="button"
                            data-action="delete-ingredient">

                        Delete ingredient

                    </button>

                ` : ""}

            </div>

        </form>
    `;
}


// SAVE INGREDIENT

async function saveIngredient(form) {

    if (saving) {
        return;
    }

    const fields = new FormData(form);

    const name = String(
        fields.get("name") ?? ""
    ).trim();

    const locationId = String(
        fields.get("locationId") ?? ""
    );

    const inStock = fields.get("stock") === "in";

    if (!name) {

        showFormError("Please enter an ingredient name.");

        return;
    }

    if (!appData.locations.some(
        location => location.id === locationId
    )) {

        showFormError("Please select a valid kitchen location.");

        return;
    }

    const duplicate = appData.ingredients.some(
        item =>
            item.id !== selectedIngredientId &&
            item.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {

        showFormError(
            "An ingredient with that name already exists in your kitchen."
        );

        return;
    }

    const existingIngredient = selectedIngredientId
        ? getIngredient(selectedIngredientId)
        : null;

    const ingredient = {

        ...(existingIngredient || {
            id: createId(),
            createdAt: new Date().toISOString()
        }),

        name,
        locationId,
        inStock,
        updatedAt: new Date().toISOString()
    };

    const success = await updateData(data => {

    const index = data.ingredients.findIndex(
        item => item.id === ingredient.id
    );

    const previousIngredient =
        index >= 0
            ? data.ingredients[index]
            : null;

    const stockChanged = previousIngredient

        ? previousIngredient.inStock !==
          ingredient.inStock

        : true;

    if (index >= 0) {

        data.ingredients[index] = ingredient;

    } else {

        data.ingredients.push(ingredient);
    }

    if (stockChanged) {

        syncGroceryWithStock(
            data,
            ingredient.id
        );
    }
});

    if (success) {

        selectedIngredientId = null;

        navigateTo("kitchen");
    }
}


// TOGGLE STOCK STATUS

async function toggleIngredientStock(id) {

    if (saving) {
        return;
    }

    const ingredient = getIngredient(id);

    if (!ingredient) {
        return;
    }

    const content = document.getElementById(
        "screen-content"
    );

    const scrollPosition = content.scrollTop;

    const success = await updateData(data => {

        const updatedIngredient =
            data.ingredients.find(
                item => item.id === id
            );

        updatedIngredient.inStock =
            !updatedIngredient.inStock;

        updatedIngredient.updatedAt =
            new Date().toISOString();

        syncGroceryWithStock(data, id);
    });

    if (success) {

        navigateTo("kitchen");

        content.scrollTop = scrollPosition;
    }
}


// INGREDIENT DELETION SCREEN

function renderIngredientDeletion() {

    const ingredient = getIngredient(
        selectedIngredientId
    );

    if (!ingredient) {

        return emptyState(
            "kitchen",
            "Ingredient not found",
            "Return to your kitchen to select another ingredient."
        );
    }

    const linkedMeals = getMealsUsingIngredient(ingredient.id);

    const grocery = getGroceryItem(ingredient.id);

    if (linkedMeals.length > 0) {

        const rows = linkedMeals.map(meal => `

            <div class="empty-row">

                ${escapeHTML(meal.name)}

            </div>

        `).join("");

        return `
            <div class="editor-form">

                <div class="warning-card">

                    <strong>
                        ${escapeHTML(ingredient.name)}
                        cannot be deleted yet.
                    </strong>

                    <p style="margin-top: 8px;">

                        This ingredient is linked to
                        ${linkedMeals.length}
                        ${linkedMeals.length === 1
                            ? "meal"
                            : "meals"}.

                    </p>

                </div>

                <div class="card">

                    <h3 class="card-heading">
                        Linked meals
                    </h3>

                    ${rows}

                </div>

                <p class="form-hint">
                    Remove this ingredient from these
                    meals before deleting it.
                    You can still mark it as out of stock
                    without removing any meal links.
                </p>

                <div class="form-actions">

                    <button class="primary-button"
                            data-go-to="ingredient-editor">

                        Back to ingredient

                    </button>

                </div>

            </div>
        `;
    }

    return `
        <div class="editor-form">

            <div class="warning-card">

                Delete
                <strong>${escapeHTML(ingredient.name)}</strong>
                from your kitchen?

                <p style="margin-top: 8px;">
                    This cannot be undone.
                </p>
                ${grocery ? `

    <p class="grocery-deletion-note">

        This ingredient will also be removed
        from ${grocery.purchased
            ? "the Purchased section in Groceries"
            : "your grocery shopping list"}.

    </p>

` : ""}
            </div>

            <div class="form-actions">

                <button class="danger-button"
                        data-action="confirm-delete-ingredient">

                    Delete ingredient

                </button>

                <button class="text-button"
                        data-go-to="ingredient-editor">

                    Cancel

                </button>

            </div>

        </div>
    `;
}


// DELETE INGREDIENT

async function deleteIngredient() {

    if (saving) {
        return;
    }

    const ingredient = getIngredient(
        selectedIngredientId
    );

    if (!ingredient) {
        return;
    }

const linkedMeals = getMealsUsingIngredient(
    ingredient.id
);

if (linkedMeals.length > 0) {

    navigateTo("ingredient-delete");

    return;
}

    const success = await updateData(data => {

    data.ingredients = data.ingredients.filter(
        item => item.id !== ingredient.id
    );

    removeGroceryRecord(
        data,
        ingredient.id
    );
});

    if (success) {

        selectedIngredientId = null;

        navigateTo("kitchen");
    }
}



// ========================================
// KITCHEN LOCATION MANAGEMENT
// ========================================

function getLocation(id) {

    return appData.locations.find(
        location => location.id === id
    );
}


function countLocationIngredients(id) {

    return appData.ingredients.filter(
        item => item.locationId === id
    ).length;
}


// LOCATION LIST

function renderLocations() {

    const rows = appData.locations.map(
        (location, index) => {

            const count =
                countLocationIngredients(location.id);

            return `
                <div class="organization-row">

                    <div class="organization-info">

                        <div class="organization-name">
                            ${escapeHTML(location.name)}
                        </div>

                        <div class="organization-count">
                            ${count}
                            ${count === 1
                                ? "ingredient"
                                : "ingredients"}
                        </div>

                    </div>

                    <div class="organization-actions">

                        <button class="small-icon-button"
                                data-action="move-location-up"
                                data-id="${escapeHTML(location.id)}"
                                aria-label="Move ${escapeHTML(location.name)} up"
                                ${index === 0
                                    ? "disabled"
                                    : ""}>

                            ${icon("up")}

                        </button>

                        <button class="small-icon-button"
                                data-action="move-location-down"
                                data-id="${escapeHTML(location.id)}"
                                aria-label="Move ${escapeHTML(location.name)} down"
                                ${index === appData.locations.length - 1
                                    ? "disabled"
                                    : ""}>

                            ${icon("down")}

                        </button>

                        <button class="small-icon-button"
                                data-action="edit-location"
                                data-id="${escapeHTML(location.id)}"
                                aria-label="Edit ${escapeHTML(location.name)}">

                            ${icon("edit")}

                        </button>

                    </div>

                </div>
            `;
        }
    ).join("");

    return `
        <p class="screen-intro">
            Organize your ingredients according to
            where you keep them.
        </p>

        <div class="organization-list">
            ${rows}
        </div>

        <div class="form-actions">

            <button class="primary-button"
                    data-action="add-location">

                ${icon("plus")}
                Add location

            </button>

        </div>
    `;
}


// LOCATION EDITOR

function renderLocationEditor() {

    const location = selectedLocationId
        ? getLocation(selectedLocationId)
        : null;

    const isLastLocation =
        appData.locations.length === 1;

    return `
        <form id="location-form"
              class="editor-form">

            <div class="form-field">

                <label class="form-label"
                       for="location-name">

                    Location name

                </label>

                <input class="form-input"
                       id="location-name"
                       name="name"
                       type="text"
                       maxlength="60"
                       placeholder="e.g. Coffee Bar"
                       value="${escapeHTML(location?.name ?? "")}"
                       required>

            </div>

            ${location ? `

                <p class="form-hint">
                    Renaming this location will not
                    affect the ingredients assigned to it.
                </p>

            ` : ""}

            <p id="form-error"
               class="form-error"
               role="alert"
               hidden></p>

            <div class="form-actions">

                <button class="primary-button"
                        type="submit">

                    Save location

                </button>

                <button class="text-button"
                        type="button"
                        data-go-to="locations">

                    Cancel

                </button>

                ${location ? `

                    <button class="danger-button"
                            type="button"
                            data-action="delete-location"
                            ${isLastLocation ? "disabled" : ""}>

                        Delete location

                    </button>

                    ${isLastLocation ? `

                        <p class="form-hint">
                            You must keep at least one
                            kitchen location.
                        </p>

                    ` : ""}

                ` : ""}

            </div>

        </form>
    `;
}


// SAVE LOCATION

async function saveLocation(form) {

    if (saving) {
        return;
    }

    const fields = new FormData(form);

    const name = String(
        fields.get("name") ?? ""
    ).trim();

    if (!name) {

        showFormError("Please enter a location name.");

        return;
    }

    const duplicate = appData.locations.some(
        location =>
            location.id !== selectedLocationId &&
            location.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {

        showFormError(
            "A kitchen location with that name already exists."
        );

        return;
    }

    const locationId =
        selectedLocationId || createId();

    const success = await updateData(data => {

        const location = data.locations.find(
            item => item.id === locationId
        );

        if (location) {

            location.name = name;

        } else {

            data.locations.push({
                id: locationId,
                name
            });
        }
    });

    if (success) {

        selectedLocationId = null;

        navigateTo("locations");
    }
}


// REORDER LOCATIONS

async function moveLocation(id, direction) {

    if (saving) {
        return;
    }

    const index = appData.locations.findIndex(
        location => location.id === id
    );

    const target = index + direction;

    if (
        index < 0 ||
        target < 0 ||
        target >= appData.locations.length
    ) {
        return;
    }

    const scrollPosition =
        document.getElementById("screen-content").scrollTop;

    const success = await updateData(data => {

        const [location] =
            data.locations.splice(index, 1);

        data.locations.splice(target, 0, location);
    });

    if (success) {

        navigateTo("locations");

        document.getElementById(
            "screen-content"
        ).scrollTop = scrollPosition;
    }
}


// LOCATION DELETION SCREEN

function renderLocationDeletion() {

    const location = getLocation(selectedLocationId);

    if (!location || appData.locations.length <= 1) {

        return `
            <p class="form-error">
                This location cannot be deleted.
            </p>

            <button class="secondary-button"
                    data-go-to="locations">

                Back to locations

            </button>
        `;
    }

    const count =
        countLocationIngredients(location.id);

    const options = appData.locations
        .filter(item => item.id !== location.id)
        .map(item => `

            <option value="${escapeHTML(item.id)}">
                ${escapeHTML(item.name)}
            </option>

        `).join("");

    return `
        <form id="delete-location-form"
              class="editor-form">

            <div class="warning-card">

                Delete the kitchen location
                <strong>${escapeHTML(location.name)}</strong>?

                ${count > 0 ? `

                    <p style="margin-top: 8px;">
                        This location contains ${count}
                        ${count === 1
                            ? "ingredient"
                            : "ingredients"}.
                        Choose another location for them below.
                        Your ingredients will not be deleted.
                    </p>

                ` : `

                    <p style="margin-top: 8px;">
                        This location contains no ingredients.
                    </p>

                `}

            </div>

            ${count > 0 ? `

                <div class="form-field">

                    <label class="form-label"
                           for="destination-location">

                        Move ingredients to

                    </label>

                    <select class="form-select"
                            id="destination-location"
                            name="destination"
                            required>

                        <option value="">
                            Select a location
                        </option>

                        ${options}

                    </select>

                </div>

            ` : ""}

            <p id="form-error"
               class="form-error"
               role="alert"
               hidden></p>

            <div class="form-actions">

                <button class="danger-button"
                        type="submit">

                    Delete location

                </button>

                <button class="text-button"
                        type="button"
                        data-go-to="location-editor">

                    Cancel

                </button>

            </div>

        </form>
    `;
}


// DELETE LOCATION AND PRESERVE INGREDIENTS

async function deleteLocation(form) {

    if (saving) {
        return;
    }

    const location = getLocation(selectedLocationId);

    if (!location || appData.locations.length <= 1) {
        return;
    }

    const fields = new FormData(form);

    const destination = String(
        fields.get("destination") ?? ""
    );

    const count =
        countLocationIngredients(location.id);

    if (count > 0) {

        const validDestination = appData.locations.some(
            item =>
                item.id === destination &&
                item.id !== location.id
        );

        if (!validDestination) {

            showFormError(
                "Please choose a location for the existing ingredients."
            );

            return;
        }
    }

    const success = await updateData(data => {

        data.ingredients.forEach(item => {

            if (item.locationId === location.id) {

                item.locationId = destination;

                item.updatedAt =
                    new Date().toISOString();
            }
        });

        data.locations = data.locations.filter(
            item => item.id !== location.id
        );
    });

    if (success) {

        selectedLocationId = null;

        navigateTo("locations");
    }
}



// SCREEN REGISTRY

const screens = {

    menu: {
        title: "On the Menu",
        render: renderMenu
    },

    library: {
        title: "Library",
        render: renderLibrary
    },

    kitchen: {
        title: "Kitchen",
        render: renderKitchen
    },

"ingredient-editor": {
    title: "Ingredient editor",
    render: renderIngredientEditor,
    parentTab: "kitchen"
},

"ingredient-delete": {
    title: "Delete ingredient",
    render: renderIngredientDeletion,
    parentTab: "kitchen"
},


    groceries: {
        title: "Groceries",
        render: renderGroceries
    },

    "grocery-add": {
    title: "Add grocery item",
    render: renderGroceryAdd,
    parentTab: "groceries"
},

    settings: {
        title: "Settings",
        render: renderSettings
    },

    "meal-detail": {
        title: "Meal details",
        render: renderMealDetail,
        parentTab: "library"
    },

    "meal-editor": {
        title: "Meal editor",
        render: renderMealEditor,
        parentTab: "library"
    },

"meal-delete": {
    title: "Delete meal",
    render: renderMealDeletion,
    parentTab: "library"
},

    categories: {
        title: "Meal categories",
        render: renderCategories
    },

    "category-editor": {
        title: "Category editor",
        render: renderCategoryEditor
    },


"category-delete": {
    title: "Delete category",
    render: renderCategoryDeletion
},

locations: {
    title: "Kitchen locations",
    render: renderLocations
},

"location-editor": {
    title: "Location editor",
    render: renderLocationEditor
},

"location-delete": {
    title: "Delete location",
    render: renderLocationDeletion
}

};


// NAVIGATION

function navigateTo(screenName) {

    if (saving) {
        return;
    }

    if (!Object.hasOwn(screens, screenName)) {
        return;
    }


const settingsScreens = [
    "settings",
    "categories",
    "category-editor",
    "category-delete",
    "locations",
    "location-editor",
    "location-delete"
];

    if (
        screenName === "settings" &&
        !settingsScreens.includes(currentScreen)
    ) {
        previousScreen = currentScreen;
    }

    currentScreen = screenName;

    const screen = screens[screenName];

    const content =
        document.getElementById("screen-content");

    const settingsButton =
        document.getElementById("settings-button");

    const title =
        document.getElementById("screen-title");

    if (screenName === "meal-editor") {

        title.textContent =
            selectedMealId ? "Edit meal" : "Add meal";

    
} else if (screenName === "ingredient-editor") {

    title.textContent = selectedIngredientId
        ? "Edit ingredient"
        : "Add ingredient";


} else if (screenName === "location-editor") {

    title.textContent = selectedLocationId
        ? "Edit location"
        : "Add location";

} else if (screenName === "category-editor") {

        title.textContent =
            selectedCategoryId
                ? "Edit category"
                : "Add category";

    } else {

        title.textContent = screen.title;
    }

    content.innerHTML = screen.render();

    content.scrollTop = 0;

    const activeTab = [

    "meal-detail",
    "meal-editor",
    "meal-delete"

].includes(screenName)

    ? mealDetailReturnScreen

    : screen.parentTab || screenName;

    document.querySelectorAll(".tab").forEach(tab => {

        const isActive =
            tab.dataset.screen === activeTab;

        tab.classList.toggle("active", isActive);

        if (isActive) {

            tab.setAttribute("aria-current", "page");

        } else {

            tab.removeAttribute("aria-current");
        }
    });

    


const isSubscreen = [
    "settings",
    "meal-detail",
    "meal-editor",
    "meal-delete",
    "categories",
    "category-editor",
    "category-delete",
    "ingredient-editor",
    "ingredient-delete",
    "locations",
    "location-editor",
    "location-delete",
    "grocery-add"
].includes(screenName);


    settingsButton.innerHTML =
        icon(isSubscreen ? "back" : "settings");

    settingsButton.setAttribute(
        "aria-label",
        isSubscreen ? "Go back" : "Settings"
    );
}


// BACK NAVIGATION

function handleBackButton() {

    if (currentScreen === "grocery-add") {

    navigateTo("groceries");

    return;
}

    if (currentScreen === "settings") {

        navigateTo(previousScreen);


} else if (currentScreen === "ingredient-editor") {

    navigateTo("kitchen");

} else if (currentScreen === "ingredient-delete") {

    navigateTo("ingredient-editor");

} else if (currentScreen === "meal-editor") {

        navigateTo(editorReturnScreen);

    
} else if (currentScreen === "meal-delete") {

    navigateTo("meal-editor");

} else if (currentScreen === "meal-detail") {

    navigateTo(mealDetailReturnScreen);



} else if (currentScreen === "locations") {

    navigateTo("settings");

} else if (currentScreen === "location-editor") {

    navigateTo("locations");

} else if (currentScreen === "location-delete") {

    navigateTo("location-editor");

} else if (currentScreen === "categories") {

        navigateTo("settings");

    } else if (currentScreen === "category-editor") {

        navigateTo("categories");

    } else if (currentScreen === "category-delete") {

        navigateTo("category-editor");

    } else {

        navigateTo("settings");
    }
}


// SCREEN ACTIONS

function handleScreenClick(event) {

    if (saving) {
        return;
    }

    const button = event.target.closest(
        "[data-action], [data-go-to]"
    );

    if (!button || button.disabled) {
        return;
    }

    if (button.dataset.goTo) {

        navigateTo(button.dataset.goTo);

        return;
    }

    switch (button.dataset.action) {
            case "open-inline-ingredient":

        openInlineIngredient();

        break;

    case "cancel-inline-ingredient":

        closeInlineIngredient();

        break;

    case "save-inline-ingredient":

        saveInlineIngredient();

        break;

    case "add-location":

        selectedLocationId = null;

        navigateTo("location-editor");

        break;

    case "edit-location":

        selectedLocationId = button.dataset.id;

        navigateTo("location-editor");

        break;

    case "move-location-up":

        moveLocation(button.dataset.id, -1);

        break;

    case "move-location-down":

        moveLocation(button.dataset.id, 1);

        break;

    case "delete-location":

        navigateTo("location-delete");

        break;

    case "add-ingredient":

        selectedIngredientId = null;

        navigateTo("ingredient-editor");

        break;

    case "edit-ingredient":

        selectedIngredientId = button.dataset.id;

        navigateTo("ingredient-editor");

        break;

    case "toggle-stock":

        toggleIngredientStock(button.dataset.id);

        break;

    case "toggle-eat-first":

        toggleEatFirst(button.dataset.id);

        break;

    case "delete-ingredient":

        navigateTo("ingredient-delete");

        break;

    case "confirm-delete-ingredient":

        deleteIngredient();

        break;


        case "add-meal":

            mealDetailReturnScreen = "library";

            selectedMealId = null;

            editorReturnScreen = "library";

            navigateTo("meal-editor");

            break;

        case "view-meal":

            mealDetailReturnScreen =
                currentScreen === "menu"
                    ? "menu"
                    : "library";

            selectedMealId = button.dataset.id;

            navigateTo("meal-detail");

            break;

        case "edit-meal":

            editorReturnScreen = "meal-detail";
            navigateTo("meal-editor");

            break;

        case "cancel-editor":

            navigateTo(editorReturnScreen);

            break;


case "delete-meal":

    navigateTo("meal-delete");

    break;

case "confirm-delete-meal":

    deleteMeal();

    break;


        case "add-category":

            selectedCategoryId = null;
            navigateTo("category-editor");

            break;

        case "edit-category":

            selectedCategoryId = button.dataset.id;
            navigateTo("category-editor");

            break;

        case "move-category-up":

            moveCategory(button.dataset.id, -1);

            break;

        case "move-category-down":

            moveCategory(button.dataset.id, 1);

            break;

        case "delete-category":

            navigateTo("category-delete");

            break;

        case "toggle-meal-availability":

            toggleMealAvailability(button.dataset.id);

            break;

            case "remove-grocery":

    removeGroceryItem(button.dataset.id);

    break;


case "clear-purchased":

    showClearPurchasedConfirmation();

    break;


case "confirm-clear-purchased":

    clearPurchasedGroceries();

    break;


case "cancel-clear-purchased":

    cancelClearPurchased();

    break;
    }
}


// FORM SUBMISSIONS

function handleFormSubmit(event) {

if (event.target.id === "grocery-existing-form") {

    event.preventDefault();

    saveExistingGrocery(event.target);

    return;
}

if (event.target.id === "grocery-new-form") {

    event.preventDefault();

    saveNewGrocery(event.target);

    return;
}

if (event.target.id === "location-form") {

    event.preventDefault();

    saveLocation(event.target);

} else if (
    event.target.id === "delete-location-form"
) {

    event.preventDefault();

    deleteLocation(event.target);

} else if (event.target.id === "ingredient-form") {

    event.preventDefault();

    saveIngredient(event.target);

} else if (event.target.id === "meal-form") {

    event.preventDefault();

    const inlineContainer = document.getElementById(
        "inline-ingredient-container"
    );

    if (inlineContainer && !inlineContainer.hidden) {

        showInlineIngredientError(
            "Add or cancel the new ingredient before saving your meal."
        );

        return;
    }

    saveMeal(event.target);

    } else if (event.target.id === "category-form") {

        event.preventDefault();

        saveCategory(event.target);

    } else if (
        event.target.id === "delete-category-form"
    ) {

        event.preventDefault();

        deleteCategory(event.target);
    }
}


// INITIALIZATION

async function initializeApp() {

    const content =
        document.getElementById("screen-content");

    const settingsButton =
        document.getElementById("settings-button");

    const tabs =
        document.querySelectorAll(".tab");

    tabs.forEach(tab => {

        tab.disabled = true;
    });

    settingsButton.disabled = true;

    content.innerHTML = `
        <p class="screen-intro">
            Opening your kitchen...
        </p>
    `;

    document.querySelectorAll("[data-icon]").forEach(element => {

        element.innerHTML = icon(element.dataset.icon);
    });

    try {

        appData = await Storage.initialize();
        await initializeGroceries();

    } catch (error) {

        console.error(
            "Database initialization failed:",
            error
        );

        content.innerHTML = `
            <div class="form-error" role="alert">
                On the Menu could not open its local database.
                Please reload the app and try again.
            </div>
        `;

        return;
    }

    tabs.forEach(tab => {

        tab.disabled = false;

        tab.addEventListener("click", () => {

            navigateTo(tab.dataset.screen);
        });
    });

    settingsButton.disabled = false;

    settingsButton.addEventListener(
        "click",
        handleBackButton
    );

    content.addEventListener(
        "click",
        handleScreenClick
    );

    content.addEventListener(
        "submit",
        handleFormSubmit
    );

    content.addEventListener(
        "change",
        handleScreenChange
    );

    navigateTo("menu");

    console.info(
        `On the Menu ${APP_VERSION} initialized.`
    );
}

initializeApp();
