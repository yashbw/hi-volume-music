import React from 'react';
import { Home, Disc, ListMusic, TrendingUp, Sparkles, Flame, Headphones } from 'lucide-react';

const Sidebar = ({ currentView, setCurrentView, musicLang }) => {
  const langDisplay = musicLang === 'All' ? 'Global' : musicLang;

  const dynamicPlaylists = [
    { title: `Top 20 ${langDisplay}`, icon: <TrendingUp size={20} /> },
    { title: `Viral ${langDisplay} Hits`, icon: <Flame size={20} /> },
    { title: `Chill ${langDisplay} Mix`, icon: <Headphones size={20} /> },
    { title: `${langDisplay} Pop Essentials`, icon: <Sparkles size={20} /> },
    { title: `Best of ${langDisplay} 2024`, icon: <ListMusic size={20} /> },
  ];

  return (
    <div className="sidebar" style={{ background: 'var(--sidebar-bg)', backdropFilter: 'blur(20px)' }}>
      <div className="sidebar-logo" style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <img src="/logo.png" alt="hi-volume logo" style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'contain' }} />
        <span style={{ fontSize: '22px', fontWeight: '800', tracking: '-0.5px' }}>hi-volume</span>
      </div>

      <nav className="sidebar-nav">
        <a href="#" className={`nav-item ${currentView === 'home' ? 'active' : ''}`} onClick={() => setCurrentView('home')}>
          <Home />
          <span>Home</span>
        </a>
      </nav>

      <div className="library-section" style={{ marginTop: '24px' }}>
        <div className="library-header" style={{ marginBottom: '16px' }}>
          <div className="title" style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-subdued)' }}>
            <span>Recommended Playlists</span>
          </div>
        </div>
        
        <div className="library-content">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {dynamicPlaylists.map((playlist, idx) => (
              <div 
                key={idx}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s ease' }} 
                className="nav-item"
              >
                <div style={{ width: '40px', height: '40px', backgroundColor: 'var(--glass-border)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-highlight)' }}>
                  {playlist.icon}
                </div>
                <div>
                  <div style={{ color: 'var(--text-highlight)', fontSize: '14px', fontWeight: '500', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}>{playlist.title}</div>
                  <div style={{ color: 'var(--text-subdued)', fontSize: '11px' }}>Playlist • hi-volume</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
