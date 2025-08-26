// Initializes the Firebase app with project's configuration

// src/services/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAc5bGuwZU5Jol3Jq2dYPHU6SLq-yYDgcc",
  authDomain: "spotlightapp-2528a.firebaseapp.com",
  projectId: "spotlightapp-2528a",
  storageBucket: "spotlightapp-2528a.appspot.com",
  messagingSenderId: "345007967710",
  appId: "1:345007967710:web:5f0aa0748903f43ecde14f",
};

// initialize firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;

