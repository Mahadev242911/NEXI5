const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");

async function checkProject(keyPath) {
    const fullPath = path.resolve(__dirname, keyPath);
    if (!fs.existsSync(fullPath)) return;

    const appName = path.basename(keyPath, '.json');
    const app = admin.initializeApp({
        credential: admin.credential.cert(fullPath)
    }, appName);

    const db = app.firestore();
    try {
        console.log(`\n--- Project: ${appName} ---`);
        const snapshot = await db.listCollections();
        console.log(`Collections: ${snapshot.map(c => c.id).join(", ")}`);
        
        const possibleCollNames = ["employees", "Employees", "users", "Users", "Staff", "staff"];
        for (const collName of possibleCollNames) {
            try {
                const coll = db.collection(collName);
                const countSnap = await coll.count().get();
                const count = countSnap.data().count;
                if (count > 0) {
                   console.log(` - ${collName}: ${count} documents`);
                }
            } catch (innerError) {
                // Skip if doesn't exist
            }
        }
    } catch (error) {
        console.error(`Error checking ${appName}:`, error.message);
    } finally {
        await app.delete();
    }
}

async function run() {
    await checkProject("./config/ServiceAccountKey-dev.json");
    await checkProject("./config/ServiceAccountKey-prod.json");
}

run();
