import { useState } from 'react';
import { useWalletStore } from '../lib/wallet-store';
import { formatDateTime, shortAddr } from '../lib/format';
import { IconTrash } from '../components/ui/icons';

const FILTERS = ['Alle', 'Empfangen', 'Gesendet', 'Tausch', 'Kauf'] as const;

export default function ActivityPage() {
  const { transactions, deleteTransaction, clearTransactions } = useWalletStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Alle');

  const map: Record<string, string> = { Empfangen: 'receive', Gesendet: 'send', Tausch: 'swap', Kauf: 'buy' };
  const rows = filter === 'Alle' ? transactions : transactions.filter((t) => t.type === map[filter]);

  return (
    <div className="flex flex-col pb-28">
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between">
          <h1 className="text-[26px] font-bold text-white">Aktivitaet</h1>
          {transactions.length > 0 && (
            <button onClick={clearTransactions} className="text-[13px] font-semibold text-[#ab9ff2]">Alles loeschen</button>
          )}
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {FILTERS.map((entry) => (
            <button key={entry} onClick={() => setFilter(entry)}
              className={`h-[34px] shrink-0 rounded-full px-3.5 text-[13px] font-semibold ${
                filter === entry ? 'bg-[#B4A6F9] text-black' : 'bg-[#232323] text-[#9a9a9a]'
              }`}>
              {entry}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {rows.map((tx) => (
            <div key={tx.id} className="flex items-start gap-3 rounded-[18px] bg-[#191919] px-4 py-3.5">
              <span className="mt-0.5 flex size-9 items-center justify-center rounded-full bg-[#232323] text-[13px] font-bold text-[#ab9ff2]">
                {tx.type === 'receive' ? '↓' : tx.type === 'send' ? '↑' : tx.type === 'swap' ? '⇄' : '+'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-semibold text-white">
                  {tx.type === 'receive' ? 'Empfangen' : tx.type === 'send' ? 'Gesendet' : tx.type === 'swap' ? 'Getauscht' : 'Gekauft'}
                </div>
                <div className="text-[12px] text-[#7c7c7c]">
                  {tx.type === 'swap' && tx.toToken
                    ? `${tx.amount} ${tx.token} → ${tx.toAmount} ${tx.toToken}`
                    : `${tx.type === 'send' ? 'An' : 'Von'} ${shortAddr(tx.type === 'send' ? tx.to : tx.from)}`}
                </div>
                <div className="text-[11px] text-[#5f5f5f]">{formatDateTime(tx.timestamp)} · {tx.status}</div>
              </div>
              <button onClick={() => deleteTransaction(tx.id)} aria-label="Loeschen" className="text-[#5f5f5f] active:text-[#F80633]">
                <IconTrash size={17} />
              </button>
            </div>
          ))}
          {rows.length === 0 && (
            <p className="rounded-[18px] bg-[#191919] px-4 py-8 text-center text-[13px] text-[#7c7c7c]">Keine Eintraege in dieser Ansicht.</p>
          )}
        </div>
      </div>
    </div>
  );
}
