const {onSchedule} = require("firebase-functions/scheduler");
const admin = require("firebase-admin");

exports.deactivateExpiredSpotlight = onSchedule("every 5 minutes", async () => {
  const db = admin.firestore();
  const now = admin.firestore.Timestamp.now();

  const snapshot = await db
      .collectionGroup("challenges")
      .where("isSpotlightActive", "==", true)
      .where("spotlightEndTime", "<=", now)
      .get();

  for (const doc of snapshot.docs) {
    await doc.ref.update({isSpotlightActive: false});
    console.log(`Spotlight ended for challenge ${doc.id}`);
  }
});
