import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Film,
  Download,
  RefreshCw,
  Plus,
  Search,
  Play,
  RotateCcw,
  LoaderCircle,
  Globe2,
  Captions,
  Maximize2,
  Minimize2
} from 'lucide-react';
import SelectDropdown from '../components/SelectDropdown.jsx';

const STYLE_OPTIONS = [
  { value: 'transparent', label: 'Transparent (Cinema)' },
  { value: 'capsule', label: 'Dark Capsule' },
  { value: 'classic', label: 'Classic Box' },
  { value: 'off', label: 'Off (Hidden)' }
];

function formatSeconds(sec) {
  const sTotal = Math.max(0, Number(sec) || 0);
  const m = Math.floor(sTotal / 60);
  const s = Math.floor(sTotal % 60);
  const ms = Math.floor((sTotal % 1) * 10);
  return `${m}:${s < 10 ? '0' : ''}${s}.${ms}`;
}

export default function Player({
  pipelineData,
  localFile,
  hindiScript,
  onRetranslate,
  isRetranslating,
  onStartOver,
  onGoToSubtitler,
  onGoToProjects
}) {
  const videoRef = useRef(null);
  const wrapperRef = useRef(null);
  const transcriptScrollRef = useRef(null);
  const itemRefs = useRef([]);
  const scrollResumeTimerRef = useRef(null);

  const [videoSrc, setVideoSrc] = useState('');
  const [selectedLang, setSelectedLang] = useState('en');
  const [subStyle, setSubStyle] = useState(
    () => localStorage.getItem('nihonsub_sub_style') || 'transparent'
  );
  const [activeSegIdx, setActiveSegIdx] = useState(-1);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);

  const subtitles = pipelineData?.subtitles || null;

  // Resolve local object URL (immediate upload) or server stream URL (saved project)
  useEffect(() => {
    if (localFile) {
      const url = URL.createObjectURL(localFile);
      setVideoSrc(url);
      return () => URL.revokeObjectURL(url);
    }
    if (pipelineData?.videoStreamUrl) {
      setVideoSrc(pipelineData.videoStreamUrl);
    } else {
      setVideoSrc('');
    }
    return undefined;
  }, [localFile, pipelineData?.videoStreamUrl]);

  // Pick sensible default subtitle track whenever pipelineData changes
  useEffect(() => {
    if (!subtitles) return;
    const preferred = pipelineData.targetLang;
    if (preferred && subtitles[preferred]) {
      setSelectedLang(preferred);
    } else if (subtitles.en) {
      setSelectedLang('en');
    } else if (subtitles.hi) {
      setSelectedLang('hi');
    } else if (subtitles.ja) {
      setSelectedLang('ja');
    }
    setActiveSegIdx(-1);
    setSearchQuery('');
  }, [pipelineData]);

  const trackOptions = useMemo(() => {
    if (!subtitles) return [];
    const hiLabel = subtitles.hi?.script === 'hinglish'
      ? 'Hindi (Hinglish / Roman)'
      : 'Hindi (हिन्दी)';
    const map = [
      { value: 'en', label: 'English (Translated)' },
      { value: 'hi', label: hiLabel },
      { value: 'bi_en', label: 'Bilingual (English + Japanese)' },
      {
        value: 'bi_hi',
        label: `Bilingual (${subtitles.hi?.script === 'hinglish' ? 'Hinglish' : 'Hindi'} + Japanese)`
      },
      { value: 'ja', label: 'Japanese (Original Dialogue)' }
    ];
    return map.filter((opt) => Boolean(subtitles[opt.value]));
  }, [subtitles]);

  const currentTrack = subtitles?.[selectedLang] || null;
  const activeSegments = currentTrack?.segments || [];

  const filteredSegments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSegments
      .map((seg, index) => ({ seg, index }))
      .filter(({ seg }) => !q || seg.text.toLowerCase().includes(q));
  }, [activeSegments, searchQuery]);

  const [isWrapperFullscreen, setIsWrapperFullscreen] = useState(false);

  // Sync native WebVTT track mode: preload in 'hidden' mode, show in native <video> fullscreen
  const syncNativeTrackMode = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    setIsWrapperFullscreen(Boolean(wrapperRef.current && fsEl === wrapperRef.current));
    if (!videoEl.textTracks) return;
    const isNativeFs = fsEl === videoEl || Boolean(videoEl.webkitDisplayingFullscreen);
    const targetMode = isNativeFs && subStyle !== 'off' ? 'showing' : 'hidden';
    for (let i = 0; i < videoEl.textTracks.length; i += 1) {
      videoEl.textTracks[i].mode = targetMode;
    }
  };

  useEffect(() => {
    const videoEl = videoRef.current;
    syncNativeTrackMode();
    document.addEventListener('fullscreenchange', syncNativeTrackMode);
    document.addEventListener('webkitfullscreenchange', syncNativeTrackMode);
    if (videoEl) {
      videoEl.addEventListener('loadedmetadata', syncNativeTrackMode);
      videoEl.addEventListener('webkitbeginfullscreen', syncNativeTrackMode);
      videoEl.addEventListener('webkitendfullscreen', syncNativeTrackMode);
    }
    return () => {
      document.removeEventListener('fullscreenchange', syncNativeTrackMode);
      document.removeEventListener('webkitfullscreenchange', syncNativeTrackMode);
      if (videoEl) {
        videoEl.removeEventListener('loadedmetadata', syncNativeTrackMode);
        videoEl.removeEventListener('webkitbeginfullscreen', syncNativeTrackMode);
        videoEl.removeEventListener('webkitendfullscreen', syncNativeTrackMode);
      }
    };
  }, [selectedLang, currentTrack?.vttUrl, subStyle]);

  const toggleWrapperFullscreen = () => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else if (wrapperRef.current) {
      if (wrapperRef.current.requestFullscreen) wrapperRef.current.requestFullscreen();
      else if (wrapperRef.current.webkitRequestFullscreen) wrapperRef.current.webkitRequestFullscreen();
    }
  };

  // Update active segment on video timeupdate
  const evaluateCurrentSegment = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const t = videoEl.currentTime;
    const idx = activeSegments.findIndex((seg) => t >= seg.start && t <= seg.end);
    setActiveSegIdx(idx);
  };

  useEffect(() => {
    evaluateCurrentSegment();
  }, [selectedLang, activeSegments]);

  // Auto-scroll active transcript item into view
  useEffect(() => {
    if (!autoScroll || activeSegIdx < 0) return;
    const container = transcriptScrollRef.current;
    const target = itemRefs.current[activeSegIdx];
    if (!container || !target) return;

    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const relTop = tRect.top - cRect.top + container.scrollTop;
    const nextScroll = relTop - cRect.height / 2 + tRect.height / 2;
    container.scrollTo({ top: Math.max(0, nextScroll), behavior: 'smooth' });
  }, [activeSegIdx, autoScroll]);

  // Pause auto-scroll briefly when user manually scrolls transcript
  const handleTranscriptScroll = () => {
    if (!autoScroll) return;
    // Detect wheel/touch interaction separately via onWheel / onTouchMove
  };

  const pauseAutoScrollTemporarily = () => {
    setAutoScroll(false);
    if (scrollResumeTimerRef.current) clearTimeout(scrollResumeTimerRef.current);
  };

  useEffect(() => {
    return () => {
      if (scrollResumeTimerRef.current) clearTimeout(scrollResumeTimerRef.current);
    };
  }, []);

  // Keyboard shortcuts while Player is mounted
  useEffect(() => {
    if (!pipelineData) return undefined;
    const handleKeyUp = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (document.querySelector('dialog[open]')) return;
      const videoEl = videoRef.current;
      if (!videoEl) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (videoEl.paused) videoEl.play();
          else videoEl.pause();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          videoEl.currentTime = Math.max(0, videoEl.currentTime - 5);
          break;
        case 'ArrowRight':
          e.preventDefault();
          videoEl.currentTime = Math.min(videoEl.duration || Infinity, videoEl.currentTime + 5);
          break;
        case 'ArrowUp':
          e.preventDefault();
          videoEl.volume = Math.min(1, videoEl.volume + 0.1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          videoEl.volume = Math.max(0, videoEl.volume - 0.1);
          break;
        case 'KeyF':
          e.preventDefault();
          toggleWrapperFullscreen();
          break;
        case 'KeyC':
          e.preventDefault();
          setSubStyle((prev) => {
            const next = prev === 'off' ? 'transparent' : 'off';
            localStorage.setItem('nihonsub_sub_style', next);
            return next;
          });
          break;
        default:
          break;
      }
    };

    document.addEventListener('keyup', handleKeyUp);
    return () => document.removeEventListener('keyup', handleKeyUp);
  }, [pipelineData]);

  if (!pipelineData || !subtitles) {
    return (
      <div className="ns-page-container">
        <div className="ns-card-surface ns-empty-panel">
          <div className="ns-empty-icon" aria-hidden="true">
            <Film size={26} strokeWidth={1.8} />
          </div>
          <h1 className="ns-page-title">No Video Loaded Yet</h1>
          <p className="ns-page-subtitle">
            Generate subtitles from the Subtitler tab or open a previously saved project.
          </p>
          <div className="ns-ctrl-group" style={{ marginTop: 8 }}>
            <button type="button" className="ns-choose-btn" onClick={onGoToSubtitler}>
              <Play size={16} strokeWidth={2} aria-hidden="true" />
              <span>Go to Subtitler</span>
            </button>
            <button type="button" className="ns-btn-outline-sm" onClick={onGoToProjects}>
              <span>Browse Projects</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeSegmentText = activeSegIdx >= 0 ? activeSegments[activeSegIdx]?.text : '';

  return (
    <div className="ns-page-container">
      <div className="ns-page-header">
        <div>
          <h1 className="ns-page-title">Synchronized Cinema Player</h1>
          <p className="ns-page-subtitle">
            {localFile?.name || pipelineData.videoFileName || `Job ${pipelineData.jobId}`}
          </p>
        </div>

        <button type="button" className="ns-btn-outline-sm" onClick={onStartOver}>
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          <span>New Video</span>
        </button>
      </div>

      <div className="ns-player-layout">
        <div className="ns-video-column">
          <div className="ns-video-wrapper" ref={wrapperRef}>
            <video
              ref={videoRef}
              src={videoSrc}
              controls
              playsInline
              preload="metadata"
              className={`ns-video-el cue-${subStyle}`}
              onTimeUpdate={evaluateCurrentSegment}
              onLoadedMetadata={syncNativeTrackMode}
            >
              {currentTrack?.vttUrl && (
                <track
                  key={`${pipelineData.jobId}-${selectedLang}-${currentTrack.vttUrl}`}
                  kind="subtitles"
                  label={selectedLang.toUpperCase()}
                  srcLang={selectedLang.split('_')[0]}
                  src={currentTrack.vttUrl}
                  default
                />
              )}
            </video>

            {subStyle !== 'off' && activeSegmentText && (
              <div className={`ns-sub-overlay style-${subStyle}`} aria-live="off">
                <div className="ns-sub-text">{activeSegmentText}</div>
              </div>
            )}
          </div>

          <div className="ns-card-surface ns-controls-panel">
            <div className="ns-controls-bar-row">
              <SelectDropdown
                label="Subtitle Track"
                value={selectedLang}
                options={trackOptions}
                onChange={setSelectedLang}
                Icon={Globe2}
                compact
              />

              <SelectDropdown
                label="Style"
                value={subStyle}
                options={STYLE_OPTIONS}
                onChange={(next) => {
                  setSubStyle(next);
                  localStorage.setItem('nihonsub_sub_style', next);
                }}
                Icon={Captions}
                compact
              />
            </div>

            <div className="ns-controls-bar-row">
              <div className="ns-ctrl-group">
                {currentTrack?.srtUrl && (
                  <a
                    href={currentTrack.srtUrl}
                    download={`${pipelineData.jobId}_${selectedLang}.srt`}
                    className="ns-btn-outline-sm"
                  >
                    <Download size={15} strokeWidth={2} aria-hidden="true" />
                    <span>.SRT</span>
                  </a>
                )}
                {currentTrack?.vttUrl && (
                  <a
                    href={currentTrack.vttUrl}
                    download={`${pipelineData.jobId}_${selectedLang}.vtt`}
                    className="ns-btn-outline-sm"
                  >
                    <Download size={15} strokeWidth={2} aria-hidden="true" />
                    <span>.VTT</span>
                  </a>
                )}
                <button
                  type="button"
                  className="ns-btn-outline-sm"
                  disabled={isRetranslating}
                  onClick={() => onRetranslate(pipelineData.jobId, pipelineData.targetLang || 'both', hindiScript)}
                >
                  {isRetranslating ? (
                    <LoaderCircle size={15} strokeWidth={2} className="ns-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{isRetranslating ? 'Translating...' : 'Re-translate'}</span>
                </button>
              </div>

              <button
                type="button"
                className="ns-btn-outline-sm"
                onClick={toggleWrapperFullscreen}
                title="Toggle Fullscreen (F)"
              >
                {isWrapperFullscreen ? (
                  <Minimize2 size={15} strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Maximize2 size={15} strokeWidth={2} aria-hidden="true" />
                )}
                <span>{isWrapperFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
              </button>
            </div>
          </div>

          <div className="ns-shortcuts-bar">
            <span><strong>Space:</strong> Play/Pause</span>
            <span><strong>Left/Right:</strong> Seek 5s</span>
            <span><strong>Up/Down:</strong> Volume</span>
            <span><strong>F:</strong> Fullscreen</span>
            <span><strong>C:</strong> Toggle Subtitles</span>
          </div>
        </div>

        <aside className="ns-card-surface ns-transcript-card" aria-label="Interactive transcript">
          <div className="ns-transcript-header">
            <div className="ns-transcript-title-row">
              <h2>Interactive Transcript</h2>
              <span className="ns-pill-count">
                {searchQuery.trim()
                  ? `${filteredSegments.length} matches`
                  : `${activeSegments.length} segments`}
              </span>
            </div>

            <search>
              <div className="ns-search-input-wrap">
                <Search size={16} strokeWidth={2} className="ns-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="ns-search-input"
                  aria-label="Search transcript"
                  placeholder="Search dialogue or vocal cues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </search>
          </div>

          <div className="ns-transcript-list-wrap">
            <div
              className="ns-transcript-list"
              ref={transcriptScrollRef}
              onScroll={handleTranscriptScroll}
              onWheel={pauseAutoScrollTemporarily}
              onTouchMove={pauseAutoScrollTemporarily}
            >
              {filteredSegments.length === 0 ? (
                <p className="ns-page-subtitle" style={{ textAlign: 'center', marginTop: 32 }}>
                  No matching subtitle segments.
                </p>
              ) : (
                filteredSegments.map(({ seg, index }) => (
                  <button
                    key={`${seg.id}-${index}`}
                    ref={(el) => { itemRefs.current[index] = el; }}
                    type="button"
                    className={`ns-transcript-item ${activeSegIdx === index ? 'is-active' : ''}`}
                    onClick={() => {
                      if (!videoRef.current) return;
                      videoRef.current.currentTime = Math.max(0, seg.start);
                      videoRef.current.play();
                    }}
                  >
                    <span className="ns-transcript-time">
                      {formatSeconds(seg.start)} — {formatSeconds(seg.end)}
                    </span>
                    <span className="ns-transcript-text">{seg.text}</span>
                  </button>
                ))
              )}
            </div>

            {!autoScroll && (
              <button
                type="button"
                className="ns-resume-scroll-btn"
                onClick={() => setAutoScroll(true)}
              >
                <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
                <span>Resume Auto-Scroll</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
