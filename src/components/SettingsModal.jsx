import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Mic,
  Globe2,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  CircleCheck,
  CircleAlert,
  FlaskConical,
  Save,
  Power
} from 'lucide-react';

function ProviderChainSection({
  providers,
  setProviders,
  presets,
  defaultNewProvider,
  onTestProvider,
  statuses,
  revealedKeys,
  onToggleReveal,
  onNotice
}) {
  const addProvider = (preset) => {
    setProviders((prev) => [
      ...prev,
      {
        id: `prov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        enabled: true,
        ...preset
      }
    ]);
    onNotice(`Added ${preset.name} to fallback chain.`);
  };

  const moveProvider = (idx, dir) => {
    setProviders((prev) => {
      const next = [...prev];
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= next.length) return prev;
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      return next;
    });
  };

  const toggleEnabled = (id) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: p.enabled === false } : p))
    );
  };

  return (
    <>
      <div className="ns-controls-bar-row">
        <div className="ns-presets-row">
          {presets.map((preset) => (
            <button
              key={preset.buttonLabel}
              type="button"
              className="ns-chip-btn"
              onClick={() => addProvider(preset.provider)}
            >
              {preset.buttonLabel}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="ns-btn-outline-sm"
          onClick={() => addProvider(defaultNewProvider(providers.length))}
        >
          <Plus size={15} strokeWidth={2} aria-hidden="true" />
          <span>Add Provider</span>
        </button>
      </div>

      {providers.map((prov, idx) => {
        const isEnabled = prov.enabled !== false;
        const isFirst = idx === 0;
        const isRevealed = Boolean(revealedKeys[prov.id]);
        const status = statuses[prov.id];

        return (
          <div
            key={prov.id}
            className={`ns-provider-card ${!isEnabled ? 'is-disabled' : ''}`}
          >
            <div className="ns-provider-card-header">
              <div className="ns-ctrl-group">
                <span className={`ns-priority-pill ${!isEnabled ? 'is-muted' : ''}`}>
                  {!isEnabled ? 'Disabled' : isFirst ? '#1 Primary' : `#${idx + 1} Fallback`}
                </span>
                <input
                  type="text"
                  aria-label={`Provider ${idx + 1} name`}
                  className="ns-input"
                  style={{ minHeight: 34, width: 205 }}
                  value={prov.name}
                  onChange={(e) =>
                    setProviders((prev) =>
                      prev.map((p) => (p.id === prov.id ? { ...p, name: e.target.value } : p))
                    )
                  }
                />
              </div>

              <div className="ns-ctrl-group">
                <button
                  type="button"
                  className={`ns-toggle-pill ${isEnabled ? 'is-on' : 'is-off'}`}
                  aria-pressed={isEnabled}
                  onClick={() => toggleEnabled(prov.id)}
                  title={isEnabled ? 'Disable this API' : 'Enable this API'}
                >
                  <Power size={13} strokeWidth={2.2} aria-hidden="true" />
                  <span>{isEnabled ? 'Enabled' : 'Disabled'}</span>
                </button>
                <button
                  type="button"
                  className="ns-btn-outline-sm"
                  aria-label="Move provider up"
                  disabled={isFirst}
                  onClick={() => moveProvider(idx, -1)}
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className="ns-btn-outline-sm"
                  aria-label="Move provider down"
                  disabled={idx === providers.length - 1}
                  onClick={() => moveProvider(idx, 1)}
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  className="ns-btn-outline-sm"
                  aria-label="Remove provider"
                  disabled={providers.length <= 1}
                  onClick={() =>
                    setProviders((prev) => prev.filter((p) => p.id !== prov.id))
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="ns-form-grid-2">
              <div className="ns-field">
                <label htmlFor={`prov-url-${prov.id}`}>Base URL</label>
                <input
                  id={`prov-url-${prov.id}`}
                  type="url"
                  className="ns-input"
                  value={prov.baseUrl}
                  onChange={(e) =>
                    setProviders((prev) =>
                      prev.map((p) =>
                        p.id === prov.id ? { ...p, baseUrl: e.target.value } : p
                      )
                    )
                  }
                />
              </div>
              <div className="ns-field">
                <label htmlFor={`prov-model-${prov.id}`}>Model</label>
                <input
                  id={`prov-model-${prov.id}`}
                  type="text"
                  className="ns-input"
                  value={prov.model}
                  onChange={(e) =>
                    setProviders((prev) =>
                      prev.map((p) => (p.id === prov.id ? { ...p, model: e.target.value } : p))
                    )
                  }
                />
              </div>
            </div>

            <div className="ns-field">
              <label htmlFor={`prov-key-${prov.id}`}>API Key</label>
              <div className="ns-password-wrap">
                <input
                  id={`prov-key-${prov.id}`}
                  type={isRevealed ? 'text' : 'password'}
                  className="ns-input"
                  value={prov.apiKey || ''}
                  placeholder="API key (optional for local endpoints)"
                  onChange={(e) =>
                    setProviders((prev) =>
                      prev.map((p) => (p.id === prov.id ? { ...p, apiKey: e.target.value } : p))
                    )
                  }
                />
                <button
                  type="button"
                  className="ns-eye-btn"
                  aria-label={isRevealed ? 'Hide API key' : 'Show API key'}
                  onClick={() => onToggleReveal(prov.id)}
                >
                  {isRevealed ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="button"
                className="ns-btn-outline-sm"
                onClick={() => onTestProvider(prov)}
              >
                <FlaskConical size={14} strokeWidth={2} aria-hidden="true" />
                <span>Test Connection</span>
              </button>
            </div>

            {status && (
              <div className={`ns-inline-msg is-${status.type}`}>
                {status.type === 'success' && <CircleCheck size={16} />}
                {status.type === 'error' && <CircleAlert size={16} />}
                <span>{status.text}</span>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

const STT_PRESETS = [
  {
    buttonLabel: '+ Groq Whisper',
    provider: {
      name: 'Groq Whisper Large-v3',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'whisper-large-v3',
      apiKey: ''
    }
  },
  {
    buttonLabel: '+ OpenAI Whisper',
    provider: {
      name: 'OpenAI Whisper-1',
      baseUrl: 'https://api.openai.com/v1',
      model: 'whisper-1',
      apiKey: ''
    }
  },
  {
    buttonLabel: '+ Local Whisper',
    provider: {
      name: 'Local Whisper',
      baseUrl: 'http://localhost:8000/v1',
      model: 'whisper-1',
      apiKey: 'local'
    }
  }
];

const TRANSLATION_PRESETS = [
  {
    buttonLabel: '+ Groq',
    provider: {
      name: 'Groq LPU (Llama 3.3)',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'llama-3.3-70b-versatile',
      apiKey: ''
    }
  },
  {
    buttonLabel: '+ top-tools-ai.com',
    provider: {
      name: 'top-tools-ai.com',
      baseUrl: 'https://top-tools-ai.com/api/v1',
      model: 'Top-Tools-Ai',
      apiKey: ''
    }
  },
  {
    buttonLabel: '+ OpenRouter',
    provider: {
      name: 'OpenRouter (DeepSeek)',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'deepseek/deepseek-chat',
      apiKey: ''
    }
  },
  {
    buttonLabel: '+ Local Ollama',
    provider: {
      name: 'Local Ollama',
      baseUrl: 'http://localhost:11434/v1',
      model: 'qwen2.5:7b',
      apiKey: 'ollama'
    }
  }
];

export default function SettingsModal({
  isOpen,
  onClose,
  transcriptionProviders,
  translationProviders,
  onSaveSettings,
  onResetDefaults
}) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  const [activeTab, setActiveTab] = useState('transcription');
  const [localStt, setLocalStt] = useState(transcriptionProviders);
  const [localTrans, setLocalTrans] = useState(translationProviders);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [provStatuses, setProvStatuses] = useState({});
  const [bannerMsg, setBannerMsg] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setLocalStt(transcriptionProviders);
    setLocalTrans(translationProviders);
  }, [transcriptionProviders, translationProviders, isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setBannerMsg(null);
      setProvStatuses({});
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const isOutsideDialog = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const toggleReveal = (id) => {
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleTestSttProvider = async (prov) => {
    const isLocal = /localhost|127\.0\.0\.1/i.test(prov.baseUrl || '');
    if (!prov.apiKey?.trim() && !isLocal) {
      setProvStatuses((prev) => ({
        ...prev,
        [prov.id]: { type: 'error', text: 'Please enter an API key to test.' }
      }));
      return;
    }
    setProvStatuses((prev) => ({
      ...prev,
      [prov.id]: { type: 'info', text: `Testing ${prov.model}...` }
    }));
    try {
      const res = await fetch('/api/test-transcription-api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseUrl: prov.baseUrl.trim(),
          model: prov.model.trim() || 'whisper-large-v3',
          apiKey: prov.apiKey,
          providerId: prov.id
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProvStatuses((prev) => ({
          ...prev,
          [prov.id]: { type: 'success', text: data.message || 'Connected successfully.' }
        }));
      } else {
        setProvStatuses((prev) => ({
          ...prev,
          [prov.id]: { type: 'error', text: data.error || 'Connection failed.' }
        }));
      }
    } catch (err) {
      setProvStatuses((prev) => ({
        ...prev,
        [prov.id]: { type: 'error', text: `Network error: ${err.message}` }
      }));
    }
  };

  const handleTestTransProvider = async (prov) => {
    const isLocal = /localhost|127\.0\.0\.1/i.test(prov.baseUrl || '');
    if (!prov.apiKey?.trim() && !isLocal) {
      setProvStatuses((prev) => ({
        ...prev,
        [prov.id]: { type: 'error', text: 'Please enter an API key to test.' }
      }));
      return;
    }
    setProvStatuses((prev) => ({
      ...prev,
      [prov.id]: { type: 'info', text: `Testing ${prov.model}...` }
    }));
    try {
      const res = await fetch('/api/test-custom-api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: prov.baseUrl,
          model: prov.model,
          apiKey: prov.apiKey || 'local',
          providerId: prov.id
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProvStatuses((prev) => ({
          ...prev,
          [prov.id]: { type: 'success', text: `Connected. Reply: "${data.reply}"` }
        }));
      } else {
        setProvStatuses((prev) => ({
          ...prev,
          [prov.id]: { type: 'error', text: data.error || 'Connection failed.' }
        }));
      }
    } catch (err) {
      setProvStatuses((prev) => ({
        ...prev,
        [prov.id]: { type: 'error', text: `Network error: ${err.message}` }
      }));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setBannerMsg(null);
    const cleanedStt = localStt.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Speech Provider #${idx + 1}`,
      baseUrl: p.baseUrl.trim() || 'https://api.groq.com/openai/v1',
      model: p.model.trim() || 'whisper-large-v3',
      apiKey: (p.apiKey || '').trim(),
      enabled: p.enabled !== false
    }));
    const cleanedTrans = localTrans.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Provider #${idx + 1}`,
      baseUrl: p.baseUrl.trim() || 'https://api.groq.com/openai/v1',
      model: p.model.trim() || 'qwen/qwen3.8-27b',
      apiKey: (p.apiKey || '').trim(),
      enabled: p.enabled !== false
    }));

    const result = await onSaveSettings(cleanedStt, cleanedTrans);
    setIsSaving(false);
    if (result.ok) {
      setBannerMsg({ type: 'success', text: 'Settings saved successfully.' });
      setTimeout(() => onClose(), 700);
    } else {
      setBannerMsg({ type: 'error', text: result.error || 'Failed to save settings.' });
    }
  };

  const enabledSttCount = localStt.filter((p) => p.enabled !== false).length;
  const enabledTransCount = localTrans.filter((p) => p.enabled !== false).length;

  return (
    <dialog
      ref={dialogRef}
      className="ns-dialog"
      aria-labelledby="settings-dialog-title"
      closedby="any"
      onClose={onClose}
      onPointerDown={(e) => {
        if (dialogRef.current && !('closedBy' in HTMLDialogElement.prototype)) {
          pressedOutsideRef.current = isOutsideDialog(e, dialogRef.current);
        }
      }}
      onPointerUp={(e) => {
        if (
          dialogRef.current &&
          !('closedBy' in HTMLDialogElement.prototype) &&
          pressedOutsideRef.current &&
          isOutsideDialog(e, dialogRef.current)
        ) {
          onClose();
        }
      }}
    >
      <div className="ns-dialog-header">
        <div>
          <h1 id="settings-dialog-title">AI Engine Settings</h1>
          <p>Configure speech-to-text and translation fallback chains, or disable any API temporarily.</p>
        </div>
        <button
          type="button"
          className="ns-icon-btn"
          aria-label="Close settings"
          onClick={onClose}
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="ns-dialog-tabs" role="tablist" aria-label="Settings sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'transcription'}
          className={`ns-tab-btn ${activeTab === 'transcription' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('transcription')}
        >
          <Mic size={16} strokeWidth={2} aria-hidden="true" />
          <span>Speech-to-Text ({enabledSttCount}/{localStt.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'translation'}
          className={`ns-tab-btn ${activeTab === 'translation' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('translation')}
        >
          <Globe2 size={16} strokeWidth={2} aria-hidden="true" />
          <span>Translation Chain ({enabledTransCount}/{localTrans.length})</span>
        </button>
      </div>

      <div className="ns-dialog-body">
        {activeTab === 'transcription' ? (
          <>
            <div className="ns-callout">
              <strong>Speech-to-Text Failover Chain:</strong> Enabled Whisper providers execute in
              priority order. If #1 is offline or hits a rate limit, NihonSub automatically fails
              over to #2, then #3.
            </div>

            <ProviderChainSection
              providers={localStt}
              setProviders={setLocalStt}
              presets={STT_PRESETS}
              defaultNewProvider={(len) => ({
                name: `Speech Provider #${len + 1}`,
                baseUrl: 'https://api.groq.com/openai/v1',
                model: 'whisper-large-v3',
                apiKey: ''
              })}
              onTestProvider={handleTestSttProvider}
              statuses={provStatuses}
              revealedKeys={revealedKeys}
              onToggleReveal={toggleReveal}
              onNotice={(text) => setBannerMsg({ type: 'info', text })}
            />
          </>
        ) : (
          <>
            <div className="ns-callout">
              <strong>Translation Failover Chain:</strong> Enabled providers execute in priority
              order. Toggle any provider off to keep its key saved without using it.
            </div>

            <ProviderChainSection
              providers={localTrans}
              setProviders={setLocalTrans}
              presets={TRANSLATION_PRESETS}
              defaultNewProvider={(len) => ({
                name: `Custom Provider #${len + 1}`,
                baseUrl: 'https://api.openai.com/v1',
                model: '',
                apiKey: ''
              })}
              onTestProvider={handleTestTransProvider}
              statuses={provStatuses}
              revealedKeys={revealedKeys}
              onToggleReveal={toggleReveal}
              onNotice={(text) => setBannerMsg({ type: 'info', text })}
            />
          </>
        )}

        {bannerMsg && (
          <div className={`ns-inline-msg is-${bannerMsg.type}`}>
            {bannerMsg.type === 'success' && <CircleCheck size={16} />}
            {bannerMsg.type === 'error' && <CircleAlert size={16} />}
            <span>{bannerMsg.text}</span>
          </div>
        )}
      </div>

      <div className="ns-dialog-footer">
        <button
          type="button"
          className="ns-btn-outline-sm"
          onClick={() => {
            onResetDefaults();
            setBannerMsg({ type: 'info', text: 'Reset to defaults. Click Save Settings to apply.' });
          }}
        >
          <RotateCcw size={15} strokeWidth={2} aria-hidden="true" />
          <span>Reset Defaults</span>
        </button>

        <div className="ns-ctrl-group">
          <button type="button" className="ns-btn-outline-sm" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="ns-choose-btn"
            disabled={isSaving}
            onClick={handleSave}
          >
            <Save size={16} strokeWidth={2} aria-hidden="true" />
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
