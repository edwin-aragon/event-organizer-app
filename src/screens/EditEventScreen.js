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
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/config.firebase';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Ionicons } from '@expo/vector-icons';
import styles from './EditEventScreenStyles';

export default function EditEventScreen({ route, navigation }) {
  const { event } = route.params;
  const [title, setTitle] = useState(event.title);
  const [description, setDescription] = useState(event.description);
  const [date, setDate] = useState(event.date);
  const [time, setTime] = useState(event.time);
  const [location, setLocation] = useState(event.location);
  const [capacity, setCapacity] = useState(event.capacity ? event.capacity.toString() : '');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Date/Time picker states
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isTimePickerVisible, setTimePickerVisibility] = useState(false);
  
  // Initialize selected date/time from existing event
  const [selectedDate, setSelectedDate] = useState(() => {
    if (event.date) {
      const [year, month, day] = event.date.split('-');
      return new Date(year, month - 1, day);
    }
    return null;
  });
  
  const [selectedTime, setSelectedTime] = useState(() => {
    if (event.time) {
      const [hours, minutes] = event.time.split(':');
      const date = new Date();
      date.setHours(parseInt(hours), parseInt(minutes));
      return date;
    }
    return null;
  });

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

  const handleUpdateEvent = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const eventRef = doc(db, 'events', event.id);
      await updateDoc(eventRef, {
        title,
        description,
        date,
        time,
        location,
        capacity: capacity ? parseInt(capacity) : null,
        updatedAt: new Date().toISOString()
      });
      
      Alert.alert('Success', 'Event updated successfully!');
      navigation.goBack();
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
          <Text style={styles.title}>Edit Event</Text>
          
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
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]}
              onPress={() => navigation.goBack()}
            >
              <Text style={[styles.buttonText, styles.cancelButtonText]}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.saveButton, loading && styles.buttonDisabled]}
              onPress={handleUpdateEvent}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Updating...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <DateTimePickerModal
          isVisible={isDatePickerVisible}
          mode="date"
          onConfirm={handleConfirmDate}
          onCancel={hideDatePicker}
          date={selectedDate || new Date()}
          minimumDate={new Date()}
        />
        
        <DateTimePickerModal
          isVisible={isTimePickerVisible}
          mode="time"
          onConfirm={handleConfirmTime}
          onCancel={hideTimePicker}
          date={selectedTime || new Date()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}