import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { mixCards } from '../data/mockData';

const PlayerContext = createContext();

export const usePlayer = () => useContext(PlayerContext);

export const PlayerProvider = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playerInstance, setPlayerInstance] = useState(null); 
  const [likedSongs, setLikedSongs] = useState(() => {
    const saved = localStorage.getItem('likedSongs');
    return saved ? JSON.parse(saved) : [];
  });

  // Poll for progress
  useEffect(() => {
    let interval;
    if (isPlaying && playerInstance) {
      interval = setInterval(async () => {
        try {
          const currentTime = await playerInstance.getCurrentTime();
          const durationTime = await playerInstance.getDuration();
          setProgress(currentTime || 0);
          if (durationTime > 0) setDuration(durationTime);
        } catch (err) {}
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playerInstance]);

  useEffect(() => {
    localStorage.setItem('likedSongs', JSON.stringify(likedSongs));
  }, [likedSongs]);

  useEffect(() => {
    if (playerInstance) {
      try {
        playerInstance.setVolume(volume * 100);
      } catch(e) {}
    }
  }, [volume, playerInstance]);

  const playTrack = (track) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
      return;
    }
    setCurrentTrack(track);
    setIsPlaying(true);
    setProgress(0);
  };

  const togglePlay = () => {
    if (!currentTrack || !playerInstance) return;
    if (isPlaying) {
      playerInstance.pauseVideo();
      setIsPlaying(false);
    } else {
      playerInstance.playVideo();
      setIsPlaying(true);
    }
  };

  const seek = (time) => {
    if (playerInstance) {
      playerInstance.seekTo(time, true);
      setProgress(time);
    }
  };

  const changeVolume = (newVolume) => {
    setVolume(newVolume);
  };
  
  const toggleLike = (trackId) => {
    setLikedSongs(prev => {
      if (prev.includes(trackId)) {
        return prev.filter(id => id !== trackId);
      } else {
        return [...prev, trackId];
      }
    });
  };

  const playNext = () => {
    if (!currentTrack) return;
    const originalId = typeof currentTrack.id === 'string' && currentTrack.id.startsWith('rec-') 
      ? parseInt(currentTrack.id.replace('rec-', '')) 
      : currentTrack.id;
    const currentIndex = mixCards.findIndex(t => t.id === originalId);
    const nextIndex = (currentIndex + 1) % mixCards.length;
    playTrack(mixCards[nextIndex]);
  };

  const playPrev = () => {
    if (!currentTrack) return;
    const originalId = typeof currentTrack.id === 'string' && currentTrack.id.startsWith('rec-') 
      ? parseInt(currentTrack.id.replace('rec-', '')) 
      : currentTrack.id;
    const currentIndex = mixCards.findIndex(t => t.id === originalId);
    const prevIndex = (currentIndex - 1 + mixCards.length) % mixCards.length;
    playTrack(mixCards[prevIndex]);
  };

  const handlePlayerReady = (event) => {
    setPlayerInstance(event.target);
    if (isPlaying) {
      event.target.playVideo();
    }
  };
  
  const handlePlayerStateChange = (event) => {
    // YT.PlayerState.PLAYING = 1, PAUSED = 2, ENDED = 0
    if (event.data === 1) {
      setIsPlaying(true);
    } else if (event.data === 2) {
      setIsPlaying(false);
    } else if (event.data === 0) {
      setIsPlaying(false);
      setProgress(0);
      playNext(); // Auto play next on end
    }
  };

  return (
    <PlayerContext.Provider value={{
      currentTrack,
      isPlaying,
      progress,
      duration,
      volume,
      likedSongs,
      playTrack,
      togglePlay,
      seek,
      changeVolume,
      toggleLike,
      playNext,
      playPrev,
      handlePlayerReady,
      handlePlayerStateChange
    }}>
      {children}
    </PlayerContext.Provider>
  );
};
