import { useState } from 'react';
import { ImageBackground, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import { Icon, IconButton } from './Icons';
import { FavoriteButton } from './OfferCard';
import { colors } from './theme';
import { claimCoupon, getStatus, markCouponUsed } from './coupons';

function CouponCode({ code }) {
  const [feedback, setFeedback] = useState(null);

  async function copyCode() {
    try {
      const copied = await Clipboard.setStringAsync(code);
      setFeedback(copied ? 'Código copiado' : 'Selecione o código para copiar');
    } catch {
      setFeedback('Selecione o código para copiar');
    }
  }

  return (
    <View style={styles.ticket}>
      <Text style={styles.ticketTitle}>Seu cupom</Text>
      <View style={styles.divider} />
      <View style={styles.codeRow}>
        <Text selectable style={styles.code}>{code}</Text>
        <IconButton name="copy" label="Copiar código" onPress={copyCode} />
      </View>
      {!!feedback && <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>}
    </View>
  );
}

export function OfferDetails({ offer, account, onClose, onToggle }) {
  const { wallet, save, saving, error } = account;
  const [confirming, setConfirming] = useState(false);
  const status = getStatus(wallet, offer);
  const active = status === 'active';
  const finished = status === 'used' || status === 'expired';
  const expiration = offer.expiresOn.split('-').reverse().join('/');

  function handleAction() {
    if (status === 'available') {
      save(claimCoupon(wallet, offer));
    } else if (!confirming) {
      setConfirming(true);
    } else {
      save(markCouponUsed(wallet, offer));
      setConfirming(false);
    }
  }

  function goBack() {
    if (confirming) setConfirming(false);
    else onClose();
  }

  const actionLabel = confirming ? 'Confirmar uso' : active ? 'Marcar como usado' : 'Resgatar cupom';

  return (
    <Modal animationType="slide" onRequestClose={goBack}>
      <SafeAreaView style={styles.background}>
        <View style={styles.container}>
          <ScrollView contentContainerStyle={styles.content}>
            <ImageBackground source={offer.image} style={styles.hero} imageStyle={styles.photo}>
              <LinearGradient colors={['#0005', '#0000', '#000B']} style={StyleSheet.absoluteFill} />
              <View style={styles.row}>
                <IconButton name="back" label="Voltar" onPress={goBack} overlay />
                <FavoriteButton offer={offer} onToggle={onToggle} saving={saving} overlay
                  saved={wallet.favorites.includes(offer.id)} />
              </View>
              <Text style={styles.discount}>{offer.discount}</Text>
            </ImageBackground>
            <View style={styles.body}>
              <Text accessibilityRole="header" style={styles.title}>{offer.name}</Text>
              <View style={styles.line}>
                <Icon name="pin" size={18} color={colors.muted} />
                <Text style={styles.meta}>{offer.district}, Salvador</Text>
              </View>
              {active && <CouponCode code={offer.code} />}
              <Text style={styles.description}>{offer.description}</Text>
              <Text style={styles.terms}>{offer.terms}</Text>
              <View style={styles.line}>
                <Icon name="calendar" size={18} color={colors.accent} />
                <Text style={styles.meta}>Válido até {expiration}</Text>
              </View>
              <Text style={styles.disclaimer}>
                Oferta de demonstração. Este cupom não tem valor comercial.
              </Text>
            </View>
          </ScrollView>
          <View style={styles.footer}>
            {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            {finished ? (
              <View style={styles.finished}>
                <Icon name={status === 'used' ? 'check' : 'calendar'} color={colors.muted} />
                <Text style={styles.finishedLabel}>{status === 'used' ? 'Utilizado' : 'Expirado'}</Text>
              </View>
            ) : (
              <>
                {confirming && (
                  <Text style={styles.confirmation}>O cupom será encerrado e não poderá ser usado novamente.</Text>
                )}
                <View style={styles.row}>
                  {confirming && (
                    <Pressable accessibilityRole="button" onPress={goBack} style={styles.cancel}>
                      <Text style={styles.cancelText}>Cancelar</Text>
                    </Pressable>
                  )}
                  <Pressable accessibilityRole="button" accessibilityLabel={actionLabel}
                    disabled={saving} onPress={handleAction}
                    style={({ pressed }) => [styles.action, (pressed || saving) && styles.dim]}>
                    {!confirming && <Icon name={active ? 'check' : 'ticket'} color={colors.background} />}
                    <Text style={styles.actionText}>{actionLabel}</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colors.background },
  container: { width: '100%', maxWidth: 610, flex: 1, alignSelf: 'center' },
  content: { paddingBottom: 24 },
  hero: {
    width: '100%', aspectRatio: 1.55, maxHeight: 302, padding: 16,
    justifyContent: 'space-between', overflow: 'hidden',
  },
  photo: { width: '100%', height: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  discount: {
    alignSelf: 'flex-start', backgroundColor: colors.accent, color: colors.background,
    fontSize: 21, fontWeight: '800', borderRadius: 13, paddingVertical: 8, paddingHorizontal: 14,
    overflow: 'hidden',
  },
  body: { paddingHorizontal: 22, gap: 13 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', letterSpacing: -1, marginTop: 22 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  meta: { color: colors.muted, fontSize: 15, flex: 1 },
  description: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 9 },
  terms: { color: colors.muted, fontSize: 16, lineHeight: 24 },
  disclaimer: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 10 },
  ticket: { backgroundColor: colors.surface, borderRadius: 20, padding: 17, marginTop: 8 },
  ticketTitle: { color: colors.muted, fontSize: 15, fontWeight: '500' },
  divider: { borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', marginVertical: 11 },
  codeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  code: { fontSize: 27, letterSpacing: 2, fontWeight: '800', color: colors.accent },
  feedback: { color: colors.accent, fontSize: 14, marginTop: 4 },
  footer: { padding: 18, gap: 14, borderTopWidth: 1, borderColor: colors.raised },
  action: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: colors.accent, minHeight: 56, borderRadius: 18, paddingHorizontal: 8,
  },
  actionText: { fontSize: 16, fontWeight: '700', color: colors.background, flexShrink: 1, textAlign: 'center' },
  dim: { opacity: 0.65 },
  cancel: { padding: 12 },
  cancelText: { color: colors.text, fontSize: 16 },
  error: { color: colors.error, fontSize: 15 },
  confirmation: { fontSize: 16, color: colors.text, lineHeight: 22 },
  finished: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52 },
  finishedLabel: { color: colors.muted, fontSize: 17, fontWeight: '700' },
});
