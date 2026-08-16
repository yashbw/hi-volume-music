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
  const [currentPlaylist, setCurrentPlaylist] = useState(mixCards);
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

  const playTrack = (track, playlist = null) => {
    if (playlist) setCurrentPlaylist(playlist);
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
    const currentIndex = currentPlaylist.findIndex(t => t.id === currentTrack.id);
    if (currentIndex !== -1) {
      const nextIndex = (currentIndex + 1) % currentPlaylist.length;
      playTrack(currentPlaylist[nextIndex]);
    } else {
      playTrack(currentPlaylist[0]);
    }
  };

  const playPrev = () => {
    if (!currentTrack) return;
    const currentIndex = currentPlaylist.findIndex(t => t.id === currentTrack.id);
    if (currentIndex !== -1) {
      const prevIndex = (currentIndex - 1 + currentPlaylist.length) % currentPlaylist.length;
      playTrack(currentPlaylist[prevIndex]);
    } else {
      playTrack(currentPlaylist[0]);
    }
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
      setCurrentTrack,
      setCurrentPlaylist,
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
