import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DatabaseService, { Testimonial as DBTestimonial } from '../services/DatabaseService';

export const TestimonialsScreen: React.FC = () => {
  const db = DatabaseService.getInstance();
  const [testimonials, setTestimonials] = useState<DBTestimonial[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [quote, setQuote] = useState('');

  useEffect(() => {
    loadTestimonials();
  }, []);

  const loadTestimonials = async () => {
    const items = await db.getAllTestimonials();
    setTestimonials(items);
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const saveTestimonial = async () => {
    if (!name.trim() || !quote.trim()) {
      Alert.alert('Missing info', 'Please enter a name and testimonial.');
      return;
    }
    try {
      await db.addTestimonial({ name: name.trim(), photoUri: photoUri || '', quote: quote.trim() });
      setIsModalVisible(false);
      setPhotoUri(null);
      setName('');
      setQuote('');
      await loadTestimonials();
    } catch (e) {
      Alert.alert('Error', 'Failed to save testimonial');
    }
  };

  const renderItem = ({ item }: { item: DBTestimonial }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.photoUri || 'https://via.placeholder.com/80' }} style={styles.avatar} />
      <View style={styles.content}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.quote}>“{item.quote}”</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={async () => {
          const ok = await db.deleteTestimonial(item.id);
          if (ok) loadTestimonials();
        }}
      >
        <Text style={{ color: '#DC2626', fontWeight: '700' }}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Patient Testimonials</Text>
      <FlatList
        data={testimonials}
        keyExtractor={(t) => t.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        ListEmptyComponent={() => (
          <View style={styles.empty}> 
            <Text style={styles.emptyText}>No testimonials yet</Text>
            <Text style={styles.emptySub}>Tap the + button to add one</Text>
          </View>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setIsModalVisible(true)}>
        <Text style={styles.fabIcon}>＋</Text>
      </TouchableOpacity>

      <Modal visible={isModalVisible} transparent animationType="slide" onRequestClose={() => setIsModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Testimonial</Text>
            <TouchableOpacity style={styles.photoPicker} onPress={pickPhoto}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              ) : (
                <Text style={styles.photoPlaceholder}>Pick photo</Text>
              )}
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
              placeholder="Testimonial"
              multiline
              value={quote}
              onChangeText={setQuote}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => setIsModalVisible(false)}>
                <Text style={styles.actionTextCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={saveTestimonial}>
                <Text style={styles.actionTextSave}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  deleteBtn: {
    padding: 6,
    marginLeft: 8,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 12,
    backgroundColor: '#E2E8F0',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  quote: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#2563EB',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  fabIcon: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 12 },
  photoPicker: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  photoPreview: { width: 96, height: 96 },
  photoPlaceholder: { color: '#475569' },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 },
  actionBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, marginLeft: 8 },
  cancelBtn: { backgroundColor: '#F1F5F9' },
  saveBtn: { backgroundColor: '#059669' },
  actionTextCancel: { color: '#0F172A', fontWeight: '600' },
  actionTextSave: { color: '#FFFFFF', fontWeight: '700' },
  empty: { padding: 24, alignItems: 'center' },
  emptyText: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  emptySub: { fontSize: 13, color: '#64748B', marginTop: 4 },
});


