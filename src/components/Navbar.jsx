import React from 'react';
import { Play, Film, Folder, Bell, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'subtitler', label: 'Subtitler', Icon: Play },
  { id: 'player', label: 'Player', Icon: Film },
  { id: 'projects', label: 'Projects', Icon: Folder }
];

export default function Navbar({
  activeTab,
  onNavigate,
  onOpenNotifications,
  onOpenSettings,
  hasNotifications
}) {
  return (
    <header className="ns-navbar">
      <div className="ns-navbar-inner">
        <button
          type="button"
          className="ns-brand"
          onClick={() => onNavigate('subtitler')}
          aria-label="NihonSub — Japanese Video AI Subtitler"
        >
          <img
            src="/assets/nihonsub-logo.png"
            alt=""
            className="ns-brand-mark"
            width="44"
            height="44"
          />
          <span className="ns-brand-text">
            <span className="ns-brand-name">NihonSub</span>
            <span className="ns-brand-tagline">Japanese Video AI Subtitler</span>
          </span>
        </button>

        <nav className="ns-nav-links" aria-label="Primary">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                className={`ns-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => onNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="ns-nav-actions">
          <button
            type="button"
            className="ns-icon-btn"
            onClick={onOpenNotifications}
            aria-label="Activity notifications"
          >
            <Bell size={18} strokeWidth={1.9} aria-hidden="true" />
            {hasNotifications && <span className="ns-bell-dot" aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="ns-settings-btn"
            onClick={onOpenSettings}
          >
            <Settings size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
}
