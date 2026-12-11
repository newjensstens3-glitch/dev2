import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useWalletStore, type NotificationSettings } from './wallet-store';
import { formatCurrency } from './wallet-data';

function getIntervalMs(frequency: number, unit: NotificationSettings['unit']): number {
  const factor = { ms: 1, sec: 1000, min: 60000, hr: 3600000 }[unit];
  return Math.max(250, frequency * factor);
}

async function showSystemNotification(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (window.Notification.permission !== 'granted') return;
  try {
    new window.Notification(title, { body, icon: '/favicon.ico' });
  } catch {
    /* ignoriert */
  }
}

/**
 * Laeuft rein lokal: erzeugt eingehende Betraege gemaess den Einstellungen,
 * schreibt sie in den Store und zeigt optional eine Systembenachrichtigung.
 * Es gibt keinen Server, keine Lizenz und keine Zahlung.
 */
export function useSimulator() {
  const notificationSettings = useWalletStore((s) => s.notificationSettings);
  const updateNotificationSettings = useWalletStore((s) => s.updateNotificationSettings);
  const settingsRef = useRef(notificationSettings);

  useEffect(() => {
    settingsRef.current = notificationSettings;
  }, [notificationSettings]);

  useEffect(() => {
    if (!notificationSettings.isActive || notificationSettings.remainingTimes <= 0) return;

    let cancelled = false;
    let fired = 0;
    const settings = settingsRef.current;
    const intervalMs = getIntervalMs(settings.frequency, settings.unit);

    const run = () => {
      if (cancelled) return;
      const current = settingsRef.current;
      if (!current.isActive || current.remainingTimes <= 0) return;

      const result = useWalletStore.getState().triggerSimulatedTransaction();
      if (!result) return;

      fired += 1;
      const label = `${result.amount} ${result.symbol}`;

      if (current.pushEnabled) {
        void showSystemNotification('Zahlung erhalten', `${label} eingegangen`);
      }
      toast.success('Zahlung erhalten', { description: `${label} wurde deinem Guthaben gutgeschrieben` });

      if (fired >= current.remainingTimes) {
        const finalSettings = useWalletStore.getState().notificationSettings;
        updateNotificationSettings({ isActive: false, remainingTimes: 0, totalTimes: finalSettings.totalTimes });
      }
    };

    const startTimer = window.setTimeout(() => {
      run();
      const handle = window.setInterval(run, intervalMs);
      timers.add(handle);
    }, Math.max(0, settings.initialDelay));
    const timers = new Set<number>([startTimer]);

    return () => {
      cancelled = true;
      for (const timer of timers) {
        window.clearTimeout(timer);
        window.clearInterval(timer);
      }
    };
  }, [notificationSettings.isActive, notificationSettings.remainingTimes, notificationSettings.frequency, notificationSettings.unit, notificationSettings.initialDelay, updateNotificationSettings]);

  // Guthaben-Boost: erhoeht ein Token nach jeder N-ten Aktualisierung.
  useEffect(() => {
    const boostConfig = useWalletStore.getState().boostConfig;
    if (!boostConfig.enabled) return;
    const handle = window.setInterval(() => {
      const { boostConfig: config, handleRefreshBoost } = useWalletStore.getState();
      if (config.enabled) handleRefreshBoost();
    }, 10000);
    return () => window.clearInterval(handle);
  }, [notificationSettings.isActive]);
}

export function describeLiveValue(value: number, currency: string) {
  return formatCurrency(value, currency);
}
