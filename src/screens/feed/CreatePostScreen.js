import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { createPost } from '../../services/post';

export default function CreatePostScreen() {
  const { user } = useAuth();
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');

  const handlePost = async () => {
    if (!caption) {
      Alert.alert('Error', 'Please enter a caption.');
      return;
    }

    await createPost({
      userId: user.uid,
      username: user.email,
      caption,
      mediaUrl,
    });

    setCaption('');
    setMediaUrl('');
    Alert.alert('Success', 'Post created!');
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Caption"
        value={caption}
        onChangeText={setCaption}
        style={styles.input}
      />
      <TextInput
        placeholder="Media URL"
        value={mediaUrl}
        onChangeText={setMediaUrl}
        style={styles.input}
      />
      <Button title="Post" onPress={handlePost} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  input: {
    marginBottom: 8,
    borderBottomWidth: 1,
  },
});
