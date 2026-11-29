import React, { useEffect, useState } from 'react';
import {
  Text,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import {
  getFavourites,
  saveFavourites,
} from '../services/storage';

export default function FavouriteButton({ busId }) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  const id = String(busId);

  async function loadFavourite() {
    setBusy(true);
    setError('');

    try {
      const favourites = await getFavourites();
      setSaved(favourites.includes(id));
    } catch {
      setError('Unable to load favourites.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    loadFavourite();
  }, [id]);

  async function toggleFavourite() {
    setBusy(true);
    setError('');

    try {
      const favourites = await getFavourites();
      const exists = favourites.includes(id);

      const updated = exists
        ? favourites.filter(item => item !== id)
        : [...favourites, id];

      await saveFavourites(updated);
      setSaved(!exists);
    } catch {
      setError('Unable to update favourites. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={toggleFavourite}
        style={[
          styles.button,
          saved && styles.saved,
          busy && styles.disabled,
        ]}
      >
        <Text style={styles.text}>
          {busy
            ? 'Please wait...'
            : saved
              ? '★ Remove from Favourites'
              : '☆ Add to Favourites'}
        </Text>
      </Pressable>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  saved: {
    backgroundColor: '#15803D',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  error: {
    color: '#DC2626',
    marginTop: 10,
  },
});
