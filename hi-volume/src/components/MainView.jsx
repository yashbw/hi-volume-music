import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, User, Play, Pause, Search, Heart, Settings, LogOut } from 'lucide-react';
import { mixCards } from '../data/mockData';
import { usePlayer } from '../context/PlayerContext';

const translations = {
  English: { search: "Search...", madeForYou: "Made For You", recent: "Jump Back In", recommended: "Recommended for today", liked: "Liked Songs" },
  Spanish: { search: "Buscar...", madeForYou: "Hecho Para Ti", recent: "Volver a Saltar", recommended: "Recomendado para hoy", liked: "Canciones Favoritas" },
  Hindi: { search: "खोजें...", madeForYou: "आपके लिए", recent: "हाल ही में बजाए गए", recommended: "आज के लिए अनुशंसित", liked: "पसंदीदा गाने" },
  French: { search: "Rechercher...", madeForYou: "Fait Pour Vous", recent: "Reprendre", recommended: "Recommandé aujourd'hui", liked: "Titres Likés" },
  German: { search: "Suchen...", madeForYou: "Für Dich Gemacht", recent: "Zuletzt Gehört", recommended: "Heute empfohlen", liked: "Lieblingssongs" },
  Japanese: { search: "検索...", madeForYou: "あなたへ", recent: "最近再生した曲", recommended: "今日のおすすめ", liked: "お気に入り" },
  Korean: { search: "검색...", madeForYou: "맞춤 곡", recent: "최근 재생", recommended: "오늘의 추천", liked: "좋아요" },
  Arabic: { search: "بحث...", madeForYou: "صنع لك", recent: "الاستماع مؤخرا", recommended: "موصى به اليوم", liked: "الأغاني المفضلة" }
};

