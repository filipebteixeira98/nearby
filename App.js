import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { defaultFilters, Discovery } from './src/Discovery';
import { Icon } from './src/Icons';
import { OfferCard } from './src/OfferCard';
import { OfferDetails } from './src/OfferDetails';
import { colors } from './src/theme';
import { offers } from './src/offers';
import { getStatus, matchesSearch, toggleFavorite } from './src/coupons';
import { useWallet } from './src/useWallet';

const tabs = [
  { title: 'Explorar', icon: 'compass', empty: 'Nenhuma oferta encontrada' },
  { title: 'Salvos', icon: 'heart', empty: 'Você ainda não salvou ofertas' },
  { title: 'Meus cupons', icon: 'ticket', empty: 'Você ainda não resgatou cupons' },
];

function Navigation({ current, onSelect }) {
  return (
    <View style={styles.nav}>
      {tabs.map(tab => {
        const selected = current === tab;
        const color = selected ? colors.accent : colors.muted;
        return (
          <Pressable key={tab.title} accessibilityRole="tab" accessibilityState={{ selected }}
            onPress={() => onSelect(tab)} style={styles.tab}>
            <Icon name={tab.icon} color={color} size={23} />
            <Text style={[styles.tabLabel, { color }]}>{tab.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Nearby() {
  const account = useWallet();
  const { wallet, save, error, saving, load } = account;
  const [current, setCurrent] = useState(tabs[0]);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState(defaultFilters);
  const [today, setToday] = useState(() => new Date());
  const wide = useWindowDimensions().width >= 740;

  useEffect(() => {
    const midnight = new Date(today);
    midnight.setHours(24, 0, 0, 0);
    const timeout = setTimeout(() => setToday(new Date()), midnight.getTime() - Date.now());
    return () => clearTimeout(timeout);
  }, [today]);

  if (!wallet) {
    return (
      <View style={styles.empty}>
        {error ? (
          <>
            <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
            <Pressable accessibilityRole="button" onPress={load} style={styles.link}>
              <Text style={styles.linkText}>Tentar novamente</Text>
            </Pressable>
          </>
        ) : <ActivityIndicator color={colors.accent} />}
      </View>
    );
  }

  const exploring = current === tabs[0];
  const { query, district, category } = filters;
  const filtered = !!query.trim() || !!district || category !== 'Todos';
  const visible = offers.filter(offer => {
    if (current === tabs[1]) return wallet.favorites.includes(offer.id);
    if (current === tabs[2]) return !!wallet.coupons[offer.id];
    return getStatus(wallet, offer, today) === 'available'
      && (!district || offer.district === district)
      && (category === 'Todos' || category === offer.category)
      && matchesSearch(offer, query);
  });

  if (current === tabs[2]) {
    const rank = { active: 0, used: 1, expired: 2 };
    visible.sort((a, b) => rank[getStatus(wallet, a, today)] - rank[getStatus(wallet, b, today)]);
  }

  const featured = exploring && !filtered ? visible[0] : null;
  const otherOffers = visible.filter(offer => offer !== featured);

  function onToggle(id) {
    save(toggleFavorite(wallet, id));
  }

  function card(offer) {
    return (
      <OfferCard offer={offer} onOpen={setSelected} featured={offer === featured}
        saved={wallet.favorites.includes(offer.id)} onToggle={onToggle} saving={saving}
        status={getStatus(wallet, offer, today)} />
    );
  }

  function explore() {
    setFilters(defaultFilters);
    setCurrent(tabs[0]);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView key={current.title} keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {exploring
          ? <Discovery filters={filters} onChange={setFilters} />
          : <Text accessibilityRole="header" style={styles.title}>{current.title}</Text>}
        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        {featured && card(featured)}
        {exploring && otherOffers.length > 0 && (
          <View style={[styles.headingRow, !!featured && styles.afterHero]}>
            <Text style={styles.heading}>{featured ? 'Mais ofertas' : 'Resultados'}</Text>
            {filtered ? (
              <Pressable accessibilityRole="button" onPress={explore} hitSlop={10}>
                <Text style={styles.filterReset}>Limpar filtros</Text>
              </Pressable>
            ) : <Text style={styles.count}>{otherOffers.length === 1 ? '1 local' : `${otherOffers.length} locais`}</Text>}
          </View>
        )}
        <View style={styles.grid}>
          {otherOffers.map(offer => (
            <View key={offer.id} style={wide ? styles.half : styles.full}>{card(offer)}</View>
          ))}
        </View>
        {!visible.length && (
          <View style={styles.empty}>
            <Icon name={current.icon} color={colors.muted} size={40} />
            <Text style={styles.emptyTitle}>{current.empty}</Text>
            <Pressable accessibilityRole="button" style={styles.link}
              onPress={exploring && !filtered ? () => setCurrent(tabs[2]) : explore}>
              <Text style={styles.linkText}>
                {exploring ? (filtered ? 'Limpar filtros' : 'Ver meus cupons') : 'Explorar ofertas'}
              </Text>
            </Pressable>
          </View>
        )}
        <Text style={styles.demo}>Catálogo de demonstração</Text>
      </ScrollView>
      <Navigation current={current} onSelect={setCurrent} />
      {selected && <OfferDetails offer={selected} onClose={() => setSelected(null)}
        onToggle={onToggle} account={account} />}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider style={styles.background}>
      <StatusBar barStyle="light-content" />
      <Nearby />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  background: { backgroundColor: colors.background },
  screen: { flex: 1, width: '100%', alignSelf: 'center', maxWidth: 880 },
  content: { paddingHorizontal: 19, paddingTop: 15, paddingBottom: 24, flexGrow: 1 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', letterSpacing: -1, marginVertical: 18 },
  error: { color: colors.error, fontSize: 16, marginBottom: 16, textAlign: 'center' },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  afterHero: { marginTop: 25 },
  heading: { color: colors.text, fontWeight: '700', fontSize: 21, letterSpacing: -0.6 },
  count: { color: colors.muted, fontSize: 14 },
  filterReset: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  half: { width: '49%' },
  full: { width: '100%' },
  demo: { marginTop: 24, fontSize: 13, color: colors.muted, textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 25, gap: 18 },
  emptyTitle: { color: colors.text, fontSize: 18, textAlign: 'center', fontWeight: '600' },
  link: { paddingVertical: 14, paddingHorizontal: 16, backgroundColor: colors.raised, borderRadius: 16 },
  linkText: { color: colors.accent, fontWeight: '600', fontSize: 15 },
  nav: { flexDirection: 'row', paddingVertical: 8, borderTopWidth: 1, borderColor: colors.raised },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 5, minHeight: 53 },
  tabLabel: { fontSize: 13, fontWeight: '600' },
});
