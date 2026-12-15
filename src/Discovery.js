import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Brand } from './Brand';
import { Icon, IconButton } from './Icons';
import { categories, districts } from './offers';
import { colors } from './theme';

export const defaultFilters = { query: '', category: 'Todos', district: '' };

function DistrictPicker({ district, onChoose, onClose }) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={onClose} />
        <View style={styles.dialog}>
          <View style={styles.row}>
            <Text accessibilityRole="header" style={styles.heading}>Onde buscar?</Text>
            <IconButton name="close" label="Fechar" onPress={onClose} />
          </View>
          <ScrollView>
            {['', ...districts].map(item => (
              <Pressable key={item} accessibilityRole="radio" accessibilityState={{ checked: item === district }}
                onPress={() => onChoose(item)} style={styles.choice}>
                <Text style={styles.option}>{item || 'Toda Salvador'}</Text>
                {item === district && <Icon name="check" color={colors.accent} />}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function Discovery({ filters, onChange }) {
  const [choosing, setChoosing] = useState(false);
  const { district, category, query } = filters;

  return (
    <View style={styles.filters}>
      <View style={styles.row}>
        <Brand />
        <Pressable accessibilityRole="button" accessibilityLabel="Escolher bairro"
          style={styles.place} onPress={() => setChoosing(true)}>
          <Icon name="pin" size={18} color={colors.accent} />
          <Text style={styles.placeName} numberOfLines={1}>{district || 'Salvador'}</Text>
          <Icon name="down" color={colors.muted} size={16} />
        </Pressable>
      </View>
      <View style={styles.search}>
        <Icon name="search" size={21} color={colors.muted} />
        <TextInput value={query} onChangeText={value => onChange({ ...filters, query: value })}
          accessibilityLabel="Buscar ofertas ou lugares" placeholder="Buscar ofertas ou lugares"
          placeholderTextColor={colors.muted} autoCorrect={false} returnKeyType="search"
          style={styles.field} maxLength={80} />
        {!!query && <IconButton name="close" label="Limpar busca" onPress={() => onChange({ ...filters, query: '' })} />}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.categories}>
        {categories.map(item => (
          <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: category === item }}
            style={[styles.chip, category === item && styles.selected]}
            onPress={() => onChange({ ...filters, category: item })}>
            <Text style={[styles.category, category === item && styles.selectedText]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {choosing && <DistrictPicker district={district} onClose={() => setChoosing(false)}
        onChoose={value => {
          onChange({ ...filters, district: value });
          setChoosing(false);
        }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 15, marginBottom: 20 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  place: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 5, flexShrink: 1 },
  placeName: { fontWeight: '600', fontSize: 15, color: colors.text, flexShrink: 1 },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 15,
    backgroundColor: colors.surface, borderRadius: 16, paddingRight: 4,
    borderColor: colors.raised, borderWidth: 1,
  },
  field: { flex: 1, minWidth: 0, height: 50, fontSize: 16, color: colors.text },
  categories: { gap: 6 },
  chip: {
    minHeight: 44, justifyContent: 'center', paddingHorizontal: 11, borderRadius: 22,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.text },
  category: { fontSize: 14, fontWeight: '600', color: colors.muted },
  selectedText: { color: colors.background },
  overlay: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000A' },
  dialog: { width: '100%', maxWidth: 405, maxHeight: '80%', backgroundColor: colors.surface, padding: 22, borderRadius: 24 },
  heading: { color: colors.text, fontSize: 22, fontWeight: '700' },
  choice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 55 },
  option: { color: colors.text, fontSize: 17 },
});
