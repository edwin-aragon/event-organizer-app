import { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, onSnapshot, updateDoc, doc, arrayRemove } from 'firebase/firestore';
import { auth, db } from '../../config/config.firebase';
import styles from './FavoritesScreenStyles';

export default function FavoritesScreen({ navigation }) {
  const [favoriteEvents, setFavoriteEvents] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'events'),
      where('favoritedBy', 'array-contains', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const events = [];
      querySnapshot.forEach((doc) => {
        events.push({ id: doc.id, ...doc.data() });
      });
      setFavoriteEvents(events);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const removeFavorite = (eventId, eventTitle) => {
    Alert.alert(
      'Remove from Favorites',
      `Are you sure you want to remove "${eventTitle}" from your favorites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            try {
              const eventRef = doc(db, 'events', eventId);
              await updateDoc(eventRef, {
                favoritedBy: arrayRemove(currentUser.uid)
              });
              Alert.alert('Success', 'Event removed from favorites');
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          }
        }
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderFavoriteItem = ({ item }) => {
    return (
      <View style={styles.eventCard}>
        <View style={styles.eventHeader}>
          <Text style={styles.eventTitle}>{item.title}</Text>
          <TouchableOpacity onPress={() => removeFavorite(item.id, item.title)}>
            <Ionicons name="heart" size={24} color="#ff3333" />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.eventDate}>
          <Ionicons name="calendar-outline" size={14} /> {item.date} at {item.time}
        </Text>
        <Text style={styles.eventLocation}>
          <Ionicons name="location-outline" size={14} /> {item.location}
        </Text>
        <Text style={styles.eventDescription}>{item.description}</Text>
        
        <View style={styles.eventFooter}>
          <Text style={styles.eventOrganizer}>
            By: {item.organizerName || 'Unknown'}
          </Text>
          {item.capacity && (
            <Text style={styles.eventCapacity}>
              <Ionicons name="people-outline" size={14} /> {item.capacity} spots
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {favoriteEvents.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No favorite events</Text>
          <Text style={styles.emptySubtext}>
            Add events to favorites from the Events tab
          </Text>
        </View>
      ) : (
        <FlatList
          data={favoriteEvents}
          renderItem={renderFavoriteItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </View>
  );
}