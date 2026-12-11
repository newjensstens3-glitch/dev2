import { useState } from 'react';
import { toast } from 'sonner';
import { useWalletStore, type UserProfile } from '../lib/wallet-store';
import { AVATAR_ICONS, generateRandomAddress } from '../lib/wallet-data';
import Avatar from '../components/avatar';
import { IconChevronLeft, IconCopy, IconRefresh } from '../components/ui/icons';

export default function EditProfilePage({ onBack }: { onBack: () => void }) {
  const { profile, updateProfile } = useWalletStore();
  const [draft, setDraft] = useState<UserProfile>(profile);

  const set = (patch: Partial<UserProfile>) => setDraft((prev) => ({ ...prev, ...patch }));

  const save = () => {
    updateProfile({ ...draft, username: draft.username.trim() || 'RPWallet' });
    toast.success('Profil gespeichert');
    onBack();
  };

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(draft.walletAddress);
      toast.success('Adresse kopiert');
    } catch {
      toast.error('Kopieren nicht moeglich');
    }
  };

  return (
    <div className="flex min-h-full w-full flex-col bg-[#111111]">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#1c1c1e] bg-[#111111] px-3 pb-4 pt-3">
        <button onClick={onBack} className="p-2 active:opacity-60" aria-label="Zurueck"><IconChevronLeft size={26} /></button>
        <div className="absolute left-1/2 -translate-x-1/2 text-[16px] font-bold text-white">Profil bearbeiten</div>
        <button onClick={save} className="p-2 text-[14px] font-semibold text-[#ab9ff2]">Speichern</button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-24 pt-4">
        <div className="flex flex-col items-center">
          <Avatar iconIndex={draft.iconIndex} size={72} />
          <button onClick={() => set({ iconIndex: Math.floor(Math.random() * AVATAR_ICONS.length) })}
            className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold text-[#ab9ff2]">
            <IconRefresh size={15} /> Zufaelliges Icon
          </button>
        </div>

        <div className="mt-5 grid grid-cols-6 gap-2">
          {AVATAR_ICONS.map((icon, index) => (
            <button key={icon} onClick={() => set({ iconIndex: index })}
              className={`flex aspect-square items-center justify-center rounded-xl text-[20px] ${draft.iconIndex === index ? 'bg-[#ab9ff2]/20 ring-1 ring-[#ab9ff2]' : 'bg-[#1C1C1E]'}`}>
              {icon}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3">
          {([
            ['name', 'Anzeigename', 'text'],
            ['username', 'Benutzername', 'text'],
            ['bio', 'Bio', 'text'],
            ['email', 'E-Mail', 'email'],
            ['twitter', 'X / Twitter', 'text'],
            ['discord', 'Discord', 'text'],
          ] as const).map(([key, label, type]) => (
            <label key={key} className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">{label}</span>
              <input
                type={type}
                value={(draft[key] as string) ?? ''}
                onChange={(e) => set({ [key]: e.target.value } as any)}
                className="rounded-xl border border-white/10 bg-[#1C1C1E] px-4 py-3.5 text-[15px] text-white outline-none focus:border-[#ab9ff2]/50"
              />
            </label>
          ))}

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C5D7A]">Wallet-Adresse</span>
            <div className="flex items-center gap-2">
              <input value={draft.walletAddress}
                onChange={(e) => set({ walletAddress: e.target.value })}
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#1C1C1E] px-4 py-3.5 text-[13px] text-white outline-none" />
              <button onClick={copyAddress} aria-label="Kopieren" className="flex size-11 items-center justify-center rounded-xl bg-[#1C1C1E] text-[#ab9ff2]">
                <IconCopy size={18} />
              </button>
              <button onClick={() => set({ walletAddress: generateRandomAddress() })} aria-label="Neue Adresse"
                className="flex size-11 items-center justify-center rounded-xl bg-[#1C1C1E] text-[#ab9ff2]">
                <IconRefresh size={18} />
              </button>
            </div>
          </div>
        </div>

        <button onClick={save} className="mt-6 h-[52px] w-full rounded-2xl bg-[#ab9ff2] text-[16px] font-bold text-black active:scale-[0.98]">
          Speichern
        </button>
      </div>
    </div>
  );
}
