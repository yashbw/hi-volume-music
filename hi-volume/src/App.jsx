import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import MainView from './components/MainView';
import Player from './components/Player';

const backgroundImages = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop', // Liquid abstract
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2000&auto=format&fit=crop', // abstract glass
  'https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=2000&auto=format&fit=crop' // soft liquid
];

const detectUserLanguage = () => {
  let tzIndia = false;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && (tz.toLowerCase().includes('calcutta') || tz.toLowerCase().includes('kolkata'))) {
      tzIndia = true;
    }
  } catch (e) {}

  const langCode = navigator.language || navigator.userLanguage || 'en';
  const prefix = langCode.split('-')[0].toLowerCase();

  switch (prefix) {
    case 'hi': return 'Hindi';
    case 'bn': return 'Bengali';
    case 'te': return 'Telugu';
    case 'mr': return 'Marathi';
    case 'ta': return 'Tamil';
    case 'ur': return 'Urdu';
    case 'gu': return 'Gujarati';
    case 'kn': return 'Kannada';
    case 'or': return 'Odia';
    case 'ml': return 'Malayalam';
    case 'pa': return 'Punjabi';
    case 'as': return 'Assamese';
    case 'es': return 'Spanish';
    case 'fr': return 'French';
    case 'de': return 'German';
    case 'ja': return 'Japanese';
    case 'ko': return 'Korean';
    case 'ar': return 'Arabic';
    case 'en': 
      if (tzIndia || langCode.toLowerCase().includes('in')) return 'Hindi';
      return 'English';
  }

  if (tzIndia || langCode.toLowerCase().includes('in')) {
    return 'Hindi';
  }

  return 'All';
};

function App() {
  const [theme, setTheme] = useState('dark');
  const [uiLang, setUiLang] = useState('English');
  const [musicLang, setMusicLang] = useState(detectUserLanguage());
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState('home');
  const [bgImage, setBgImage] = useState('');

  useEffect(() => {
    // Pick random background image on load
    const randomImg = backgroundImages[Math.floor(Math.random() * backgroundImages.length)];
    setBgImage(randomImg);
  }, []);

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [theme]);

  return (
    <div className="app-container" style={{
      backgroundImage: `url(${bgImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      position: 'relative'
    }}>
      {/* Dynamic overlay to make UI readable over random wallpapers */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: theme === 'dark' ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.5)', zIndex: 0 }}></div>

      <div className="main-wrapper" style={{ zIndex: 1, position: 'relative' }}>
        <Sidebar
          uiLang={uiLang}
          currentView={currentView}
          setCurrentView={setCurrentView}
          musicLang={musicLang}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
        <MainView
          theme={theme}
          setTheme={setTheme}
          uiLang={uiLang}
          setUiLang={setUiLang}
          musicLang={musicLang}
          setMusicLang={setMusicLang}
          currentView={currentView}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
      </div>
      <div style={{ zIndex: 2, position: 'relative', padding: '0 20px', paddingBottom: '20px' }}>
        <Player />
      </div>
    </div>
  );
}

export default App;
