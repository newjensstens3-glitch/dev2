import { useState } from 'react';
import ModalShell from '../modal-shell';
import { shortAddress } from '../../lib/wallet-data';
import { useWalletStore } from '../../lib/wallet-store';
import { formatTimeAgo } from '../../lib/format';

export default function ChatsModal({ onClose }: { onClose: () => void }) {
  const { addressBook } = useWalletStore();
  const [active, setActive] = useState<string | null>(null);

  if (active) {
    const entry = addressBook.find((a) => a.address === active);
    return (
      <ModalShell title={entry?.name ?? 'Chat'} onClose={onClose}>
        <div className="flex h-full flex-col justify-end gap-3 p-5">
          <div className="rounded-2xl bg-[#1c1c1e] px-4 py-3 text-[13px] text-[#8a8a8a]">
            Schreibe eine Nachricht. Der Verlauf bleibt auf diesem Geraet.
          </div>
          <div className="flex items-end gap-2 rounded-2xl bg-[#1c1c1e] px-3 py-2.5">
            <input placeholder="Nachricht schreiben" className="flex-1 bg-transparent text-[14px] text-white outline-none placeholder:text-[#6b6b6b]" />
            <button onClick={() => setActive(null)} className="rounded-full bg-[#ab9ff2] px-3 py-1.5 text-[13px] font-semibold text-black">Zurueck</button>
          </div>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell title="Chats" onClose={onClose}>
      <div className="flex flex-col gap-2 p-5">
        {addressBook.map((entry) => (
          <button key={entry.address} onClick={() => setActive(entry.address)}
            className="flex items-center gap-3 rounded-[16px] bg-[#1c1c1e] px-4 py-3 text-left active:opacity-80">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#232323] text-[13px]">💬</span>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold text-white">{entry.name}</div>
              <div className="truncate text-[11px] text-[#7c7c7c]">{shortAddress(entry.address)}</div>
            </div>
            <span className="text-[11px] text-[#5f5f5f]">{entry.timestamp ? formatTimeAgo(entry.timestamp) : ''}</span>
          </button>
        ))}
      </div>
    </ModalShell>
  );
}
