import { useState } from 'react';
import { FALLBACK_TRENDING, fetchTrendingSolanaTokens, type TrendingToken } from '../lib/coingecko-service';
import { useWalletStore } from '../lib/wallet-store';
import { IconSearch } from '../components/ui/icons';

const SUGGESTED = [
  { label: 'Jupiter', url: 'https://jup.ag' },
  { label: 'Magic Eden', url: 'https://magiceden.io' },
  { label: 'Orca', url: 'https://orca.so' },
  { label: 'Raydium', url: 'https://raydium.io' },
];

export default function BrowserPage() {
  const [query, setQuery] = useState('');
  const [trending, setTrending] = useState<TrendingToken[]>(FALLBACK_TRENDING);
  const [loaded, setLoaded] = useState(false);
  const addCustomToken = useWalletStore((s) => s.addCustomToken);

  const load = async () => {
    if (loaded) return;
    setLoaded(true);
    try {
      const list = await fetchTrendingSolanaTokens();
      if (list.length > 0) setTrending(list);
    } catch {
      /* Fallback bleibt sichtbar */
    }
  };
  void load();

  const submit = () => {
    const value = query.trim();
    if (!value) return;
    const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex flex-col pb-28">
      <div className="px-4 pt-4">
        <h1 className="text-[26px] font-bold text-white">Entdecken</h1>

        <div className="mt-4 flex items-center gap-2 rounded-full border border-[#2b2b2b] bg-[#1c1c1e] px-4 py-2.5">
          <IconSearch size={18} className="text-[#8a8a8a]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="URL oder Suche eingeben"
            className="flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-[#7c7c7c]"
          />
          <button onClick={submit} className="text-[13px] font-semibold text-[#ab9ff2]">Los</button>
        </div>

        <h2 className="mt-6 text-[13px] font-bold uppercase tracking-widest text-[#5C5D7A]">Vorschlaege</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SUGGESTED.map((item) => (
            <button key={item.label}
              onClick={() => window.open(item.url, '_blank', 'noopener,noreferrer')}
              className="rounded-[18px] bg-[#191919] px-4 py-3.5 text-left active:scale-[0.97]">
              <div className="text-[14px] font-semibold text-white">{item.label}</div>
              <div className="text-[11px] text-[#7c7c7c]">{item.url.replace('https://', '')}</div>
            </button>
          ))}
        </div>

        <h2 className="mt-6 text-[13px] font-bold uppercase tracking-widest text-[#5C5D7A]">Trending</h2>
        <div className="mt-3 flex flex-col gap-2">
          {trending.map((token) => (
            <div key={token.symbol} className="flex items-center justify-between rounded-[18px] bg-[#191919] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-[#232323] text-[12px] font-bold text-white">
                  {token.symbol.slice(0, 3)}
                </span>
                <div>
                  <div className="text-[14px] font-semibold text-white">{token.name}</div>
                  <div className="text-[12px] text-[#7c7c7c]">{token.symbol}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[13px] font-semibold ${token.change >= 0 ? 'text-[#4FE862]' : 'text-[#ff3b30]'}`}>
                  {token.change >= 0 ? '+' : ''}{token.change.toFixed(2)}%
                </span>
                <button
                  onClick={() => addCustomToken({
                    symbol: token.symbol, name: token.name, price: 0, decimals: 6,
                    defaultBalance: 0, color: '#2A2A2B', icon: token.symbol.slice(0, 1),
                  })}
                  className="rounded-full border border-[#2b2b2b] bg-[#1c1c1e] px-3 py-1.5 text-[12px] font-semibold text-white active:opacity-70">
                  Watch
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
