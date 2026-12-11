import { useState } from 'react';
import { toast } from 'sonner';
import ModalShell from '../modal-shell';
import { useWalletStore } from '../../lib/wallet-store';
import { TOKENS, formatBalance } from '../../lib/wallet-data';
import { formatInCurrency } from '../../lib/format';
import { useLivePrices } from '../../lib/use-live-prices';
import TokenLogo from '../token-logo';
import { IconPlus, IconCheck } from '../ui/icons';

/** Bekannte Token aus der Auswahl entfernen/herausholen (Guthaben bleibt erhalten). */
export default function ManageTokensModal({ onClose }: { onClose: () => void }) {
  const { tokenBalances, updateAllBalances, customTokens, removeCustomToken, addCustomToken, baseCurrency } = useWalletStore();
  const { prices } = useLivePrices();
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [coingeckoId, setCoingeckoId] = useState('');
  const [query, setQuery] = useState('');

  const hidden = TOKENS.filter((t) => !tokenBalances.some((b) => b.symbol === t.symbol));
  const active = tokenBalances.map((b) => ({
    balance: b,
    token: TOKENS.find((t) => t.symbol === b.symbol) ?? customTokens.find((t) => t.symbol === b.symbol),
  })).filter((row) => row.token);

  const search = query.trim().toLowerCase();
  const filtered = active.filter((row) => !search || row.token!.name.toLowerCase().includes(search) || row.balance.symbol.toLowerCase().includes(search));

  const addKnown = (symbolToAdd: string) => {
    const token = TOKENS.find((t) => t.symbol === symbolToAdd);
    if (!token) return;
    updateAllBalances([...tokenBalances, { symbol: token.symbol, balance: 0 }]);
    toast.success(`${token.symbol} hinzugefuegt`);
  };

  const hide = (symbolToHide: string) => {
    updateAllBalances(tokenBalances.filter((b) => b.symbol !== symbolToHide));
  };

  const addCustom = () => {
    if (!symbol.trim()) { toast.error('Symbol erforderlich'); return; }
    addCustomToken({
      symbol: symbol.trim().toUpperCase(),
      name: name.trim() || symbol.trim().toUpperCase(),
      price: Number(price.replace(',', '.')) || 0,
      decimals: 6,
      defaultBalance: 0,
      color: '#2A2A2B',
      icon: symbol.trim().slice(0, 1).toUpperCase(),
      coingeckoId: coingeckoId.trim() || undefined,
    });
    setSymbol(''); setName(''); setPrice(''); setCoingeckoId('');
    toast.success('Token hinzugefuegt');
  };

  return (
    <ModalShell title="Token verwalten" onClose={onClose}>
      <div className="flex flex-col gap-4 p-5">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Token suchen"
          className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[14px] text-white outline-none" />

        <div className="flex flex-col gap-2">
          {filtered.map(({ token, balance }) => (
            <div key={balance.symbol} className="flex items-center gap-3 rounded-[16px] bg-[#1c1c1e] px-4 py-3">
              <TokenLogo token={token!} size={34} liveImage={prices[balance.symbol]?.image} />
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-semibold text-white">{token!.name}</div>
                <div className="text-[12px] text-[#7c7c7c]">{formatBalance(balance.balance)} {balance.symbol}</div>
              </div>
              <span className="text-[12px] text-[#8a8a8a]">{formatInCurrency(prices[balance.symbol]?.usd ?? token!.price, baseCurrency)}</span>
              <button onClick={() => hide(balance.symbol)} aria-label="Ausblenden" className="ml-1 text-[#5f5f5f]"><IconCheck size={16} /></button>
            </div>
          ))}
          {filtered.length === 0 && <p className="py-6 text-center text-[13px] text-[#7c7c7c]">Keine Token gefunden.</p>}
        </div>

        {hidden.length > 0 && (
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Weitere Token</div>
            <div className="flex flex-wrap gap-2">
              {hidden.map((token) => (
                <button key={token.symbol} onClick={() => addKnown(token.symbol)}
                  className="flex items-center gap-1.5 rounded-full bg-[#232323] px-3 py-2 text-[13px] font-semibold text-white">
                  <IconPlus size={14} /> {token.symbol}
                </button>
              ))}
            </div>
          </div>
        )}

        {customTokens.length > 0 && (
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Eigene Token</div>
            <div className="flex flex-col gap-2">
              {customTokens.map((token) => (
                <div key={token.symbol} className="flex items-center justify-between rounded-[14px] bg-[#1c1c1e] px-4 py-3">
                  <span className="text-[13px] font-semibold text-white">{token.name} <span className="text-[#7c7c7c]">({token.symbol})</span></span>
                  <button onClick={() => removeCustomToken(token.symbol)} className="text-[12px] font-semibold text-[#ff6b83]">Entfernen</button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-[18px] bg-[#1c1c1e] p-4">
          <div className="text-[13px] font-bold text-white">Eigenen Token hinzufuegen</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <input value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="Symbol"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-[13px] text-white outline-none" />
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-[13px] text-white outline-none" />
            <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Preis (USD)"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-[13px] text-white outline-none" />
            <input value={coingeckoId} onChange={(e) => setCoingeckoId(e.target.value)} placeholder="CoinGecko-ID (optional)"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-[13px] text-white outline-none" />
          </div>
          <button onClick={addCustom} className="mt-3 h-[44px] w-full rounded-xl bg-[#ab9ff2] text-[14px] font-bold text-black">
            Hinzufuegen
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
