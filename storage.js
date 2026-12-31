
// ========================================
// ON THE MENU
// Local database and persistent storage
// ========================================

"use strict";

const Storage = (() => {

    const DATABASE_NAME = "OnTheMenu";
    const DATABASE_VERSION = 1;
    const STORE_NAME = "appData";

    let databasePromise = null;


    // OPEN DATABASE

    function open() {

        if (databasePromise) {
            return databasePromise;
        }

        databasePromise = new Promise((resolve, reject) => {

            const request = indexedDB.open(
                DATABASE_NAME,
                DATABASE_VERSION
            );

            request.onupgradeneeded = () => {

                const db = request.result;

                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME);
                }
            };

            request.onsuccess = () => {

                const db = request.result;

                db.onversionchange = () => {
                    db.close();
                    databasePromise = null;
                };

                resolve(db);
            };

            request.onerror = () => {
                reject(request.error);
            };

            request.onblocked = () => {
                console.warn("Database upgrade is blocked.");
            };
        });

        databasePromise = databasePromise.catch(error => {
            databasePromise = null;
            throw error;
        });

        return databasePromise;
    }


    // DEFAULT APPLICATION DATA

    function createDefaultData() {

        return {
            schemaVersion: 1,

            categories: [
                { id: "breakfast", name: "Breakfast" },
                { id: "lunch-dinner", name: "Lunch & Dinner" },
                { id: "snacks", name: "Snacks" }
            ],

            locations: [
                { id: "fridge", name: "Fridge" },
                { id: "freezer", name: "Freezer" },
                { id: "pantry", name: "Pantry" },
                { id: "other", name: "Other" }
            ],

            meals: [],
            ingredients: [],
            groceries: [],

            settings: {
                hideEmptyCategories: false
            }
        };
    }


    // READ SAVED DATA

    async function load() {

        const db = await open();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                "readonly"
            );

            const store = transaction.objectStore(STORE_NAME);
            const request = store.get("state");

            request.onsuccess = () => {
                resolve(request.result ?? null);
            };

            request.onerror = () => {
                reject(request.error);
            };

            transaction.onabort = () => {
                reject(transaction.error);
            };
        });
    }


    // SAVE APPLICATION DATA

    async function save(data) {

        const db = await open();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                "readwrite"
            );

            const store = transaction.objectStore(STORE_NAME);

            store.put(data, "state");

            transaction.oncomplete = () => {
                resolve();
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(transaction.error);
            };
        });
    }


    // INITIALIZE APPLICATION DATA

    async function initialize() {

        const existingData = await load();

        if (existingData !== null) {
            return existingData;
        }

        const defaultData = createDefaultData();

        await save(defaultData);

        return defaultData;
    }


    // PUBLIC STORAGE FUNCTIONS

    return Object.freeze({
        open,
        load,
        save,
        initialize
    });

})();