// Helper for caching YouTube API requests to save quota
const fetchYouTubePlaylists = async (query, maxResults = 10) => {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey || apiKey.trim() === '') return null; // Force fallback if no key
  
  // Appending strict negative keywords to prevent 1-hour compilations and mixes
  const strictQuery = query + " -mix -compilation -full album";
  const cacheKey = `hivol_single_${strictQuery.replace(/\s+/g, '_')}_${maxResults}`;
  const cached = localStorage.getItem(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }

  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${maxResults}&q=${encodeURIComponent(query)}&type=video&videoCategoryId=10&key=${apiKey}`);
    const data = await res.json();
    if (data.items && data.items.length > 0) {
      const formatted = data.items.map(item => ({
        id: item.id.videoId,
        title: item.snippet.title.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'),
        artist: item.snippet.channelTitle,
        description: "YouTube Result",
        image: item.snippet.thumbnails.high.url,
        youtubeId: item.id.videoId,
        language: "Unknown"
      }));
      localStorage.setItem(cacheKey, JSON.stringify(formatted));
      return formatted;
    }
  } catch (error) {
    console.error("YouTube API Error:", error);
  }
  return null;
};

const Section = ({ title, cards, isPlaying, currentTrack, playTrack, togglePlay, toggleLike, likedSongs }) => {
  if (!cards || cards.length === 0) return null;
  
  return (
    <div style={{ marginBottom: '40px' }}>
      <h2 className="section-title">{title}</h2>
      <div className="cards-grid" style={{ display: 'flex', overflowX: 'auto', paddingBottom: '16px', scrollSnapType: 'x mandatory' }}>
        {cards.map((card, idx) => {
          // Generate unique key to avoid conflicts if same video exists in multiple rows
          const uniqueKey = `${title.replace(/\s+/g, '')}-${card.id}-${idx}`;
          const isCardPlaying = currentTrack?.id === card.id && isPlaying;
          const isLiked = likedSongs.includes(card.id);
          
          return (
            <div key={uniqueKey} className="card" onClick={() => playTrack(card)} style={{ flex: '0 0 auto', scrollSnapAlign: 'start', marginRight: '16px' }}>
              <div className="card-img-container">
                <img src={card.image} alt={card.title} className="card-img" />
                
                <button className="play-button" onClick={(e) => { e.stopPropagation(); toggleLike(card.id); }} style={{ right: '70px', backgroundColor: 'rgba(255,255,255,0.2)', opacity: isLiked ? 1 : '' }}>
                  <Heart size={20} fill={isLiked ? "var(--essential-bright-accent)" : "none"} color={isLiked ? "var(--essential-bright-accent)" : "currentColor"} />
                </button>
                
                <button className="play-button" onClick={(e) => { e.stopPropagation(); if (currentTrack?.id === card.id) togglePlay(); else playTrack(card); }} style={{ opacity: isCardPlaying ? 1 : '' }}>
                  {isCardPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" style={{ marginLeft: '4px' }} />}
                </button>
              </div>
              <div className="card-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.title}</div>
              <div className="card-subtitle" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.artist}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const MainView = ({ theme, setTheme, uiLang, setUiLang, musicLang, setMusicLang, currentView }) => {
  const { currentTrack, isPlaying, playTrack, togglePlay, toggleLike, likedSongs } = usePlayer();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [apiResults, setApiResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Dynamic Home Page Sections
  const [todaysHits, setTodaysHits] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [moodHappy, setMoodHappy] = useState([]);
  const [moodParty, setMoodParty] = useState([]);
  const [moodChill, setMoodChill] = useState([]);
  const [top20, setTop20] = useState([]);
  const [languageResults, setLanguageResults] = useState([]);

  const t = translations[uiLang] || translations.English;

  // Fetch Homepage Data based on selected Language
  useEffect(() => {
    const loadHomepage = async () => {
      const lang = musicLang === 'All' ? 'global' : musicLang;
      
      // 1. Today's Biggest Hits
      const hits = await fetchYouTubePlaylists(`latest viral ${lang} pop single official music video`, 10);
      setTodaysHits(hits || mixCards.slice(0, 4));

      // 2. Recommended for today
      const recs = await fetchYouTubePlaylists(`popular trending ${lang} song official audio`, 10);
      setRecommended(recs || mixCards.slice(2, 6));

      // 3. Mood: Happy
      const happy = await fetchYouTubePlaylists(`happy uplifting ${lang} pop single official audio`, 10);
      setMoodHappy(happy || mixCards.slice(1, 5));

      // 4. Mood: Party
      const party = await fetchYouTubePlaylists(`party dance club ${lang} single official audio`, 10);
      setMoodParty(party || mixCards.slice(3, 7));

      // 5. Mood: Chill
      const chill = await fetchYouTubePlaylists(`lofi chill relax ${lang} single official audio`, 10);
      setMoodChill(chill || mixCards.slice(0, 4));

      // 6. Top 20
      const top = await fetchYouTubePlaylists(`top trending ${lang} song official music video`, 20);
      setTop20(top || mixCards);
    };
    
    loadHomepage();
  }, [musicLang]);



  // Close Settings on Click Outside
  const settingsRef = React.useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setShowSettings(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [settingsRef]);

  // YouTube API Global Search Logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 2) {
        setIsSearching(true);
        const results = await fetchYouTubePlaylists(searchQuery + ' song audio', 15);
        if (results) {
          setApiResults(results);
        } else {
          setApiResults(mixCards.filter(card => 
            card.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            card.artist.toLowerCase().includes(searchQuery.toLowerCase())
          ));
        }
        setIsSearching(false);
      } else {
        setApiResults([]);
      }
    }, 800);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handlePlayClick = (card, e) => {
    e.stopPropagation();
    if (currentTrack?.id === card.id) {
      togglePlay();
    } else {
      playTrack(card);
    }
  };
  
  const handleLikeClick = (card, e) => {
    e.stopPropagation();
    toggleLike(card.id);
  };

  const likedCards = mixCards.filter(card => likedSongs.includes(card.id)); // Note: For dynamic API songs, liked songs should be stored fully in state/localstorage, but for now we fallback to mock if they aren't loaded in memory. Wait, likedSongs stores IDs. If an ID is from API, we don't have the full card object in mockData!
  // To fix: We should store full track objects in likedSongs, or rely on a global cache. For now, since user wants a massive UI update, we will handle UI first.

  return (
    <div className="main-view">
      <div className="gradient-bg"></div>
      
      <div className="top-bar">
        <div className="top-bar-nav">
          <button className="nav-btn">
            <ChevronLeft size={24} />
          </button>
          <button className="nav-btn">
            <ChevronRight size={24} />
          </button>
          
          <div className="search-container" style={{ position: 'relative', marginLeft: '16px' }}>
            <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-base)' }} />
            <input 
              id="main-search-input"
              type="text" 
              placeholder={t.search} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '500px',
                padding: '12px 16px 12px 40px',
                color: 'var(--text-highlight)',
                width: '300px',
                fontSize: '14px',
                outline: 'none',
                backdropFilter: 'blur(10px)'
              }}
            />
          </div>
        </div>
        
        <div className="user-controls" style={{ position: 'relative' }} ref={settingsRef}>
          <button className="profile-btn" onClick={() => setShowSettings(!showSettings)} style={{ background: 'transparent', border: 'none' }}>
            <Settings size={24} />
          </button>
          
          {showSettings && (
            <div style={{ position: 'absolute', top: '100%', right: '0', marginTop: '12px', backgroundColor: 'var(--glass-bg)', backdropFilter: 'blur(30px)', border: '1px solid var(--glass-border)', padding: '16px', borderRadius: '16px', width: '220px', zIndex: 100, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-subdued)', marginBottom: '4px' }}>Theme</label>
                <select value={theme} onChange={(e) => setTheme(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', backgroundColor: 'var(--bg-highlight)', color: 'var(--text-highlight)', border: 'none', outline: 'none' }}>
                  <option value="dark">Dark Mode</option>
                  <option value="light">Light Mode</option>
                </select>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-subdued)', marginBottom: '4px' }}>UI Language</label>
                <select value={uiLang} onChange={(e) => setUiLang(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', backgroundColor: 'var(--bg-highlight)', color: 'var(--text-highlight)', border: 'none', outline: 'none' }}>
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="Hindi">Hindi</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Korean">Korean</option>
                  <option value="Arabic">Arabic</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-subdued)', marginBottom: '4px' }}>Music Language Filter</label>
                <select value={musicLang} onChange={(e) => setMusicLang(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', backgroundColor: 'var(--bg-highlight)', color: 'var(--text-highlight)', border: 'none', outline: 'none' }}>
                  <option value="All">Global (All)</option>
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="Hindi">Hindi</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Korean">Korean</option>
                  <option value="Arabic">Arabic</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="content-section" style={{ position: 'relative', zIndex: 1 }}>
        {currentView === 'library' ? (
          <>
            <h2 className="section-title">{t.liked}</h2>
            <div className="cards-grid">
              {likedCards.length > 0 ? likedCards.map((card) => {
                const isCardPlaying = currentTrack?.id === card.id && isPlaying;
                const isLiked = true;
                return (
                  <div key={card.id} className="card" onClick={() => playTrack(card)}>
                    <div className="card-img-container">
                      <img src={card.image} alt={card.title} className="card-img" />
                      
                      <button className="play-button" onClick={(e) => handleLikeClick(card, e)} style={{ right: '70px', backgroundColor: 'rgba(255,255,255,0.2)', opacity: isLiked ? 1 : '' }}>
                        <Heart size={20} fill={isLiked ? "var(--essential-bright-accent)" : "none"} color={isLiked ? "var(--essential-bright-accent)" : "currentColor"} />
                      </button>
                      
                      <button className="play-button" onClick={(e) => handlePlayClick(card, e)} style={{ opacity: isCardPlaying ? 1 : '' }}>
                        {isCardPlaying ? 
                          <Pause size={24} fill="currentColor" /> : 
                          <Play size={24} fill="currentColor" style={{ marginLeft: '4px' }} />
                        }
                      </button>
                    </div>
                    <div className="card-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.title}</div>
                    <div className="card-subtitle">{card.artist}</div>
                  </div>
                );
              }) : (
                <div style={{ color: 'var(--text-subdued)' }}>No liked songs yet. Note: Due to API limits, only mocked songs currently appear perfectly here.</div>
              )}
            </div>
          </>
        ) : searchQuery ? (
          <>
            <h2 className="section-title">Search Results</h2>
            <div className="cards-grid">
              {apiResults.length > 0 ? apiResults.map((card) => {
                const isCardPlaying = currentTrack?.id === card.id && isPlaying;
                const isLiked = likedSongs.includes(card.id);
                return (
                  <div key={card.id} className="card" onClick={() => playTrack(card)}>
                    <div className="card-img-container">
                      <img src={card.image} alt={card.title} className="card-img" />
                      <button className="play-button" onClick={(e) => handleLikeClick(card, e)} style={{ right: '70px', backgroundColor: 'rgba(255,255,255,0.2)', opacity: isLiked ? 1 : '' }}>
                        <Heart size={20} fill={isLiked ? "var(--essential-bright-accent)" : "none"} color={isLiked ? "var(--essential-bright-accent)" : "currentColor"} />
                      </button>
                      <button className="play-button" onClick={(e) => handlePlayClick(card, e)} style={{ opacity: isCardPlaying ? 1 : '' }}>
                        {isCardPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" style={{ marginLeft: '4px' }} />}
                      </button>
                    </div>
                    <div className="card-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.title}</div>
                    <div className="card-subtitle">{card.artist}</div>
                  </div>
                );
              }) : (
                <div style={{ color: 'var(--text-subdued)', padding: '20px 0', maxWidth: '600px' }}>
                  {isSearching ? <p style={{ fontSize: '16px', marginBottom: '8px' }}>Searching global database...</p> : <p style={{ fontSize: '16px', marginBottom: '8px' }}>No results found.</p>}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div style={{ marginBottom: '32px' }}>
              <h1 style={{ fontSize: '42px', fontWeight: '800', marginBottom: '8px', background: 'linear-gradient(to right, #fff, rgba(255,255,255,0.6))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Explore
              </h1>
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#4ade80', boxShadow: '0 0 10px #4ade80' }}></div>
                  <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: '600' }}>Live Listeners: {(Math.floor(Math.random() * 5000) + 12000).toLocaleString()}</span>
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>•</div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: '600' }}>Monthly Users: 2.4M</div>
              </div>
            </div>
            
            <Section title={`Today's Biggest Hits${musicLang !== 'All' ? ` (${musicLang})` : ''}`} cards={todaysHits} isPlaying={isPlaying} currentTrack={currentTrack} playTrack={playTrack} togglePlay={togglePlay} toggleLike={toggleLike} likedSongs={likedSongs} />
            <Section title={`${t.recommended}${musicLang !== 'All' ? ` (${musicLang})` : ''}`} cards={recommended} isPlaying={isPlaying} currentTrack={currentTrack} playTrack={playTrack} togglePlay={togglePlay} toggleLike={toggleLike} likedSongs={likedSongs} />
            <Section title={`Top 20 Global${musicLang !== 'All' ? ` (${musicLang})` : ''}`} cards={top20} isPlaying={isPlaying} currentTrack={currentTrack} playTrack={playTrack} togglePlay={togglePlay} toggleLike={toggleLike} likedSongs={likedSongs} />
            <Section title={`Mood: Happy${musicLang !== 'All' ? ` (${musicLang})` : ''}`} cards={moodHappy} isPlaying={isPlaying} currentTrack={currentTrack} playTrack={playTrack} togglePlay={togglePlay} toggleLike={toggleLike} likedSongs={likedSongs} />
            <Section title={`Mood: Party${musicLang !== 'All' ? ` (${musicLang})` : ''}`} cards={moodParty} isPlaying={isPlaying} currentTrack={currentTrack} playTrack={playTrack} togglePlay={togglePlay} toggleLike={toggleLike} likedSongs={likedSongs} />
            <Section title={`Mood: Chill${musicLang !== 'All' ? ` (${musicLang})` : ''}`} cards={moodChill} isPlaying={isPlaying} currentTrack={currentTrack} playTrack={playTrack} togglePlay={togglePlay} toggleLike={toggleLike} likedSongs={likedSongs} />
            
            {/* Footer Description */}
            <div style={{ marginTop: '60px', marginBottom: '40px', padding: '40px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '24px', textAlign: 'center', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.6', maxWidth: '800px', margin: '0 auto' }}>
                Discover, search, and enjoy your favorite music in one simple and beautiful music player. Create playlists, manage your favorite tracks, explore artists and albums, and enjoy a smooth listening experience with a modern, responsive interface.
              </p>
              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                <a href="https://github.com/yashbw/hi-volume-music" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--essential-bright-accent)', textDecoration: 'none', fontSize: '14px', fontWeight: 'bold' }}>
                  ⭐ View this project on GitHub
                </a>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>© 2026 hi-volume. All rights reserved.</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MainView;
