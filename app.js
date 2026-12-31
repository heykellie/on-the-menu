
// ========================================
// ON THE MENU
// Build 0.1 — Application shell
// ========================================

"use strict";


// APPLICATION CONFIGURATION

const APP_VERSION = "0.1.0";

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


// ICONS
// Inline SVGs keep the app self-contained.

const icons = {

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

    const categories = DEFAULT_CATEGORIES.map(category => `
        <section class="section">
            <h2 class="section-title">${category}</h2>
            <p class="empty-row">
                Nothing on the menu yet.
            </p>
        </section>
    `).join("");

    return `
        <section class="card eat-first">
            <h2 class="card-heading">
                ${icon("clock")}
                Eat First
            </h2>
            <p class="muted">
                Nothing marked to eat first.
            </p>
        </section>

        ${categories}

        <button class="primary-button"
                data-go-to="library">
            Browse your library
        </button>
    `;
}


// LIBRARY SCREEN

function renderLibrary() {
    return `
        <p class="screen-intro">
            Your collection of meals and snacks.
        </p>

        ${emptyState(
            "library",
            "Your library is empty",
            "This is where your favorite meals and snacks will live."
        )}
    `;
}


// KITCHEN SCREEN

function renderKitchen() {

    const locations = DEFAULT_LOCATIONS.map(location => `
        <section class="section">
            <h2 class="section-title">${location}</h2>
            <p class="empty-row">
                No ingredients added yet.
            </p>
        </section>
    `).join("");

    return `
        <p class="screen-intro">
            Keep track of what you have on hand.
        </p>

        ${locations}
    `;
}


// GROCERIES SCREEN

function renderGroceries() {
    return `
        <p class="screen-intro">
            Everything you need to restock.
        </p>

        ${emptyState(
            "groceries",
            "Your grocery list is empty",
            "Ingredients you need to buy will appear here."
        )}
    `;
}


// SETTINGS SCREEN

function renderSettings() {
    return `
        <section class="section">
            <h2 class="section-title">Organization</h2>

            <div class="settings-group">
                <div class="settings-row">
                    <span class="settings-row-label">
                        Meal categories
                    </span>
                    <span class="settings-row-detail">
                        Coming soon
                    </span>
                </div>

                <div class="settings-row">
                    <span class="settings-row-label">
                        Kitchen locations
                    </span>
                    <span class="settings-row-detail">
                        Coming soon
                    </span>
                </div>
            </div>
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
    groceries: {
        title: "Groceries",
        render: renderGroceries
    },
    settings: {
        title: "Settings",
        render: renderSettings
    }
};


// NAVIGATION

function navigateTo(screenName) {

    if (!Object.hasOwn(screens, screenName)) {
        return;
    }

    if (screenName === "settings" &&
        currentScreen !== "settings") {
        previousScreen = currentScreen;
    }

    currentScreen = screenName;

    const screen = screens[screenName];
    const content = document.getElementById("screen-content");
    const settingsButton =
        document.getElementById("settings-button");

    document.getElementById("screen-title").textContent =
        screen.title;

    content.innerHTML = screen.render();
    content.scrollTop = 0;

    document.querySelectorAll(".tab").forEach(tab => {

        const isActive = tab.dataset.screen === screenName;

        tab.classList.toggle("active", isActive);

        if (isActive) {
            tab.setAttribute("aria-current", "page");
        } else {
            tab.removeAttribute("aria-current");
        }
    });

    const inSettings = screenName === "settings";

    settingsButton.innerHTML =
        icon(inSettings ? "back" : "settings");

    settingsButton.setAttribute(
        "aria-label",
        inSettings ? "Back to previous screen" : "Settings"
    );
}


// INITIALIZATION

function initializeApp() {

    // Insert navigation icons.
    document.querySelectorAll("[data-icon]").forEach(element => {
        element.innerHTML = icon(element.dataset.icon);
    });

    // Connect bottom navigation.
    document.querySelectorAll(".tab").forEach(tab => {
        tab.addEventListener("click", () => {
            navigateTo(tab.dataset.screen);
        });
    });

    // Connect Settings and its back button.
    document.getElementById("settings-button")
        .addEventListener("click", () => {

            if (currentScreen === "settings") {
                navigateTo(previousScreen);
            } else {
                navigateTo("settings");
            }
        });

    // Handle navigation buttons inside screen content.
    document.getElementById("screen-content")
        .addEventListener("click", event => {

            const button = event.target.closest("[data-go-to]");

            if (button) {
                navigateTo(button.dataset.goTo);
            }
        });

    // Open the Menu screen.
    navigateTo("menu");

    console.info(`On the Menu ${APP_VERSION} initialized.`);
}

initializeApp();
