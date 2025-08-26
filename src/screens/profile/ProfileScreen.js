import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { getUserPosts, getUsernameById } from '../../services/profile';
import PostCard from '../../components/PostCard';

export default function ProfileScreen() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [username, setUsername] = useState('');

  useEffect(() => {
    const loadData = async () => {
      if (!user?.uid) return;

      const fetchedPosts = await getUserPosts(user.uid);
      setPosts(fetchedPosts);

      const name = await getUsernameById(user.uid);
      setUsername(name);
    };

    loadData();
  }, [user]);

  return (
    <View style={styles.container}>
      <Text style={styles.username}>{username || 'User'}</Text>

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
    padding: 16,
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
});
