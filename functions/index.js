/* eslint max-len: ["warn", { "code": 120 }] */

const admin = require("firebase-admin");
const {onSchedule} = require("firebase-functions/scheduler");
const {onDocumentUpdated} = require("firebase-functions/v2/firestore");
const {deactivateExpiredSpotlight} = require("./spotlightFunctions");

admin.initializeApp();

// Close challenges after deadline
exports.closeExpiredChallenges = onSchedule("every 1 minutes", async (event) => {
  const db = admin.firestore();
  const now = admin.firestore.Timestamp.now();

  const snapshot = await db
      .collectionGroup("challenges")
      .where("deadline", "<=", now)
      .where("isClosed", "==", false)
      .get();

  for (const doc of snapshot.docs) {
    const challengeRef = doc.ref;
    const entriesSnapshot = await challengeRef.collection("entries").get();

    let maxVotes = -1;
    let winnerId = null;

    for (const entry of entriesSnapshot.docs) {
      const votesSnapshot = await entry.ref.collection("votes").get();
      const voteCount = votesSnapshot.size;

      if (voteCount > maxVotes) {
        maxVotes = voteCount;
        winnerId = entry.id;
      }
    }

    await challengeRef.update({
      isClosed: true,
      winnerEntryId: winnerId || null,
    });

    console.log(`Closed challenge ${challengeRef.id}, winner: ${winnerId}`);
  }
});

// Assign Spotlight Winner once voting results are tallied
exports.assignSpotlightWinner = onDocumentUpdated(
    "groups/{groupId}/challenges/{challengeId}",
    async (event) => {
      const before = event.data.before.data();
      const after = event.data.after.data();

      if (!before.spotlightWinnerId && after.votesTally) {
        const {groupId, challengeId} = event.params;

        const challengeRef = admin
            .firestore()
            .collection("groups")
            .doc(groupId)
            .collection("challenges")
            .doc(challengeId);

        const voteResults = after.votesTally;
        const sorted = Object.entries(voteResults).sort(([, a], [, b]) => b - a);
        const [winnerId] = sorted[0];

        const postsSnapshot = await challengeRef.collection("entries").get();
        let winningPostId = null;

        postsSnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.userId === winnerId) {
            winningPostId = doc.id;
          }
        });

        const spotlightDuration = 24 * 60 * 60 * 1000; // 24 hours
        const spotlightEndTime = Date.now() + spotlightDuration;

        await challengeRef.update({
          spotlightWinnerId: winnerId,
          spotlightPostId: winningPostId,
          spotlightEndTime: admin.firestore.Timestamp.fromMillis(spotlightEndTime),
          isSpotlightActive: true,
        });

        console.log(`Spotlight assigned in group ${groupId}, challenge ${challengeId}`);
      }
    },
);

// Export the deactivateExpiredSpotlight function
exports.deactivateExpiredSpotlight = deactivateExpiredSpotlight;
