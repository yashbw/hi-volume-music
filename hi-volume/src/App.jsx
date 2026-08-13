import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import MainView from './components/MainView';
import Player from './components/Player';

const backgroundImages = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop', // Liquid abstract
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2000&auto=format&fit=crop', // abstract glass
  'https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=2000&auto=format&fit=crop' // soft liquid
];

function App() {
  const [theme, setTheme] = useState('dark');
  const [uiLang, setUiLang] = useState('English');
  const [musicLang, setMusicLang] = useState('All');
  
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
      {/* Dark overlay to make UI readable over random wallpapers */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 0 }}></div>
      
      <div className="main-wrapper" style={{ zIndex: 1, position: 'relative' }}>
        <Sidebar 
          uiLang={uiLang} 
          currentView={currentView}
          setCurrentView={setCurrentView}
          musicLang={musicLang}
        />
        <MainView 
          theme={theme}
          setTheme={setTheme}
          uiLang={uiLang}
          setUiLang={setUiLang}
          musicLang={musicLang}
          setMusicLang={setMusicLang}
          currentView={currentView}
        />
      </div>
      <div style={{ zIndex: 2, position: 'relative', padding: '0 20px', paddingBottom: '20px' }}>
        <Player />
      </div>
    </div>
  );
}

export default App;
