import { useMemo, useState } from 'react';
import { useWalletStore } from '../../lib/wallet-store';
import { TOKENS, formatBalance } from '../../lib/wallet-data';
import { formatInCurrency } from '../../lib/format';
import { useLivePrices } from '../../lib/use-live-prices';
import ModalShell from '../modal-shell';
import TokenLogo from '../token-logo';
import { IconSend, IconReceive, IconSwap, IconEye, IconEyeOff } from '../ui/icons';

const RANGES = ['1T', '1W', '1M', '1J'] as const;

function buildSeries(seed: number, change: number, points: number) {
  const values: number[] = [];
  let value = 100 - change * 0.4;
  for (let i = 0; i < points; i += 1) {
    const wobble = Math.sin((i / points) * Math.PI * 3 + seed) * 1.4 + Math.cos(i * 0.7 + seed) * 0.8;
    value += wobble / 2 + change / points;
    values.push(value);
  }
  values[values.length - 1] = 100;
  return values;
}

export default function TokenDetailModal({ symbol, onClose }: { symbol: string; onClose: () => void }) {
  const { tokenBalances, customTokens, baseCurrency, showBalances, toggleShowBalances, transactions } = useWalletStore();
  const { prices } = useLivePrices();
  const [range, setRange] = useState<(typeof RANGES)[number]>('1W');

  const token = TOKENS.find((t) => t.symbol === symbol) ?? customTokens.find((t) => t.symbol === symbol) ?? TOKENS[0];
  const balance = tokenBalances.find((b) => b.symbol === token.symbol)?.balance ?? 0;
  const price = prices[token.symbol]?.usd ?? token.price;
  const change = prices[token.symbol]?.usd_24h_change ?? 0;
  const value = balance * price;

  const points = { '1T': 24, '1W': 28, '1M': 30, '1J': 36 }[range];
  const series = useMemo(() => buildSeries(token.symbol.length, change, points), [token.symbol, change, points]);
  const min = Math.min(...series);
  const max = Math.max(...series);
  const path = series.map((v, i) => {
    const x = (i / (series.length - 1)) * 100;
    const y = 100 - ((v - min) / Math.max(0.0001, max - min)) * 100;
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ');
  const rising = series[series.length - 1] >= series[0];

  const related = transactions.filter((t) => t.token === token.symbol || t.toToken === token.symbol).slice(0, 5);
  const mask = (node: React.ReactNode) => (showBalances ? node : '••••••');

  return (
    <ModalShell title={token.name} onClose={onClose} fullHeight>
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <TokenLogo token={token} size={48} liveImage={prices[token.symbol]?.image} />
          <div className="flex-1">
            <div className="text-[18px] font-bold text-white">{token.name}</div>
            <div className="text-[12px] text-[#7c7c7c]">{token.symbol}</div>
          </div>
          <button onClick={toggleShowBalances} className="text-[#7a7a7a]">
            {showBalances ? <IconEye size={19} /> : <IconEyeOff size={19} />}
          </button>
        </div>

        <div>
          <div className="text-[32px] font-medium text-white">{mask(formatInCurrency(price, baseCurrency))}</div>
          <div className={`text-[14px] font-semibold ${change >= 0 ? 'text-[#4FE862]' : 'text-[#ff3b30]'}`}>
            {change >= 0 ? '+' : ''}{change.toFixed(2)}% · 24 Std.
          </div>
        </div>

        <div className="rounded-[18px] bg-[#1c1c1e] p-3">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-[130px] w-full">
            <defs>
              <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={rising ? '#4FE862' : '#F80633'} stopOpacity="0.35" />
                <stop offset="100%" stopColor={rising ? '#4FE862' : '#F80633'} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${path} L100,100 L0,100 Z`} fill="url(#tokenGradient)" stroke="none" />
            <path d={path} fill="none" stroke={rising ? '#4FE862' : '#F80633'} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="mt-2 flex gap-1.5">
            {RANGES.map((entry) => (
              <button key={entry} onClick={() => setRange(entry)}
                className={`h-[30px] flex-1 rounded-full text-[12px] font-semibold ${range === entry ? 'bg-[#B4A6F9] text-black' : 'bg-[#232323] text-[#9a9a9a]'}`}>
                {entry}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[18px] bg-[#1c1c1e] px-4 py-4">
          <div className="text-[11px] uppercase tracking-widest text-[#5C5D7A]">Dein Guthaben</div>
          <div className="mt-1 text-[22px] font-semibold text-white">{mask(formatInCurrency(value, baseCurrency))}</div>
          <div className="text-[13px] text-[#8a8a8a]">{formatBalance(balance)} {token.symbol}</div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Senden', icon: <IconSend size={20} /> },
            { label: 'Empfangen', icon: <IconReceive size={20} /> },
            { label: 'Tauschen', icon: <IconSwap size={20} /> },
            { label: 'Verlauf', icon: <IconEye size={20} /> },
          ].map((action) => (
            <button key={action.label} onClick={onClose}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-[#232323] py-3 text-[#ac9cf2] active:scale-[0.94]">
              {action.icon}
              <span className="text-[11px] font-bold text-[#b4b4b4]">{action.label}</span>
            </button>
          ))}
        </div>

        {related.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Verlauf {token.symbol}</div>
            {related.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-[14px] bg-[#1c1c1e] px-4 py-3">
                <span className="text-[13px] text-white">
                  {tx.type === 'receive' ? 'Empfangen' : tx.type === 'send' ? 'Gesendet' : tx.type === 'swap' ? 'Getauscht' : 'Gekauft'}
                </span>
                <span className="text-[13px] font-semibold text-white">{tx.amount} {tx.token}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}
