import React, { useState } from 'react';
import { toast } from 'sonner';
import { useWalletStore } from '../lib/wallet-store';
import { DEFAULT_NOTIFICATION_SETTINGS } from '../lib/wallet-store';
import Avatar from '../components/avatar';
import { CURRENCY_SYMBOLS } from '../lib/wallet-data';
import {
  IconChevronLeft, IconChevronRight, IconSearch, IconLayers, IconBell,
  IconSliders, IconShield, IconLock, IconGlobe, IconUsers, IconTerminal, IconHelp,
  IconRefresh, IconClose,
} from '../components/ui/icons';

function Row({ icon, label, value, onClick }: { icon: React.ReactNode; label: string; value?: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="action-btn flex w-full items-center justify-between px-4 py-[15px] text-left">
      <span className="flex items-center gap-3.5">
        <span className="flex w-[22px] items-center justify-center text-[#AB9FF2]">{icon}</span>
        <span className="text-[15px] text-white">{label}</span>
      </span>
      <span className="flex items-center gap-2">
        {value && <span className="text-[13px] text-[#5C5D7A]">{value}</span>}
        <IconChevronRight size={16} className="text-[#3D3E59]" />
      </span>
    </button>
  );
}

function Divider() { return <div className="ml-[52px] h-px bg-[#2C2C2E]" />; }

