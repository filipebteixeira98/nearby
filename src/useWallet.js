import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { emptyWallet, isValidWallet } from './coupons';

const storageKey = 'nearby:wallet:v1';

export function useWallet() {
  const [wallet, setWallet] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function load() {
    setError(null);
    try {
      const stored = await AsyncStorage.getItem(storageKey);
      const data = stored === null ? emptyWallet : JSON.parse(stored);
      if (!isValidWallet(data)) throw new Error('Invalid wallet');
      setWallet(data);
    } catch {
      setError('Não foi possível ler seus cupons. Os dados foram preservados.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(next) {
    if (saving || !wallet || next === wallet) return;
    setSaving(true);
    setError(null);
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      setWallet(next);
    } catch {
      setError('Falha ao salvar no dispositivo. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return { wallet, saving, error, load, save };
}
