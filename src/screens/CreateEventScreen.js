import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { collection, addDoc } from 'firebase/firestore';
import { auth, db } from '../../config/config.firebase';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Ionicons } from '@expo/vector-icons';
import styles from './CreateEventScreenStyles';

export default function CreateEventScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Date/Time picker states
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isTimePickerVisible, setTimePickerVisibility] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const handleConfirmDate = (selectedDate) => {
    const formattedDate = selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD format
    setDate(formattedDate);
    setSelectedDate(selectedDate);
    hideDatePicker();
  };

  const showTimePicker = () => {
    setTimePickerVisibility(true);
  };

  const hideTimePicker = () => {
    setTimePickerVisibility(false);
  };

  const handleConfirmTime = (selectedTime) => {
    const hours = selectedTime.getHours().toString().padStart(2, '0');
    const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
    const formattedTime = `${hours}:${minutes}`;
    setTime(formattedTime);
    setSelectedTime(selectedTime);
    hideTimePicker();
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!title.trim()) {
      newErrors.title = 'Event title is required';
    }
    
    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    if (!date.trim()) {
      newErrors.date = 'Date is required';
    }
    
    if (!time.trim()) {
      newErrors.time = 'Time is required';
    }
    
    if (!location.trim()) {
      newErrors.location = 'Location is required';
    }
    
    if (capacity && isNaN(capacity)) {
      newErrors.capacity = 'Capacity must be a number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateEvent = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const currentUser = auth.currentUser;
      await addDoc(collection(db, 'events'), {
        title,
        description,
        date,
        time,
        location,
        capacity: capacity ? parseInt(capacity) : null,
        userId: currentUser.uid,
        organizerName: currentUser.displayName || currentUser.email,
        createdAt: new Date().toISOString(),
        favoritedBy: []
      });
      
      Alert.alert('Success', 'Event created successfully!');
      // Reset form
      setTitle('');
      setDescription('');
      setDate('');
      setTime('');
      setLocation('');
      setCapacity('');
      setSelectedDate(null);
      setSelectedTime(null);
      navigation.navigate('Dashboard');
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Create New Event</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Event Title *</Text>
            <TextInput
              style={[styles.input, errors.title && styles.inputError]}
              placeholder="Enter event title"
              placeholderTextColor="#999"
              value={title}
              onChangeText={setTitle}
            />
            {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea, errors.description && styles.inputError]}
              placeholder="Enter event description"
              placeholderTextColor="#999"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
            {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
          </View>
          
          <View style={styles.row}>
            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.label}>Date *</Text>
              <TouchableOpacity 
                style={[styles.input, styles.pickerInput, errors.date && styles.inputError]}
                onPress={showDatePicker}
              >
                <Text style={date ? styles.pickerText : styles.pickerPlaceholder}>
                  {date || 'Select date'}
                </Text>
                <Ionicons name="calendar-outline" size={20} color="#666" />
              </TouchableOpacity>
              {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}
            </View>
            
            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.label}>Time *</Text>
              <TouchableOpacity 
                style={[styles.input, styles.pickerInput, errors.time && styles.inputError]}
                onPress={showTimePicker}
              >
                <Text style={time ? styles.pickerText : styles.pickerPlaceholder}>
                  {time || 'Select time'}
                </Text>
                <Ionicons name="time-outline" size={20} color="#666" />
              </TouchableOpacity>
              {errors.time && <Text style={styles.errorText}>{errors.time}</Text>}
            </View>
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Location *</Text>
            <TextInput
              style={[styles.input, errors.location && styles.inputError]}
              placeholder="Enter event location"
              placeholderTextColor="#999"
              value={location}
              onChangeText={setLocation}
            />
            {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Capacity (Optional)</Text>
            <TextInput
              style={[styles.input, errors.capacity && styles.inputError]}
              placeholder="Maximum number of attendees"
              placeholderTextColor="#999"
              value={capacity}
              onChangeText={setCapacity}
              keyboardType="numeric"
            />
            {errors.capacity && <Text style={styles.errorText}>{errors.capacity}</Text>}
          </View>
          
          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleCreateEvent}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Creating Event...' : 'Create Event'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <DateTimePickerModal
          isVisible={isDatePickerVisible}
          mode="date"
          onConfirm={handleConfirmDate}
          onCancel={hideDatePicker}
          minimumDate={new Date()}
        />
        
        <DateTimePickerModal
          isVisible={isTimePickerVisible}
          mode="time"
          onConfirm={handleConfirmTime}
          onCancel={hideTimePicker}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}