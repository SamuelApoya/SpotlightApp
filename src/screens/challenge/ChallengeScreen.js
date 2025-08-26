import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import db from '../../services/firestore';
import CloseChallengeButton from '../../components/CloseChallengeButton';

export default function ChallengeScreen({ route }) {
  const { challengeId } = route.params;
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChallenge = async () => {
      const ref = doc(db, 'challenges', challengeId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setChallenge({ id: snap.id, ...snap.data() });
      }
      setLoading(false);
    };
    fetchChallenge();
  }, [challengeId]);

  if (loading || !challenge) return <ActivityIndicator />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{challenge.title}</Text>

      {challenge.status === 'open' ? (
        <CloseChallengeButton challengeId={challengeId} />
      ) : (
        <Text style={styles.winnerText}>
          Winner: {challenge.winner ?? 'No winner'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  winnerText: {
    marginTop: 20,
    fontSize: 16,
  },
});
