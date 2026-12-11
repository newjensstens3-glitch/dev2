import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useWalletStore } from '../lib/wallet-store';
import { TOKENS, type TokenInfo } from '../lib/wallet-data';
import { formatInCurrency } from '../lib/format';
import { useLivePrices } from '../lib/use-live-prices';
import TokenLogo from '../components/token-logo';
import ModalShell from '../components/modal-shell';
import { IconSwap, IconChevronDown } from '../components/ui/icons';

export default function SwapPage({ onOpenToken }: { onOpenToken: (symbol: string) => void }) {
  const { tokenBalances, customTokens, updateBalance, addTransaction, baseCurrency, profile } = useWalletStore();
  const { prices } = useLivePrices();
  const all = useMemo(() => [...TOKENS, ...customTokens], [customTokens]);

  const [fromSymbol, setFromSymbol] = useState('SOL');
  const [toSymbol, setToSymbol] = useState('USDC');
  const [amount, setAmount] = useState('1');
  const [picker, setPicker] = useState<'from' | 'to' | null>(null);

  const price = (symbol: string) => prices[symbol]?.usd ?? all.find((t) => t.symbol === symbol)?.price ?? 0;
  const balance = (symbol: string) => tokenBalances.find((b) => b.symbol === symbol)?.balance ?? 0;

  const numeric = Number(amount.replace(',', '.')) || 0;
  const output = price(toSymbol) > 0 ? (numeric * price(fromSymbol)) / price(toSymbol) : 0;
  const insufficient = numeric > balance(fromSymbol);

  const flip = () => { setFromSymbol(toSymbol); setToSymbol(fromSymbol); };

  const execute = () => {
    if (!numeric || numeric <= 0) { toast.error('Betrag eingeben'); return; }
    if (insufficient) { toast.error('Nicht genug Guthaben'); return; }
    updateBalance(fromSymbol, balance(fromSymbol) - numeric);
    updateBalance(toSymbol, balance(toSymbol) + output);
    addTransaction({
      type: 'swap', token: fromSymbol, amount: numeric, toToken: toSymbol, toAmount: Number(output.toFixed(6)),
      status: 'confirmed', from: profile.walletAddress, to: profile.walletAddress,
    });
    toast.success('Tausch ausgefuehrt', { description: `${numeric} ${fromSymbol} → ${output.toFixed(4)} ${toSymbol}` });
  };

  const pick = (token: TokenInfo) => {
    if (picker === 'from') setFromSymbol(token.symbol);
    if (picker === 'to') setToSymbol(token.symbol);
    setPicker(null);
  };

  return (
    <div className="flex flex-col pb-28">
      <div className="px-4 pt-4">
        <h1 className="text-[26px] font-bold text-white">Tauschen</h1>
        <p className="mt-1 text-[13px] text-[#8a8a8a]">Waehle zwei Token und den Betrag, den du tauschen moechtest.</p>

        <div className="relative mt-5 flex flex-col gap-2">
          <div className="rounded-[22px] bg-[#191919] p-4">
            <div className="flex items-center justify-between text-[12px] text-[#8a8a8a]">
              <span>Du zahlst</span>
              <span>Guthaben: {balance(fromSymbol).toFixed(4)} {fromSymbol}</span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="decimal"
                className="min-w-0 flex-1 bg-transparent text-[30px] font-medium text-white outline-none"
                placeholder="0"
              />
              <button onClick={() => setPicker('from')} className="flex items-center gap-2 rounded-full bg-[#232323] px-3 py-2">
                <TokenLogo token={all.find((t) => t.symbol === fromSymbol) ?? TOKENS[0]} size={22} />
                <span className="text-[14px] font-semibold text-white">{fromSymbol}</span>
                <IconChevronDown size={14} className="text-[#8a8a8a]" />
              </button>
            </div>
            <div className="mt-1 text-[12px] text-[#7c7c7c]">{formatInCurrency(numeric * price(fromSymbol), baseCurrency)}</div>
          </div>

          <button onClick={flip} aria-label="Richtung tauschen"
            className="absolute left-1/2 top-1/2 z-10 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-[#111111] bg-[#ab9ff2] text-black active:scale-95">
            <IconSwap size={18} strokeWidth={2.4} />
          </button>

          <div className="rounded-[22px] bg-[#191919] p-4">
            <div className="flex items-center justify-between text-[12px] text-[#8a8a8a]">
              <span>Du erhaeltst</span>
              <span>Guthaben: {balance(toSymbol).toFixed(4)} {toSymbol}</span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <div className="min-w-0 flex-1 truncate text-[30px] font-medium text-white">{output ? output.toFixed(6) : '0'}</div>
              <button onClick={() => setPicker('to')} className="flex items-center gap-2 rounded-full bg-[#232323] px-3 py-2">
                <TokenLogo token={all.find((t) => t.symbol === toSymbol) ?? TOKENS[1]} size={22} />
                <span className="text-[14px] font-semibold text-white">{toSymbol}</span>
                <IconChevronDown size={14} className="text-[#8a8a8a]" />
              </button>
            </div>
            <div className="mt-1 text-[12px] text-[#7c7c7c]">{formatInCurrency(output * price(toSymbol), baseCurrency)}</div>
          </div>
        </div>

        <div className="mt-4 rounded-[18px] bg-[#191919] px-4 py-3 text-[12px] text-[#8a8a8a]">
          <div className="flex justify-between"><span>Kurs</span><span>1 {fromSymbol} = {price(toSymbol) > 0 ? (price(fromSymbol) / price(toSymbol)).toFixed(6) : '–'} {toSymbol}</span></div>
          <div className="mt-1.5 flex justify-between"><span>Gebuehr</span><span>0,00 {baseCurrency}</span></div>
        </div>

        <button onClick={execute}
          className="mt-5 h-[54px] w-full rounded-2xl bg-[#ab9ff2] text-[16px] font-bold text-black active:scale-[0.98]">
          Tauschen
        </button>

        <button onClick={() => onOpenToken(fromSymbol)} className="mt-3 w-full text-center text-[13px] font-semibold text-[#ab9ff2]">
          Details zu {fromSymbol}
        </button>
      </div>

      {picker && (
        <ModalShell title="Token waehlen" onClose={() => setPicker(null)}>
          <div className="flex flex-col p-3">
            {all.map((token) => (
              <button key={token.symbol} onClick={() => pick(token)}
                className="flex items-center gap-3 rounded-2xl px-3 py-3 text-left active:bg-white/5">
                <TokenLogo token={token} size={34} />
                <div className="flex-1">
                  <div className="text-[14px] font-semibold text-white">{token.name}</div>
                  <div className="text-[12px] text-[#7c7c7c]">{token.symbol}</div>
                </div>
                <span className="text-[13px] text-[#8a8a8a]">{formatInCurrency(price(token.symbol), baseCurrency)}</span>
              </button>
            ))}
          </div>
        </ModalShell>
      )}
    </div>
  );
}
