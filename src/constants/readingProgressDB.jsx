
const DB_VERSION = 1;
const STORE_NAME = "progress";
const DB_PREFIX = "ElibReadingProgress_user_";

function openDB(userId) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(`${DB_PREFIX}${userId}`, DB_VERSION);

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: "bookId" });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export async function getLocalProgress(userId, bookId) {
    const db = await openDB(userId);

    return new Promise((resolve, reject) => {
        const request = db.transaction(STORE_NAME, "readonly")
            .objectStore(STORE_NAME).get(bookId);

        request.onsuccess = () => {
            resolve(request.result || null);
            db.close();
        };

        request.onerror = () => {
            reject(request.error);
            db.close();
        };
    });
}

export async function saveLocalProgress(userId, data) {
    const db = await openDB(userId);

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");

        transaction.objectStore(STORE_NAME).put(data);

        transaction.oncomplete = () => {
            db.close();
            resolve(true);
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}
