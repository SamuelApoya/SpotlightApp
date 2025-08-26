// Component to render individual post details.

import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

export default function PostCard({ post }) {
  return (
    <View style={styles.card}>
      {/* Spotlight Badge */}
      {post.pinned && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>⭐ Spotlight</Text>
        </View>
      )}

      {/* Display the username of the post's author */}
      <Text style={styles.username}>{post.username}</Text>

      {/* Display the caption of the post */}
      <Text style={styles.caption}>{post.caption}</Text>

      {/* Display media if available */}
      {post.mediaUrl && (
        <Image source={{ uri: post.mediaUrl }} style={styles.image} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  badge: {
    backgroundColor: '#FFD700',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 6,
  },
  badgeText: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#333',
  },
  username: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  caption: {
    marginBottom: 8,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 4,
  },
});
