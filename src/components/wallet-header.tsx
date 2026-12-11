import React from 'react';
import Avatar from './avatar';
import { useWalletStore } from '../lib/wallet-store';

interface WalletHeaderProps {
  scrolled?: boolean;
  isDrawerOpen?: boolean;
  onAvatarPress?: () => void;
  onActivityPress?: () => void;
  onNavigate?: (path: string) => void;
  activeRoute?: string;
}

const TABS = [
  { label: 'Home', path: 'home' },
  { label: 'Trade', path: 'swap' },
  { label: 'Aktivitaet', path: 'activity' },
  { label: 'Entdecken', path: 'browser' },
];

export default function WalletHeader({ onAvatarPress, onNavigate, activeRoute }: WalletHeaderProps) {
  const profile = useWalletStore((s) => s.profile);
  return (
    <header className="relative z-30 shrink-0 border-b border-white/5 bg-[#111111]/90 backdrop-blur-md">
      <div className="relative flex items-center px-4 pb-2.5 pt-3">
        <button onClick={onAvatarPress} className="relative z-20 flex items-center action-btn" aria-label="Profil">
          <Avatar iconIndex={profile.iconIndex} avatarType={profile.avatarType} size={38} />
        </button>

        <div className="flex w-full items-center gap-2 overflow-x-auto no-scrollbar pl-[48px]">
          {TABS.map((tab) => {
            const active = activeRoute === tab.path;
            return (
              <button
                key={tab.path}
                onClick={() => onNavigate?.(tab.path)}
                className={`flex h-[38px] shrink-0 items-center justify-center rounded-full px-4 tracking-tight transition-colors ${
                  active ? 'bg-[#B4A6F9] text-black' : 'bg-[#2A2A2B] text-[#A0A0A5]'
                }`}
              >
                <span className="text-[16px] font-normal">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
