import { useMemo } from 'react';
import { useWalletStore } from '../lib/wallet-store';
import { TOKENS, formatBalance } from '../lib/wallet-data';
import { formatInCurrency } from '../lib/format';
import { useLivePrices } from '../lib/use-live-prices';
import TokenLogo from '../components/token-logo';

export default function TokensPage({ onOpenToken }: { onOpenToken: (symbol: string) => void }) {
  const { tokenBalances, customTokens, baseCurrency } = useWalletStore();
  const { prices } = useLivePrices();

  const rows = useMemo(() => {
    const all = [...TOKENS, ...customTokens];
    return all
      .map((token) => ({ token, balance: tokenBalances.find((b) => b.symbol === token.symbol)?.balance ?? 0 }))
      .filter((row) => row.balance > 0)
      .sort((a, b) => b.balance * (prices[b.token.symbol]?.usd ?? b.token.price) - a.balance * (prices[a.token.symbol]?.usd ?? a.token.price));
  }, [tokenBalances, customTokens, prices]);

  const total = rows.reduce((sum, row) => sum + row.balance * (prices[row.token.symbol]?.usd ?? row.token.price), 0);

  return (
    <div className="flex flex-col pb-28">
      <div className="px-4 pt-4">
        <h1 className="text-[26px] font-bold text-white">Token</h1>
        <p className="mt-1 text-[13px] text-[#8a8a8a]">
          {rows.length} Position{rows.length === 1 ? '' : 'en'} · {formatInCurrency(total, baseCurrency)}
        </p>
        <div className="mt-4 flex flex-col gap-2">
          {rows.map(({ token, balance }) => {
            const price = prices[token.symbol]?.usd ?? token.price;
            return (
              <button key={token.symbol} onClick={() => onOpenToken(token.symbol)}
                className="flex w-full items-center gap-3 rounded-[20px] bg-[#191919] px-5 py-3 text-left active:scale-[0.97]">
                <TokenLogo token={token} size={40} liveImage={prices[token.symbol]?.image} />
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-semibold text-white">{token.name}</div>
                  <div className="text-[13px] text-[#8a8a8a]">{formatBalance(balance)} {token.symbol.split('_')[0]}</div>
                </div>
                <div className="text-right">
                  <div className="text-[15px] text-white">{formatInCurrency(balance * price, baseCurrency)}</div>
                  <div className="text-[13px] text-[#8a8a8a]">{formatInCurrency(price, baseCurrency)}</div>
                </div>
              </button>
            );
          })}
          {rows.length === 0 && (
            <p className="rounded-[18px] bg-[#191919] px-4 py-8 text-center text-[13px] text-[#7c7c7c]">
              Keine Token mit Guthaben. Fuege ueber den Plus-Button neue Token hinzu.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
