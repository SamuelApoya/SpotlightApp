// src/services/group.js
import { doc as docRef, addDoc, getDocs, collection, updateDoc, arrayUnion } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import db from './firestore';

// Create a new group (public or private)
export async function createGroup({ name, description, isPrivate }) {
  const auth = getAuth();
  const user = auth.currentUser;
  const groupRef = await addDoc(collection(db, 'groups'), {
    name,
    description,
    isPrivate,
    createdBy: user.uid,
    members: [user.uid],
    createdAt: Date.now(),
  });
  return groupRef.id;
}

// Join a group by ID
export async function joinGroup(groupId) {
  const auth = getAuth();
  const user = auth.currentUser;
  const groupDocRef = docRef(db, 'groups', groupId); // renamed from 'doc'

  await updateDoc(groupDocRef, {
    members: arrayUnion(user.uid),
  });
}

// Get all groups (or filter later)
export async function getAllGroups() {
  const snapshot = await getDocs(collection(db, 'groups'));
  return snapshot.docs.map((groupDoc) => ({ id: groupDoc.id, ...groupDoc.data() })); // renamed inner variable
}

// Get group feed (posts in that group)
export async function getGroupPosts(groupId) {
  const postsRef = collection(db, 'groups', groupId, 'posts');
  const snapshot = await getDocs(postsRef);
  return snapshot.docs.map((postDoc) => ({ id: postDoc.id, ...postDoc.data() })); // renamed inner variable
}
