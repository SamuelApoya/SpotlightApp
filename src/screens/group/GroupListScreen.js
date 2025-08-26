import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, StyleSheet } from 'react-native';
import { getAllGroups, joinGroup } from '../../services/group';

export default function GroupListScreen() {
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    const fetchGroups = async () => {
      const data = await getAllGroups();
      setGroups(data);
    };
    fetchGroups();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Groups</Text>
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.groupItem}>
            <Text style={styles.groupName}>{item.name}</Text>
            <Text>{item.description}</Text>
            <Button title="Join Group" onPress={() => joinGroup(item.id)} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  groupItem: {
    marginBottom: 12,
  },
  groupName: {
    fontWeight: 'bold',
  },
});
