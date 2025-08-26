import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import db from '../../services/firestore';
import PostCard from '../../components/PostCard';

export default function GroupFeedScreen() {
  const { groupId, groupName } = useRoute().params;
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      const groupRef = doc(db, 'groups', groupId);
      const challengeSnapshot = await getDocs(collection(groupRef, 'challenges'));

      let pinnedPost = null;
      let normalPosts = [];

      for (const challengeDoc of challengeSnapshot.docs) {
        const challengeData = challengeDoc.data();

        if (challengeData.isSpotlightActive && challengeData.spotlightPostId) {
          const entryRef = doc(challengeDoc.ref, 'entries', challengeData.spotlightPostId);
          const entrySnap = await getDoc(entryRef);
          if (entrySnap.exists()) {
            pinnedPost = { id: entrySnap.id, ...entrySnap.data(), pinned: true };
          }
        }

        const entriesSnap = await getDocs(collection(challengeDoc.ref, 'entries'));
        entriesSnap.forEach((entryDoc) => {
          const data = entryDoc.data();
          if (!pinnedPost || entryDoc.id !== pinnedPost.id) {
            normalPosts.push({ id: entryDoc.id, ...data });
          }
        });
      }

      const combinedPosts = pinnedPost ? [pinnedPost, ...normalPosts] : normalPosts;
      setPosts(combinedPosts);
    };

    fetchPosts();
  }, [groupId]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{groupName}</Text>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PostCard post={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
});
