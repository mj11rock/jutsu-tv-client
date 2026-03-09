import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { fetchVideoData } from '../services/parser';
import { saveProgress, getProgress, addToHistory } from '../services/storage';
import { KeyCode } from '../utils/keys';
import type { VideoData } from '../types';
import './PlayerPage.css';

export default function PlayerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const episodeUrl = searchParams.get('url') || '';
  const animeSlug = searchParams.get('anime') || '';

  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoData, setVideoData] = useState<VideoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [qualityIndex, setQualityIndex] = useState(0);
  const hideTimer = useRef<number>(0);

  useEffect(() => {
    if (!episodeUrl) return;
    fetchVideoData(episodeUrl)
      .then((data) => {
        setVideoData(data);
        // Default to 720p or highest available
        const idx720 = data.sources.findIndex((s) => s.resolution === 720);
        setQualityIndex(idx720 >= 0 ? idx720 : 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [episodeUrl]);

  useEffect(() => {
    if (!videoData || !videoRef.current) return;
    const video = videoRef.current;
    const src = videoData.sources[qualityIndex]?.src;
    if (!src) return;

    const prevTime = video.currentTime;
    video.src = src;
    video.currentTime = prevTime;

    // Restore progress
    const progress = getProgress(episodeUrl);
    if (progress && progress.currentTime > 10) {
      video.currentTime = progress.currentTime;
    }
  }, [videoData, qualityIndex, episodeUrl]);

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (playing) setShowControls(false);
    }, 4000);
  }, [playing]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
    resetHideTimer();
  }, [resetHideTimer]);

  const seek = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds));
    resetHideTimer();
  }, [resetHideTimer]);

  const cycleQuality = useCallback(() => {
    if (!videoData) return;
    setQualityIndex((prev) => (prev + 1) % videoData.sources.length);
    resetHideTimer();
  }, [videoData, resetHideTimer]);

  const goNext = useCallback(() => {
    if (videoData?.nextEpisodeUrl) {
      navigate(`/watch?url=${encodeURIComponent(videoData.nextEpisodeUrl)}&anime=${animeSlug}`);
    }
  }, [videoData, navigate, animeSlug]);

  const goBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  // Save progress periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const video = videoRef.current;
      if (video && video.currentTime > 0) {
        saveProgress({
          episodeUrl,
          animeSlug,
          currentTime: video.currentTime,
          duration: video.duration,
          timestamp: Date.now(),
        });
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [episodeUrl, animeSlug]);

  // Add to history
  useEffect(() => {
    if (videoData && animeSlug) {
      addToHistory({
        animeSlug,
        animeName: videoData.title,
        animeImage: videoData.poster,
        lastEpisodeUrl: episodeUrl,
        lastEpisodeTitle: videoData.subtitle || videoData.title,
        timestamp: Date.now(),
      });
    }
  }, [videoData, animeSlug, episodeUrl]);

  // Key handler
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      e.preventDefault();
      resetHideTimer();

      switch (e.keyCode) {
        case KeyCode.ENTER:
        case KeyCode.PLAY_PAUSE:
          togglePlay();
          break;
        case KeyCode.LEFT:
        case KeyCode.REWIND:
          seek(-10);
          break;
        case KeyCode.RIGHT:
        case KeyCode.FAST_FORWARD:
          seek(30);
          break;
        case KeyCode.UP:
          cycleQuality();
          break;
        case KeyCode.RED:
          cycleQuality();
          break;
        case KeyCode.DOWN:
          goNext();
          break;
        case KeyCode.BACK:
          goBack();
          break;
        case KeyCode.STOP:
          goBack();
          break;
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [togglePlay, seek, cycleQuality, goNext, goBack, resetHideTimer]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video) {
      setCurrentTime(video.currentTime);
      setDuration(video.duration || 0);
    }
  };

  const handleEnded = () => {
    setPlaying(false);
    if (videoData?.nextEpisodeUrl) {
      goNext();
    }
  };

  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="player-page"><div className="loading">Загрузка...</div></div>;
  }

  if (!videoData || videoData.sources.length === 0) {
    return <div className="player-page"><div className="loading">Видео недоступно</div></div>;
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="player-page" onClick={resetHideTimer}>
      <video
        ref={videoRef}
        className="player-video"
        poster={videoData.poster}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        autoPlay
      />

      <div className={`player-overlay ${showControls ? 'visible' : ''}`}>
        <div className="player-top">
          <div className="player-title">{videoData.title}</div>
          {videoData.subtitle && <div className="player-subtitle">{videoData.subtitle}</div>}
        </div>

        <div className="player-bottom">
          <div className="player-progress-bar">
            <div className="player-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="player-controls">
            <span className="player-time">{formatTime(currentTime)} / {formatTime(duration)}</span>
            <span className="player-state">{playing ? '▶' : '⏸'}</span>
            <span className="player-quality">{videoData.sources[qualityIndex]?.quality}</span>
            {videoData.nextEpisodeUrl && <span className="player-next">↓ След. серия</span>}
          </div>
          <div className="player-hints">
            ←→ Перемотка &nbsp; ↑ Качество &nbsp; ↓ След. серия &nbsp; OK Пауза
          </div>
        </div>
      </div>
    </div>
  );
}
