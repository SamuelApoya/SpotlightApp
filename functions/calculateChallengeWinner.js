const {onSchedule} = require("firebase-functions/v2/scheduler");
const {initializeApp} = require("firebase-admin/app");
const {getFirestore, Timestamp} = require("firebase-admin/firestore");

// Initialize admin
initializeApp();

// Cloud Function scheduled to run every 5 minutes
exports.calculateChallengeWinner = onSchedule(
    "every 5 minutes",
    async (event) => {
      const db = getFirestore();
      const now = Timestamp.now();

      // Query all open challenges that have ended
      const challengesSnapshot = await db
          .collectionGroup("challenges")
          .where("endsAt", "<=", now)
          .where("status", "==", "open")
          .get();

      // Iterate over each expired, open challenge
      for (const doc of challengesSnapshot.docs) {
        const challengeRef = doc.ref;

        const entriesRef = challengeRef.collection("entries");
        const entriesSnap = await entriesRef.get();

        // Count votes for each entry
        const voteCounts = {};
        entriesSnap.forEach((entry) => {
          const entryData = entry.data();
          const voteCount = (entryData.votes && entryData.votes.length) || 0;
          voteCounts[entry.id] = voteCount;
        });

        // Sort entries by vote count, descending
        const sortedEntries = Object.entries(voteCounts)
            .sort((a, b) => b[1] - a[1]);

        // Safe destructuring with proper fallback
        let winnerId = null;

        if (sortedEntries.length > 0) {
          [winnerId] = sortedEntries[0];
        }

        // Update challenge status to 'closed' and set winner
        await challengeRef.update({
          status: "closed",
          winnerEntryId: winnerId,
          closedAt: now,
        });

        // Mark winning entry, if any
        if (winnerId) {
          await entriesRef.doc(winnerId).update({isWinner: true});
        }

        // Log result for monitoring
        console.log(`Challenge ${doc.id} closed. Winner: ${winnerId}`);
      }
    },
);
