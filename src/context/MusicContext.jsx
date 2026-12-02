import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { weddingConfig } from '../config/weddingConfig';

const MusicContext = createContext(null);

export function MusicProvider({ children }) {
  const { mode, localAudioSrc, youtubeVideoId, defaultVolume } = weddingConfig.music;
  const useYouTube = mode === 'youtube' && Boolean(youtubeVideoId);

  const audioRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const ytMountRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(!useYouTube);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Initialize local HTMLAudioElement when not in YouTube mode
  useEffect(() => {
    if (useYouTube) return undefined;

    const audio = new Audio(localAudioSrc);
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = defaultVolume ?? 0.55;
    audioRef.current = audio;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleCanPlay = () => setIsReady(true);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('canplaythrough', handleCanPlay);

    return () => {
      audio.pause();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('canplaythrough', handleCanPlay);
      audioRef.current = null;
    };
  }, [useYouTube, localAudioSrc, defaultVolume]);

  // Initialize YouTube IFrame Player API when configured
  useEffect(() => {
    if (!useYouTube) return undefined;

    let cancelled = false;

    const createPlayer = () => {
      if (cancelled || !ytMountRef.current || !window.YT?.Player) return;
      ytPlayerRef.current = new window.YT.Player(ytMountRef.current, {
        height: '0',
        width: '0',
        videoId: youtubeVideoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          loop: 1,
          playlist: youtubeVideoId,
          playsinline: 1,
        },
        events: {
          onReady: (e) => {
            e.target.setVolume(Math.round((defaultVolume ?? 0.55) * 100));
            setIsReady(true);
          },
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            } else if (
              e.data === window.YT.PlayerState.PAUSED ||
              e.data === window.YT.PlayerState.ENDED
            ) {
              setIsPlaying(false);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        createPlayer();
      };
    }

    return () => {
      cancelled = true;
      ytPlayerRef.current?.destroy?.();
      ytPlayerRef.current = null;
    };
  }, [useYouTube, youtubeVideoId, defaultVolume]);

  const startMusic = useCallback(async () => {
    setHasInteracted(true);
    try {
      if (useYouTube && ytPlayerRef.current?.playVideo) {
        ytPlayerRef.current.playVideo();
        setIsPlaying(true);
      } else if (audioRef.current) {
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch {
      // Browser blocked autoplay; user can click the persistent MusicPlayer pill anytime
      setIsPlaying(false);
    }
  }, [useYouTube]);

  const pauseMusic = useCallback(() => {
    if (useYouTube && ytPlayerRef.current?.pauseVideo) {
      ytPlayerRef.current.pauseVideo();
      setIsPlaying(false);
    } else if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [useYouTube]);

  const toggleMusic = useCallback(() => {
    if (isPlaying) {
      pauseMusic();
    } else {
      startMusic();
    }
  }, [isPlaying, pauseMusic, startMusic]);

  return (
    <MusicContext.Provider
      value={{
        isPlaying,
        isReady,
        hasInteracted,
        startMusic,
        pauseMusic,
        toggleMusic,
      }}
    >
      {children}
      {useYouTube && (
        <div
          aria-hidden="true"
          style={{ position: 'fixed', width: 0, height: 0, overflow: 'hidden', opacity: 0, pointerEvents: 'none' }}
        >
          <div ref={ytMountRef} />
        </div>
      )}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return ctx;
}
