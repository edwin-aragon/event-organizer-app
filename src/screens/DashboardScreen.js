import { useState, useEffect, useLayoutEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { collection, query, onSnapshot, deleteDoc, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { auth, db } from '../../config/config.firebase';
import styles from './DasboardScreenStyles';

export default function DashboardScreen({ navigation }) {
  const [events, setEvents] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const currentUser = auth.currentUser;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: 'Events',
      headerRight: () => (
        <TouchableOpacity onPress={handleLogout} style={{ marginRight: 15 }}>
          <Ionicons name="log-out-outline" size={24} color="#007bff" />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    const q = query(collection(db, 'events'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const eventsData = [];
      querySnapshot.forEach((doc) => {
        eventsData.push({ id: doc.id, ...doc.data() });
      });
      setEvents(eventsData);
      
      // Extract favorites for current user
      const userFavorites = eventsData
        .filter(event => event.favoritedBy?.includes(currentUser.uid))
        .map(event => event.id);
      setFavorites(userFavorites);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          }
        }
      ]
    );
  };

  const handleDeleteEvent = (eventId, eventTitle) => {
    Alert.alert(
      'Delete Event',
      `Are you sure you want to delete "${eventTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'events', eventId));
              Alert.alert('Success', 'Event deleted successfully');
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          }
        }
      ]
    );
  };

  const toggleFavorite = async (eventId) => {
    try {
      const eventRef = doc(db, 'events', eventId);
      if (favorites.includes(eventId)) {
        await updateDoc(eventRef, {
          favoritedBy: arrayRemove(currentUser.uid)
        });
      } else {
        await updateDoc(eventRef, {
          favoritedBy: arrayUnion(currentUser.uid)
        });
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderEventItem = ({ item }) => {
    const isOwner = item.userId === currentUser.uid;
    const isFavorited = item.favoritedBy?.includes(currentUser.uid);
    
    return (
      <View style={styles.eventCard}>
        <View style={styles.eventHeader}>
          <Text style={styles.eventTitle}>{item.title}</Text>
          <TouchableOpacity onPress={() => toggleFavorite(item.id)}>
            <Ionicons 
              name={isFavorited ? "heart" : "heart-outline"} 
              size={24} 
              color={isFavorited ? "#ff3333" : "#666"}
            />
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
          {isOwner && (
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                onPress={() => navigation.navigate('EditEvent', { event: item })}
                style={styles.editButton}
              >
                <Ionicons name="pencil" size={18} color="#007bff" />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => handleDeleteEvent(item.id, item.title)}
                style={styles.deleteButton}
              >
                <Ionicons name="trash" size={18} color="#ff3333" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {events.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No events yet</Text>
          <Text style={styles.emptySubtext}>Create your first event!</Text>
        </View>
      ) : (
        <FlatList
          data={events}
          renderItem={renderEventItem}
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
