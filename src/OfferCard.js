import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './theme';
import { Icon, IconButton } from './Icons';

const statusNames = { active: 'Resgatado', used: 'Utilizado', expired: 'Expirado' };

export function FavoriteButton({ offer, saved, onToggle, saving, overlay }) {
  return (
    <IconButton name="heart" disabled={saving} overlay={overlay} highlighted={saved}
      label={`${saved ? 'Remover dos salvos' : 'Salvar'} ${offer.name}`}
      onPress={() => onToggle(offer.id)} />
  );
}

export function OfferCard({ offer, status, featured, onOpen, saved, onToggle, saving }) {
  const favorite = (
    <FavoriteButton offer={offer} saved={saved} onToggle={onToggle} saving={saving} overlay={featured} />
  );
  const label = `${offer.name}, ${offer.discount}, ${offer.description}, ${offer.district}`;

  if (featured) {
    return (
      <View style={styles.hero}>
        <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => onOpen(offer)}
          style={({ pressed }) => [styles.cover, pressed && styles.dim]}>
          <Image source={offer.image} style={[StyleSheet.absoluteFill, styles.heroPhoto]} />
          <LinearGradient colors={['#08090822', '#08090835', '#080908FA']}
            locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
          <View style={styles.badge}>
            <Icon name="star" size={14} color={colors.background} filled />
            <Text style={styles.badgeText}>Destaque</Text>
          </View>
          <View style={styles.heroBottom}>
            <View style={styles.info}>
              <Text style={styles.heroDiscount}>{offer.discount}</Text>
              <Text style={styles.heroName}>{offer.name}</Text>
              <Text style={styles.heroDescription}>{offer.description}</Text>
            </View>
            <View style={styles.arrow}>
              <Icon name="arrow" color={colors.background} size={23} />
            </View>
          </View>
        </Pressable>
        <View style={styles.heroFavorite}>{favorite}</View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => onOpen(offer)}
        style={({ pressed }) => [styles.main, pressed && styles.dim]}>
        <Image source={offer.image} style={styles.thumb} />
        <View style={styles.info}>
          <Text style={styles.name}>{offer.name}</Text>
          <Text style={styles.area}>{offer.district}</Text>
          <View style={styles.summary}>
            <Text style={styles.discount}>{offer.discount}</Text>
            {status !== 'available' && <Text style={styles.status}>{statusNames[status]}</Text>}
          </View>
        </View>
      </Pressable>
      {favorite}
    </View>
  );
}

const styles = StyleSheet.create({
  dim: { opacity: 0.7 },
  hero: { borderRadius: 24, overflow: 'hidden', backgroundColor: colors.surface },
  cover: { minHeight: 218, padding: 18, justifyContent: 'space-between', gap: 40 },
  heroPhoto: { width: '100%', height: '100%' },
  badge: {
    backgroundColor: colors.accent, alignSelf: 'flex-start', borderRadius: 16,
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7,
  },
  badgeText: { color: colors.background, fontSize: 13, fontWeight: '700' },
  heroFavorite: { position: 'absolute', right: 12, top: 12 },
  heroBottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  heroDiscount: { color: '#FFF', fontSize: 39, fontWeight: '800', letterSpacing: -1.5 },
  heroName: { color: '#FFF', fontSize: 19, fontWeight: '700', marginTop: 2 },
  heroDescription: { color: '#F1F1F0', fontSize: 14, marginTop: 4 },
  arrow: {
    width: 45, height: 45, borderRadius: 24, backgroundColor: colors.text,
    alignItems: 'center', justifyContent: 'center',
  },
  card: {
    flexDirection: 'row', alignItems: 'center', padding: 11, paddingRight: 6,
    borderRadius: 21, backgroundColor: colors.surface,
  },
  main: { flex: 1, flexDirection: 'row', gap: 14, alignItems: 'center' },
  info: { flex: 1, minWidth: 0 },
  thumb: { borderRadius: 14, width: 84, height: 84, backgroundColor: colors.raised },
  name: { color: colors.text, fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  area: { color: colors.muted, fontSize: 14, marginTop: 4 },
  summary: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7, marginTop: 9 },
  discount: { color: colors.accent, fontSize: 15, fontWeight: '700' },
  status: { color: colors.muted, fontSize: 13, fontWeight: '500' },
});
