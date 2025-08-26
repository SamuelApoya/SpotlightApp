import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { getDocs, collection, doc } from 'firebase/firestore';
import db from '../../services/firestore';
import FollowButton from '../../components/FollowButton';
import { getUsernameById } from '../../services/profile';

export default function FollowListScreen() {
  const route = useRoute();
  const { userId, type } = route.params;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const userRef = doc(db, 'users', userId);
        const subCol = collection(userRef, type);
        const snapshot = await getDocs(subCol);

        const userList = await Promise.all(
          snapshot.docs.map(async (docSnap) => {
            const id = docSnap.id;
            const username = await getUsernameById(id);
            return { id, username };
          })
        );

        setUsers(userList);
      } catch (err) {
        console.error('Error fetching user list:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [userId, type]);

  if (loading) {
    return <ActivityIndicator style={styles.loading} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        {type === 'followers' ? 'Followers' : 'Following'}
      </Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.userRow}>
            <Text>{item.username || item.id}</Text>
            <FollowButton targetUserId={item.id} />
          </View>
        )}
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
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  loading: {
    marginTop: 20,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderColor: '#ccc',
  },
});
