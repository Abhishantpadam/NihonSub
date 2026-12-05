import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import { LANGUAGE_OPTIONS } from './components/LanguageDropdown.jsx';
import Subtitler from './pages/Subtitler.jsx';
import Player from './pages/Player.jsx';
import Projects from './pages/Projects.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import ActivityModal from './components/ActivityModal.jsx';

const DEFAULT_STT_PROVIDERS = [
  {
    id: 'stt_primary',
    name: 'Groq Whisper Large-v3',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'whisper-large-v3',
    apiKey: '',
    enabled: true
  }
];

const DEFAULT_PROVIDERS = [
  {
    id: 'prov_groq',
    name: 'Groq LPU (Primary)',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'qwen/qwen3.8-27b',
    apiKey: '',
    enabled: true
  },
  {
    id: 'prov_toptools',
    name: 'top-tools-ai.com',
    baseUrl: 'https://top-tools-ai.com/api/v1',
    model: 'Top-Tools-Ai',
    apiKey: '',
    enabled: true
  }
];

function createLogEntry(message, type = 'normal') {
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toLocaleTimeString(),
    message,
    type
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('subtitler');
  const [selectedFile, setSelectedFile] = useState(null);
  const [languageKey, setLanguageKey] = useState('en');

  const [transcriptionProviders, setTranscriptionProviders] = useState(DEFAULT_STT_PROVIDERS);
  const [translationProviders, setTranslationProviders] = useState(DEFAULT_PROVIDERS);

  const [pipelineState, setPipelineState] = useState({
    status: 'idle', // idle | processing | success | error
    percent: 0,
    message: '',
    logs: []
  });

  const [activityLogs, setActivityLogs] = useState([
    createLogEntry('Session initialized. Ready to subtitle Japanese video.', 'system')
  ]);
  const [currentPipelineData, setCurrentPipelineData] = useState(null);
  const [playerLocalFile, setPlayerLocalFile] = useState(null);
  const [isRetranslating, setIsRetranslating] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const appendLog = useCallback((message, type = 'normal') => {
    const entry = createLogEntry(message, type);
    setActivityLogs((prev) => [...prev, entry]);
    return entry;
  }, []);

  // Load saved localStorage settings and merge server masked keys
  useEffect(() => {
    let localStt = [...DEFAULT_STT_PROVIDERS];
    let localProvs = [...DEFAULT_PROVIDERS];

    try {
      const raw = localStorage.getItem('nihonsub_settings_v3');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.transcriptionProviders) && parsed.transcriptionProviders.length > 0) {
          localStt = parsed.transcriptionProviders.map((p) => ({ enabled: true, ...p }));
        } else if (parsed.transcriptionConfig) {
          localStt = [{
            id: 'stt_primary',
            name: 'Primary Whisper',
            baseUrl: parsed.transcriptionConfig.baseUrl || DEFAULT_STT_PROVIDERS[0].baseUrl,
            model: parsed.transcriptionConfig.model || DEFAULT_STT_PROVIDERS[0].model,
            apiKey: parsed.transcriptionConfig.apiKey || '',
            enabled: true
          }];
        }
        if (Array.isArray(parsed.translationProviders) && parsed.translationProviders.length > 0) {
          localProvs = parsed.translationProviders.map((p) => ({ enabled: true, ...p }));
        }
      }
    } catch {
      // Ignore corrupt local settings
    }

    setTranscriptionProviders(localStt);
    setTranslationProviders(localProvs);

    fetch('/api/config')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.transcriptionProviders) && data.transcriptionProviders.length > 0) {
          setTranscriptionProviders((prev) => {
            const merged = [...prev];
            data.transcriptionProviders.forEach((srvProv) => {
              const idx = merged.findIndex((p) => p.id === srvProv.id);
              if (idx >= 0) {
                if (!merged[idx].apiKey && srvProv.maskedKey) {
                  merged[idx] = { ...merged[idx], apiKey: srvProv.maskedKey };
                }
              } else if (srvProv.hasKey) {
                merged.push({
                  id: srvProv.id,
                  name: srvProv.name,
                  baseUrl: srvProv.baseUrl,
                  model: srvProv.model,
                  apiKey: srvProv.maskedKey || '',
                  enabled: srvProv.enabled !== false
                });
              }
            });
            return merged;
          });
        } else if (data.transcription) {
          setTranscriptionProviders((prev) =>
            prev.map((p, idx) =>
              idx === 0
                ? {
                    ...p,
                    baseUrl: data.transcription.baseUrl || p.baseUrl,
                    model: data.transcription.model || p.model,
                    apiKey: p.apiKey || data.transcription.maskedKey || ''
                  }
                : p
            )
          );
        }
        if (Array.isArray(data.translationProviders) && data.translationProviders.length > 0) {
          setTranslationProviders((prev) => {
            const merged = [...prev];
            data.translationProviders.forEach((srvProv) => {
              const idx = merged.findIndex((p) => p.id === srvProv.id);
              if (idx >= 0) {
                if (!merged[idx].apiKey && srvProv.maskedKey) {
                  merged[idx] = { ...merged[idx], apiKey: srvProv.maskedKey };
                }
              } else if (srvProv.hasKey) {
                merged.push({
                  id: srvProv.id,
                  name: srvProv.name,
                  baseUrl: srvProv.baseUrl,
                  model: srvProv.model,
                  apiKey: srvProv.maskedKey || '',
                  enabled: srvProv.enabled !== false
                });
              }
            });
            return merged;
          });
        }
      })
      .catch(() => {
        // Server offline on initial load
      });
  }, []);

  const selectedLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.value === languageKey) || LANGUAGE_OPTIONS[0];

  const handleSelectFile = (file) => {
    setSelectedFile(file);
    setPipelineState({ status: 'idle', percent: 0, message: '', logs: [] });
    appendLog(`Selected video: "${file.name}"`, 'system');
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setPipelineState({ status: 'idle', percent: 0, message: '', logs: [] });
  };

  const handleGenerate = async () => {
    if (!selectedFile) return;

    const { targetLang, hindiScript } = selectedLangOption;
    const initEntry = appendLog(`Starting pipeline for ${selectedLangOption.label}...`, 'system');

    setPipelineState({
      status: 'processing',
      percent: 5,
      message: 'Uploading video and preparing audio extraction...',
      logs: [initEntry]
    });

    const formData = new FormData();
    formData.append('video', selectedFile);
    formData.append('targetLang', targetLang);
    formData.append('hindiScript', hindiScript);
    formData.append('transcriptionProviders', JSON.stringify(transcriptionProviders));
    formData.append('translationProviders', JSON.stringify(translationProviders));

    try {
      const response = await fetch('/api/process', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const txt = await response.text().catch(() => '');
        throw new Error(txt.slice(0, 160) || 'Failed to process video.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let finalPayload = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          let evt;
          try {
            evt = JSON.parse(line);
          } catch {
            continue;
          }

          if (evt.type === 'progress') {
            const entry = appendLog(evt.message, 'normal');
            setPipelineState((prev) => ({
              ...prev,
              status: 'processing',
              percent: evt.percent ?? prev.percent,
              message: evt.message,
              logs: [...prev.logs, entry]
            }));
          } else if (evt.type === 'complete') {
            const entry = appendLog('Subtitles generated successfully. Opening player...', 'success');
            finalPayload = evt.data;
            setPipelineState((prev) => ({
              ...prev,
              status: 'success',
              percent: 100,
              message: 'Subtitles generated successfully.',
              logs: [...prev.logs, entry]
            }));
          } else if (evt.type === 'error') {
            throw new Error(evt.error || 'Subtitle generation failed.');
          }
        }
      }

      if (!finalPayload) {
        throw new Error('Pipeline finished without returning subtitle data.');
      }

      setCurrentPipelineData(finalPayload);
      setPlayerLocalFile(selectedFile);
      setActiveTab('player');
    } catch (err) {
      const entry = appendLog(err.message, 'error');
      setPipelineState((prev) => ({
        ...prev,
        status: 'error',
        message: err.message,
        logs: [...prev.logs, entry]
      }));
    }
  };

  const handleRetranslate = async (jobId, targetLang, hindiScript) => {
    setIsRetranslating(true);
    appendLog(`Re-translating job ${jobId}...`, 'system');
    try {
      const res = await fetch('/api/retranslate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          targetLang,
          hindiScript,
          translationProviders
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Re-translation failed.');
      }
      setCurrentPipelineData((prev) => ({
        ...prev,
        subtitles: {
          ...(prev?.subtitles || {}),
          ...data.subtitles
        }
      }));
      appendLog('Re-translation completed successfully.', 'success');
    } catch (err) {
      appendLog(`Re-translation error: ${err.message}`, 'error');
      window.alert(`Re-translation error: ${err.message}`);
    } finally {
      setIsRetranslating(false);
    }
  };

  const handleSaveSettings = async (nextSttProviders, nextProviders) => {
    setTranscriptionProviders(nextSttProviders);
    setTranslationProviders(nextProviders);

    const primaryStt = nextSttProviders.find((p) => p.enabled !== false) || nextSttProviders[0];

    localStorage.setItem(
      'nihonsub_settings_v3',
      JSON.stringify({
        transcriptionProviders: nextSttProviders,
        transcriptionConfig: primaryStt || DEFAULT_STT_PROVIDERS[0],
        translationProviders: nextProviders
      })
    );

    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcriptionProviders: nextSttProviders,
          transcription: primaryStt,
          translationProviders: nextProviders
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Server rejected settings.');
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const handleResetDefaults = () => {
    setTranscriptionProviders(DEFAULT_STT_PROVIDERS);
    setTranslationProviders(DEFAULT_PROVIDERS);
  };

  return (
    <div className={`ns-app ${activeTab === 'subtitler' ? 'is-subtitler-bg' : ''}`}>
      <Navbar
        activeTab={activeTab}
        onNavigate={setActiveTab}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        hasNotifications={activityLogs.length > 0}
      />

      <main className="ns-main">
        {activeTab === 'subtitler' && (
          <Subtitler
            selectedFile={selectedFile}
            onSelectFile={handleSelectFile}
            onClearFile={handleClearFile}
            languageKey={languageKey}
            onLanguageChange={setLanguageKey}
            onGenerate={handleGenerate}
            pipelineState={pipelineState}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'player' && (
          <Player
            pipelineData={currentPipelineData}
            localFile={playerLocalFile}
            hindiScript={selectedLangOption.hindiScript}
            onRetranslate={handleRetranslate}
            isRetranslating={isRetranslating}
            onStartOver={() => {
              setSelectedFile(null);
              setPipelineState({ status: 'idle', percent: 0, message: '', logs: [] });
              setActiveTab('subtitler');
            }}
            onGoToSubtitler={() => setActiveTab('subtitler')}
            onGoToProjects={() => setActiveTab('projects')}
          />
        )}

        {activeTab === 'projects' && (
          <Projects
            onOpenProject={(projectData) => {
              setPlayerLocalFile(null);
              setCurrentPipelineData(projectData);
              setActiveTab('player');
            }}
            onGoToSubtitler={() => setActiveTab('subtitler')}
          />
        )}
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        transcriptionProviders={transcriptionProviders}
        translationProviders={translationProviders}
        onSaveSettings={handleSaveSettings}
        onResetDefaults={handleResetDefaults}
      />

      <ActivityModal
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        logs={activityLogs}
        onClearLogs={() =>
          setActivityLogs([createLogEntry('Activity history cleared.', 'system')])
        }
      />
    </div>
  );
}