export default function SettingsPage({ onBack, onEditProfile }: { onBack: () => void; onEditProfile: () => void }) {
  const store = useWalletStore();
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState<null | 'notifications' | 'currency' | 'api' | 'simulator' | 'security'>(null);

  const displayName = store.profile.username || store.walletName || 'rpwallet';
  const settings = store.notificationSettings;

  const matches = (label: string) => label.toLowerCase().includes(search.trim().toLowerCase());

  return (
    <div className="relative flex min-h-full w-full flex-col bg-[#111111] text-[#eeeeee]">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#1c1c1e] bg-[#111111] px-3 pb-4 pt-3">
        <button onClick={onBack} className="p-2 active:opacity-60" aria-label="Zurueck"><IconChevronLeft size={26} /></button>
        <div className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold">Einstellungen</div>
        <div className="w-[44px]" />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-24">
        <div className="mb-4 mt-4 flex items-center gap-2 rounded-xl bg-[#1C1C1E] px-3 py-2.5">
          <IconSearch size={16} className="text-[#5C5D7A]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Suchen"
            className="flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-[#5C5D7A]" />
        </div>

        <div className="mb-3 overflow-hidden rounded-[14px] bg-[#1C1C1E]">
          <button onClick={onEditProfile} className="action-btn flex w-full items-center px-4 py-3.5">
            <span className="mr-3 flex size-9 items-center justify-center rounded-full bg-[#2C2C2E]">
              <Avatar iconIndex={store.profile.iconIndex} avatarType={store.profile.avatarType} size={32} />
            </span>
            <span className="flex-1 text-left text-base font-medium text-white">@{displayName}</span>
            <IconChevronRight size={16} className="text-[#3D3E59]" />
          </button>
        </div>

        <div className="mb-3 overflow-hidden rounded-[14px] bg-[#1C1C1E]">
          {matches('Konten') && <Row icon={<IconLayers size={20} />} label="Konten verwalten" value={String(store.accounts.length)} onClick={() => setPanel('security')} />}
          <Divider />
          {matches('Benachrichtigungen') && (
            <Row icon={<IconBell size={20} />} label="Benachrichtigungen"
              value={settings.isActive ? `aktiv (${settings.remainingTimes})` : settings.pushEnabled ? 'an' : 'aus'}
              onClick={() => setPanel('notifications')} />
          )}
          <Divider />
          {matches('Waehrung') && <Row icon={<IconSliders size={20} />} label="Anzeigewaehrung" value={store.baseCurrency} onClick={() => setPanel('currency')} />}
          <Divider />
          {matches('Sicherheit') && <Row icon={<IconShield size={20} />} label="Sicherheit & Datenschutz" onClick={() => setPanel('security')} />}
          <Divider />
          {matches('Seed') && <Row icon={<IconLock size={20} />} label="Recovery Phrase" onClick={() => toast.info('Recovery Phrase', { description: 'Für dieses Konto ist noch keine Phrase hinterlegt.' })} />}
          <Divider />
          {matches('Netzwerke') && <Row icon={<IconGlobe size={20} />} label="Aktive Netzwerke" value="Alle" onClick={() => toast.info('Aktive Netzwerke', { description: 'Alle verfügbaren Chains sind aktiviert.' })} />}
          <Divider />
          {matches('Freunde') && <Row icon={<IconUsers size={20} />} label="Kontakte" value={String(store.addressBook.length)} onClick={() => setPanel('security')} />}
        </div>

        <div className="mb-3 overflow-hidden rounded-[14px] bg-[#1C1C1E]">
          {matches('Erweitert') && <Row icon={<IconRefresh size={20} />} label="Erweitert" value={settings.isActive ? 'laeuft' : 'bereit'} onClick={() => setPanel('simulator')} />}
          <Divider />
          {matches('API') && <Row icon={<IconTerminal size={20} />} label="Preis-API" value={store.coingeckoApiKey ? 'gesetzt' : 'optional'} onClick={() => setPanel('api')} />}
          <Divider />
          {matches('Hilfe') && <Row icon={<IconHelp size={20} />} label="Hilfe & Support" onClick={() => toast.info('Hilfe & Support', { description: 'Antworten zu Konten, Token und Einstellungen findest du in dieser App.' })} />}
        </div>

        <div className="mb-6 rounded-[16px] bg-[#1C1C1E] p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#4FE862]/10 text-[#4FE862]"><IconShield size={18} /></span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Wallet</div>
              <div className="text-[14px] font-bold text-white">Lokal auf diesem Gerät</div>
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-[#7c7c7c]">
            Alle Konten, Guthaben und Einstellungen liegen lokal im Browser. Ein Abgleich mit einem Server findet nicht statt.
          </p>
          <button
            onClick={() => { store.resetSimulator(); toast.success('Zurueckgesetzt', { description: 'Alle Konten, Guthaben und Einstellungen wurden auf den Ausgangszustand gebracht.' }); }}
            className="mt-3 h-[42px] w-full rounded-xl border border-[#F80633]/40 text-[14px] font-semibold text-[#ff6b83] active:scale-[0.98]">
            Alle Daten zuruecksetzen
          </button>
        </div>

        <p className="pb-6 text-center text-[11px] text-[#4a4a4a]">Phantom Wallet · Version 1.0.0</p>
      </div>

      {panel && (
        <div className="absolute inset-0 z-40 flex flex-col bg-[#111111]">
          <div className="flex items-center justify-between border-b border-[#1c1c1e] px-3 pb-4 pt-3">
            <button onClick={() => setPanel(null)} className="p-2 active:opacity-60" aria-label="Zurueck"><IconChevronLeft size={26} /></button>
            <div className="absolute left-1/2 -translate-x-1/2 text-[16px] font-bold">
              {panel === 'notifications' ? 'Benachrichtigungen'
                : panel === 'currency' ? 'Anzeigewaehrung'
                : panel === 'api' ? 'Preis-API'
                : panel === 'simulator' ? 'Erweitert'
                : 'Konten & Sicherheit'}
            </div>
            <div className="w-[44px]" />
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4">
            {panel === 'notifications' && (
              <div className="flex flex-col gap-4">
                <label className="flex items-center justify-between rounded-[14px] bg-[#1C1C1E] px-4 py-4">
                  <span>
                    <span className="block text-[14px] font-semibold text-white">Push-Benachrichtigungen</span>
                    <span className="block text-[12px] text-[#7c7c7c]">Systemhinweis bei jedem eingehenden Betrag</span>
                  </span>
                  <input type="checkbox" checked={settings.pushEnabled}
                    onChange={async (e) => {
                      const on = e.target.checked;
                      if (on && 'Notification' in window && window.Notification.permission === 'default') {
                        try { await window.Notification.requestPermission(); } catch { /* ignoriert */ }
                      }
                      store.updateNotificationSettings({ pushEnabled: on });
                    }}
                    className="size-5 accent-[#ab9ff2]" />
                </label>

                <div className="rounded-[14px] bg-[#1C1C1E] p-4">
                  <div className="text-[12px] font-bold uppercase tracking-widest text-[#5C5D7A]">Modus</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(['Manual', 'Auto', 'Random', 'Fixed'] as const).map((mode) => (
                      <button key={mode} onClick={() => store.updateNotificationSettings({ mode })}
                        className={`h-[34px] rounded-full px-3.5 text-[13px] font-semibold ${settings.mode === mode ? 'bg-[#B4A6F9] text-black' : 'bg-[#232323] text-[#9a9a9a]'}`}>
                        {mode === 'Manual' ? 'Manuell' : mode === 'Auto' ? 'Automatisch' : mode === 'Random' ? 'Zufall' : 'Fest'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-[14px] bg-[#1C1C1E] p-4">
                  <div className="text-[12px] font-bold uppercase tracking-widest text-[#5C5D7A]">Intervall</div>
                  <div className="mt-2 flex items-center gap-2">
                    <input type="number" min={1} value={settings.frequency}
                      onChange={(e) => store.updateNotificationSettings({ frequency: Math.max(1, Number(e.target.value) || 1) })}
                      className="w-[80px] rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[14px] text-white outline-none" />
                    <select value={settings.unit}
                      onChange={(e) => store.updateNotificationSettings({ unit: e.target.value as any })}
                      className="flex-1 rounded-xl border border-white/10 bg-[#232323] px-3 py-2.5 text-[14px] text-white outline-none">
                      <option value="ms">Millisekunden</option>
                      <option value="sec">Sekunden</option>
                      <option value="min">Minuten</option>
                      <option value="hr">Stunden</option>
                    </select>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[13px] text-[#8a8a8a]">Anzahl</span>
                    <input type="number" min={1} value={settings.totalTimes}
                      onChange={(e) => store.updateNotificationSettings({ totalTimes: Math.max(1, Number(e.target.value) || 1) })}
                      className="w-[80px] rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[14px] text-white outline-none" />
                    <span className="text-[13px] text-[#8a8a8a]">Startverzoegerung (ms)</span>
                    <input type="number" min={0} value={settings.initialDelay}
                      onChange={(e) => store.updateNotificationSettings({ initialDelay: Math.max(0, Number(e.target.value) || 0) })}
                      className="w-[80px] rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[14px] text-white outline-none" />
                  </div>
                </div>

                <div className="rounded-[14px] bg-[#1C1C1E] p-4">
                  <div className="text-[12px] font-bold uppercase tracking-widest text-[#5C5D7A]">Coins</div>
                  <div className="mt-2 flex flex-col gap-2">
                    {settings.coins.map((coin, index) => (
                      <div key={coin.symbol} className="flex items-center justify-between rounded-xl bg-white/[0.02] px-3 py-2.5">
                        <label className="flex items-center gap-2.5">
                          <input type="checkbox" checked={coin.enabled} className="size-4 accent-[#ab9ff2]"
                            onChange={(e) => {
                              const coins = settings.coins.map((c, i) => i === index ? { ...c, enabled: e.target.checked } : c);
                              store.updateNotificationSettings({ coins });
                            }} />
                          <span className="text-[14px] font-semibold text-white">{coin.symbol}</span>
                        </label>
                        <span className="flex items-center gap-1.5">
                          <input type="number" value={coin.min}
                            onChange={(e) => {
                              const coins = settings.coins.map((c, i) => i === index ? { ...c, min: Number(e.target.value) || 0 } : c);
                              store.updateNotificationSettings({ coins });
                            }}
                            className="w-[64px] rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-[12px] text-white outline-none" />
                          <span className="text-[12px] text-[#7c7c7c]">–</span>
                          <input type="number" value={coin.max}
                            onChange={(e) => {
                              const coins = settings.coins.map((c, i) => i === index ? { ...c, max: Number(e.target.value) || 0 } : c);
                              store.updateNotificationSettings({ coins });
                            }}
                            className="w-[64px] rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 text-[12px] text-white outline-none" />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => store.updateNotificationSettings({ isActive: false, remainingTimes: 0 })}
                    className="h-[48px] flex-1 rounded-xl border border-white/10 text-[15px] font-semibold text-white active:scale-[0.98]">
                    Stoppen
                  </button>
                  <button onClick={() => store.updateNotificationSettings({ ...DEFAULT_NOTIFICATION_SETTINGS })}
                    className="h-[48px] flex-1 rounded-xl border border-white/10 text-[15px] font-semibold text-white active:scale-[0.98]">
                    Zuruecksetzen
                  </button>
                  <button onClick={() => store.updateNotificationSettings({ isActive: true })}
                    className="h-[48px] flex-[1.4] rounded-xl bg-[#ab9ff2] text-[15px] font-bold text-black active:scale-[0.98]">
                    Starten
                  </button>
                </div>

                <button
                  onClick={() => {
                    const result = store.triggerSimulatedTransaction();
                    if (result) toast.success(`Empfang gebucht`, { description: `${result.amount} ${result.symbol} wurden gutgeschrieben.` });
                    else toast.error('Kein Coin aktiviert');
                  }}
                  className="h-[44px] w-full rounded-xl bg-[#232323] text-[14px] font-semibold text-white active:scale-[0.98]">
                  Sofort einen Empfang buchen
                </button>
              </div>
            )}

            {panel === 'currency' && (
              <div className="flex flex-col gap-2">
                {Object.keys(CURRENCY_SYMBOLS).map((code) => (
                  <button key={code} onClick={() => store.updateBaseCurrency(code)}
                    className={`flex items-center justify-between rounded-[14px] px-4 py-3.5 text-left ${store.baseCurrency === code ? 'bg-[#ab9ff2]/15 ring-1 ring-[#ab9ff2]' : 'bg-[#1C1C1E]'}`}>
                    <span className="text-[15px] font-semibold text-white">{code}</span>
                    <span className="text-[14px] text-[#8a8a8a]">{CURRENCY_SYMBOLS[code]}</span>
                  </button>
                ))}
              </div>
            )}

            {panel === 'api' && (
              <div className="flex flex-col gap-4">
                <div className="rounded-[14px] bg-[#1C1C1E] p-4">
                  <div className="text-[14px] font-bold text-white">CoinGecko API Key (optional)</div>
                  <p className="mt-1 text-[12px] text-[#7c7c7c]">
                    Ohne Key nutzt die App die kostenlose API. Mit Key werden hoehere Limits unterstuetzt.
                    Der Key bleibt lokal im Browser.
                  </p>
                  <input type="password" value={store.coingeckoApiKey} placeholder="CG-xxxxxxxxxxxx"
                    onChange={(e) => store.updateCoingeckoApiKey(e.target.value)}
                    className="mt-3 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-[14px] text-white outline-none" />
                </div>
                <p className="text-[12px] text-[#7c7c7c]">
                  Faellt die API aus, werden automatisch die hinterlegten Standardkurse angezeigt.
                </p>
              </div>
            )}

            {panel === 'simulator' && (
              <div className="flex flex-col gap-4">
                <div className="rounded-[14px] bg-[#1C1C1E] p-4">
                  <div className="text-[14px] font-bold text-white">Guthaben-Boost</div>
                  <p className="mt-1 text-[12px] text-[#7c7c7c]">
                    Erhoeht ein Token automatisch nach einer zufaelligen Anzahl von Aktualisierungen.
                  </p>
                  <label className="mt-3 flex items-center justify-between">
                    <span className="text-[14px] text-white">Aktiv</span>
                    <input type="checkbox" checked={store.boostConfig.enabled} className="size-5 accent-[#ab9ff2]"
                      onChange={(e) => store.updateBoostConfig({ enabled: e.target.checked })} />
                  </label>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {([
                      ['minIncrease', 'Min. Zuwachs'],
                      ['maxIncrease', 'Max. Zuwachs'],
                      ['minRefreshes', 'Min. Aktualisierungen'],
                      ['maxRefreshes', 'Max. Aktualisierungen'],
                      ['totalTimes', 'Wiederholungen'],
                    ] as const).map(([key, label]) => (
                      <label key={key} className="flex flex-col gap-1">
                        <span className="text-[11px] text-[#7c7c7c]">{label}</span>
                        <input type="number" step="0.1" value={store.boostConfig[key]}
                          onChange={(e) => store.updateBoostConfig({ [key]: Number(e.target.value) || 0 } as any)}
                          className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] text-white outline-none" />
                      </label>
                    ))}
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] text-[#7c7c7c]">Token</span>
                      <select value={store.boostConfig.tokenSymbol}
                        onChange={(e) => store.updateBoostConfig({ tokenSymbol: e.target.value })}
                        className="rounded-lg border border-white/10 bg-[#232323] px-3 py-2 text-[13px] text-white outline-none">
                        {['SOL', 'ETH', 'BTC', 'USDT', 'USDC'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                  </div>
                </div>

                <div className="rounded-[14px] bg-[#1C1C1E] p-4">
                  <div className="text-[14px] font-bold text-white">Konten</div>
                  <div className="mt-2 flex flex-col gap-2">
                    {store.accounts.map((account, index) => (
                      <div key={account.id} className="flex items-center justify-between rounded-xl bg-white/[0.02] px-3 py-2.5">
                        <button onClick={() => store.switchAccount(index)} className="flex-1 text-left">
                          <div className="text-[14px] font-semibold text-white">{account.name}</div>
                          <div className="text-[11px] text-[#7c7c7c]">{account.profile.walletAddress.slice(0, 10)}…</div>
                        </button>
                        {store.accounts.length > 1 && (
                          <button onClick={() => store.removeAccount(account.id)} aria-label="Entfernen" className="text-[#5f5f5f]"><IconClose size={16} /></button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button onClick={() => store.addAccount()} className="mt-3 h-[42px] w-full rounded-xl bg-[#232323] text-[14px] font-semibold text-white">
                    Konto hinzufuegen
                  </button>
                </div>
              </div>
            )}

            {panel === 'security' && (
              <div className="flex flex-col gap-4">
                <div className="rounded-[14px] bg-[#1C1C1E] p-4">
                  <div className="text-[14px] font-bold text-white">Kontakte</div>
                  <div className="mt-2 flex flex-col gap-2">
                    {store.addressBook.map((entry) => (
                      <div key={entry.address} className="flex items-center justify-between rounded-xl bg-white/[0.02] px-3 py-2.5">
                        <div>
                          <div className="text-[14px] font-semibold text-white">{entry.name}</div>
                          <div className="text-[11px] text-[#7c7c7c]">{entry.address.slice(0, 12)}…</div>
                        </div>
                        {entry.isBookmarked && <span className="text-[11px] text-[#ab9ff2]">gespeichert</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <p className="text-[12px] leading-relaxed text-[#7c7c7c]">
                  Konten, Adressen und Kontakte werden lokal verwaltet und bleiben auf diesem Gerät.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
