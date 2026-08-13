import React, { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, Mic2, MonitorSpeaker, ListMusic, Maximize2, Heart, ChevronDown } from 'lucide-react';
import YouTube from 'react-youtube';
import { usePlayer } from '../context/PlayerContext';
import { defaultTrack } from '../data/mockData';

const formatTime = (time) => {
  if (isNaN(time)) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

const Player = () => {
  const { 
    currentTrack, 
    isPlaying, 
    progress, 
    duration, 
    volume, 
    togglePlay, 
    seek, 
    changeVolume,
    toggleLike,
    likedSongs,
    playNext,
    playPrev,
    handlePlayerReady,
    handlePlayerStateChange
  } = usePlayer();
  
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [showDevices, setShowDevices] = useState(false);

  const track = currentTrack || defaultTrack;

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    seek(percent * duration);
  };

  const handleVolume = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    changeVolume(percent);
  };

  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;
  const volumePercent = volume * 100;

  const opts = {
    height: '60',
    width: '60',
    playerVars: {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1
    },
  };

  return (
    <>
      {/* FULL SCREEN PLAYER OVERLAY */}
      {isFullScreen && (
        <div className="full-screen-player animated-soft-bg" style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 9999,
          display: 'flex', flexDirection: 'column',
          color: '#fff',
        }}>

          <div style={{ padding: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button onClick={() => setIsFullScreen(false)} style={{ background: 'rgba(255,255,255,0.1)', padding: '12px', borderRadius: '50%', border: 'none', cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronDown size={28} />
            </button>
            <div style={{ fontSize: '14px', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}>Now Playing</div>
            <button style={{ background: 'rgba(255,255,255,0.1)', padding: '12px', borderRadius: '50%', border: 'none', cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ListMusic size={24} />
            </button>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 40px' }}>
            <img src={track.image} alt={track.title} style={{ 
              width: '40vh', height: '40vh', minWidth: '300px', minHeight: '300px', borderRadius: '24px', objectFit: 'cover', 
              boxShadow: '0 30px 60px rgba(0,0,0,0.8)', marginBottom: '48px' 
            }} />
            
            <div style={{ width: '100%', maxWidth: '600px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
              <div>
                <h1 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '8px' }}>{track.title}</h1>
                <h2 style={{ fontSize: '20px', color: 'rgba(255,255,255,0.7)', fontWeight: '500' }}>{track.artist}</h2>
              </div>
              <button onClick={() => toggleLike(track.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <Heart size={32} fill={likedSongs.includes(track.id) ? "var(--essential-bright-accent)" : "none"} color={likedSongs.includes(track.id) ? "var(--essential-bright-accent)" : "rgba(255,255,255,0.7)"} />
              </button>
            </div>

            <div style={{ width: '100%', maxWidth: '600px', marginBottom: '32px' }}>
              <div className="progress-bar-container" onClick={handleSeek} style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.2)' }}>
                <div className="progress-bar-fill" style={{ width: `${progressPercent}%`, backgroundColor: '#fff' }}></div>
                <div className="progress-bar-thumb" style={{ left: `${progressPercent}%`, width: '16px', height: '16px', backgroundColor: '#fff' }}></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '14px', color: 'rgba(255,255,255,0.6)', fontWeight: '500' }}>
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div style={{ width: '100%', maxWidth: '600px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button onClick={() => setIsShuffle(!isShuffle)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <Shuffle size={24} color={isShuffle ? "var(--essential-bright-accent)" : "rgba(255,255,255,0.7)"} />
              </button>
              <button onClick={playPrev} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <SkipBack size={40} color="#fff" />
              </button>
              
              {/* PLAY/PAUSE FIX: Inline styles for explicit visibility */}
              <button onClick={togglePlay} disabled={!currentTrack} style={{ 
                width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--essential-bright-accent)', 
                border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 10px 20px rgba(255, 45, 85, 0.4)'
              }}>
                {isPlaying ? <Pause size={36} fill="#fff" color="#fff" /> : <Play size={36} fill="#fff" color="#fff" style={{marginLeft: '4px'}} />}
              </button>

              <button onClick={playNext} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <SkipForward size={40} color="#fff" />
              </button>
              <button onClick={() => setIsRepeat(!isRepeat)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <Repeat size={24} color={isRepeat ? "var(--essential-bright-accent)" : "rgba(255,255,255,0.7)"} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NORMAL BOTTOM PLAYER BAR */}
      <div className="player-container">
        <div className="now-playing">
          <div className="cover-art-container" style={{ position: 'relative', overflow: 'hidden' }}>
            {track.youtubeId ? (
              <>
                <img src={track.image} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', zIndex: 2 }} />
                <YouTube 
                  videoId={track.youtubeId} 
                  opts={opts} 
                  onReady={handlePlayerReady}
                  onStateChange={handlePlayerStateChange}
                  style={{ position: 'absolute', top: '0', left: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1, opacity: 0.01 }}
                />
              </>
            ) : (
              <img src={track.image} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </div>
          <div className="track-info">
            <a href="#" className="track-name">{track.title}</a>
            <a href="#" className="artist-name">{track.artist}</a>
          </div>
          {track.id !== 0 && (
            <button className="ctrl-btn" onClick={() => toggleLike(track.id)} style={{ marginLeft: '8px' }}>
              <Heart size={16} fill={likedSongs.includes(track.id) ? "var(--essential-bright-accent)" : "none"} color={likedSongs.includes(track.id) ? "var(--essential-bright-accent)" : "currentColor"} />
            </button>
          )}
        </div>

        <div className="player-controls">
          <div className="control-buttons">
            <button className="ctrl-btn" onClick={() => setIsShuffle(!isShuffle)}>
              <Shuffle size={16} color={isShuffle ? "var(--essential-bright-accent)" : "currentColor"} />
            </button>
            <button className="ctrl-btn" onClick={playPrev}><SkipBack size={20} /></button>
            <button className="ctrl-btn play-pause-btn" onClick={togglePlay} disabled={!currentTrack}>
              {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" style={{marginLeft: '2px'}} />}
            </button>
            <button className="ctrl-btn" onClick={playNext}><SkipForward size={20} /></button>
            <button className="ctrl-btn" onClick={() => setIsRepeat(!isRepeat)}>
              <Repeat size={16} color={isRepeat ? "var(--essential-bright-accent)" : "currentColor"} />
            </button>
          </div>
          
          <div className="playback-bar">
            <span>{formatTime(progress)}</span>
            <div className="progress-bar-container" onClick={handleSeek}>
              <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
              <div className="progress-bar-thumb" style={{ left: `${progressPercent}%` }}></div>
            </div>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="right-controls">
          <button className="ctrl-btn" onClick={() => setShowLyrics(!showLyrics)}>
            <Mic2 size={16} color={showLyrics ? "var(--essential-bright-accent)" : "currentColor"} />
          </button>
          <button className="ctrl-btn" onClick={() => setShowQueue(!showQueue)}>
            <ListMusic size={16} color={showQueue ? "var(--essential-bright-accent)" : "currentColor"} />
          </button>
          <button className="ctrl-btn" onClick={() => setShowDevices(!showDevices)}>
            <MonitorSpeaker size={16} color={showDevices ? "var(--essential-bright-accent)" : "currentColor"} />
          </button>
          <div className="volume-bar" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button className="ctrl-btn" onClick={() => changeVolume(volume > 0 ? 0 : 1)}><Volume2 size={16} /></button>
            <div className="progress-bar-container" onClick={handleVolume}>
              <div className="progress-bar-fill" style={{ width: `${volumePercent}%` }}></div>
              <div className="progress-bar-thumb" style={{ left: `${volumePercent}%` }}></div>
            </div>
          </div>
          <button className="ctrl-btn" onClick={() => setIsFullScreen(true)}>
            <Maximize2 size={16} color="currentColor" />
          </button>
        </div>
      </div>
    </>
  );
};

export default Player;
