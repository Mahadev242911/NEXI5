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
        const collections = await db.listCollections();
        console.log(`\n--- Project: ${appName} ---`);
        console.log(`Collections: ${collections.map(c => c.id).join(", ")}`);
        
        for (let coll of collections) {
            const snap = await coll.limit(1).get();
            if (!snap.empty) {
                const countSnap = await coll.count().get();
                console.log(` - ${coll.id}: ${countSnap.data().count} documents`);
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
