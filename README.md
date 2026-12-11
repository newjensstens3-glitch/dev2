# Phantom (Standalone)

Eigenstaendige Wallet-App, herausgeloest aus `rp-wallet-hub/apps/phantom`.
Es gibt **keine Zahlungslogik, keine Lizenzpruefung und keine Key-Aktivierung**:
kein API-Server, kein Login, kein Paywall, kein Demo-Timer, kein `/api/auth/verify-key`.

## Starten

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # Production-Build nach dist/
```

## Was drin ist

- Home: Gesamtwert, 24h-PnL, Cash-Karte, sortierte Token-Liste, Support-Bereich
- Token-Detail, Senden, Empfangen (QR), Kaufen, Tauschen, Cash, Aktivitaet, Chats
- Konten (mehrere anlegbar), Profil bearbeiten, Einstellungen
- Erweitert: Empfaenge nach Zeitplan, Push-Benachrichtigungen, Guthaben-Boost, Pull-to-Refresh
- Live-Preise optional ueber CoinGecko, sonst statische Kurse

## Was bewusst fehlt

- Alle Netzwerkaufrufe an eine eigene API (Wallet-Bootstrap, Transaktionen, Events)
- Lizenz-/Key-Aktivierung, Geraetelimits, Paywall, Kaufabwicklung
- Standalone-PWA-Zwang und Service-Worker-Registrierung

Alles laeuft rein lokal gegen `localStorage` als Datenhaltung.
