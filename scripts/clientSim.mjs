// scripts/clientSim.mjs
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import { initializeApp } from 'firebase/app';
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut
} from 'firebase/auth';
import {
  getFirestore, collection, addDoc, doc, updateDoc, getDoc, serverTimestamp
} from 'firebase/firestore';

const cfg = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  appId: process.env.FIREBASE_APP_ID,
};
['apiKey','authDomain','projectId','appId'].forEach(k => { if (!cfg[k]) throw new Error(`Missing ${k} in .env`); });

const C = {
  GROUPS: process.env.GROUPS_COLLECTION || 'groups',
  CHALLENGES: process.env.CHALLENGES_COLLECTION || 'challenges',
  ENTRIES: process.env.ENTRIES_COLLECTION || 'entries',
  VOTES: process.env.VOTES_FIELD || 'votes',
  STATUS: process.env.CHALLENGE_STATUS_FIELD || 'status',
  CLOSED: process.env.CHALLENGE_CLOSED_VALUE || 'closed',
  WINNER: process.env.WINNER_FIELD || 'winnerEntryId',
};

const app = initializeApp(cfg);
const auth = getAuth(app);
const db = getFirestore(app);
const now = () => serverTimestamp();

async function ensureUser(email, pass) {
  try { await createUserWithEmailAndPassword(auth, email, pass); }
  catch (e) { if (e?.code !== 'auth/email-already-in-use') throw e; }
  const { user } = await signInWithEmailAndPassword(auth, email, pass);
  return user;
}

async function waitForWinner(challengeRef, { timeoutMs = 30000, intervalMs = 1500 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const s = await getDoc(challengeRef);
    if (s.exists()) {
      const d = s.data();
      if (d?.spotlightWinnerId) return { field: 'spotlightWinnerId', value: d.spotlightWinnerId, d };
    }
    await new Promise(r => setTimeout(r, intervalMs));
  }
  return null;
}

(async () => {
  console.log('→ Ensuring test users…');
  const alice = await ensureUser('alice@test.com','password123');
  await signOut(auth);
  const bob = await ensureUser('bob@test.com','password123');

  console.log('→ Creating group…');
  const groupRef = await addDoc(collection(db, C.GROUPS), {
    name: 'test_group', isPublic: true, ownerId: alice.uid, createdAt: now()
  });

  console.log('→ Creating challenge…');
  const challengeRef = await addDoc(
    collection(db, C.GROUPS, groupRef.id, C.CHALLENGES),
    { title: 'weekly_spotlight_test', [C.STATUS]: 'open', createdAt: now() }
  );

  console.log('→ Submitting entries…');
  const aliceEntry = await addDoc(collection(db, C.ENTRIES), {
    challengeId: challengeRef.id, authorId: alice.uid, [C.VOTES]: 0, createdAt: now()
  });
  const bobEntry = await addDoc(collection(db, C.ENTRIES), {
    challengeId: challengeRef.id, authorId: bob.uid, [C.VOTES]: 0, createdAt: now()
  });

  console.log('→ Casting votes for Bob…');
  await updateDoc(doc(db, C.ENTRIES, bobEntry.id), { [C.VOTES]: 2 });

  console.log('→ Updating votesTally to trigger spotlight assignment…');
  await updateDoc(challengeRef, { votesTally: { [bob.uid]: 2 } });

  console.log(`→ Closing challenge (${C.STATUS}="${C.CLOSED}")…`);
  await updateDoc(challengeRef, { [C.STATUS]: C.CLOSED });

  console.log('→ Waiting for spotlightWinnerId field…');
  const res = await waitForWinner(challengeRef);
  if (res) {
    console.log(`Spotlight winner detected: ${res.field} = ${res.value}`);
  } else {
    console.log('No spotlightWinnerId found in 30s — check Cloud Functions logs.');
  }

  console.log('✓ Done.');
})().catch(e => { console.error('Error:', e); process.exit(1); });
