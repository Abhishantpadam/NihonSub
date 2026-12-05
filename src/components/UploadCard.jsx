import React, { useRef, useState } from 'react';
import {
  CloudUpload,
  Folder,
  FileVideo,
  X,
  CircleCheck,
  CircleAlert,
  LoaderCircle
} from 'lucide-react';
import LanguageDropdown from './LanguageDropdown.jsx';
import GenerateButton from './GenerateButton.jsx';

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function UploadCard({
  selectedFile,
  onSelectFile,
  onClearFile,
  languageKey,
  onLanguageChange,
  onGenerate,
  pipelineState,
  onOpenSettings
}) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef(null);

  const isProcessing = pipelineState.status === 'processing';

  const handlePickedFile = (file) => {
    if (!file) return;
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mkv|webm|mov|avi)$/i.test(file.name);
    if (!isVideo) {
      setFileError('Please choose a valid video file (MP4, MKV, WebM, MOV, or AVI).');
      return;
    }
    setFileError('');
    onSelectFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (isProcessing) return;
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      handlePickedFile(files[0]);
    }
  };

  const triggerBrowse = () => {
    if (isProcessing) return;
    fileInputRef.current?.click();
  };

  const showStatusArea =
    Boolean(fileError) ||
    pipelineState.status === 'processing' ||
    pipelineState.status === 'success' ||
    pipelineState.status === 'error';

  return (
    <section className="ns-upload-card" aria-label="Video upload and subtitle generation">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/x-matroska,video/webm,video/quicktime,video/x-msvideo,.mkv,.mov,.avi,.mp4,.webm"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handlePickedFile(file);
        }}
      />

      <div
        className={`ns-dropzone ${isDragActive ? 'is-drag-active' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Upload or drop a Japanese video"
        onClick={(e) => {
          if (e.target.closest('button')) return;
          triggerBrowse();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerBrowse();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isProcessing) setIsDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isProcessing) setIsDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragActive(false);
        }}
        onDrop={handleDrop}
      >
        <svg
          className="ns-dropzone-waves"
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 110 C 180 55, 360 140, 560 95 C 760 50, 960 125, 1200 72 L 1200 180 L 0 180 Z"
            fill="#F4EDFF"
            fillOpacity="0.65"
          />
          <path
            d="M0 132 C 230 92, 430 155, 690 110 C 900 74, 1060 135, 1200 104 L 1200 180 L 0 180 Z"
            fill="#EDE3FF"
            fillOpacity="0.55"
          />
        </svg>

        <div className="ns-dropzone-content">
          <div className="ns-dropzone-icon-wrap" aria-hidden="true">
            <svg
              className="ns-dropzone-cloud-halo"
              viewBox="0 0 110 76"
              fill="none"
            >
              <path
                d="M27 64C15.4 64 6 54.6 6 43C6 32.8 13.3 24.3 23 22.4C26.7 10.6 37.7 2 50.8 2C66.2 2 78.8 14 79.8 29.1C80.5 29 81.2 29 82 29C94.7 29 105 39.3 105 52C105 64.7 94.7 64 82 64H27Z"
                fill="#F0E6FF"
              />
            </svg>
            <CloudUpload size={42} strokeWidth={1.75} className="ns-dropzone-cloud-icon" />
          </div>

          <h2 className="ns-dropzone-title">Upload or Drop a Japanese Video</h2>
          <p className="ns-dropzone-helper">
            Supports MP4, MKV, WebM, MOV, AVI (up to 2GB)
          </p>

          <button
            type="button"
            className="ns-choose-btn"
            disabled={isProcessing}
            onClick={triggerBrowse}
          >
            <Folder size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>Choose Video</span>
          </button>

          {selectedFile && (
            <div className="ns-selected-file">
              <span className="ns-selected-file-icon" aria-hidden="true">
                <FileVideo size={18} strokeWidth={1.9} />
              </span>
              <div className="ns-selected-file-meta">
                <span className="ns-selected-file-name" title={selectedFile.name}>
                  {selectedFile.name}
                </span>
                <span className="ns-selected-file-size">{formatBytes(selectedFile.size)}</span>
              </div>
              {!isProcessing && (
                <button
                  type="button"
                  className="ns-file-remove-btn"
                  aria-label="Remove selected video"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (fileInputRef.current) fileInputRef.current.value = '';
                    setFileError('');
                    onClearFile();
                  }}
                >
                  <X size={16} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {showStatusArea && (
        <div className="ns-status-area" role="status" aria-live="polite">
          {fileError ? (
            <div className="ns-inline-msg is-error">
              <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          ) : (
            <>
              <div className="ns-status-header">
                <span
                  className={`ns-status-title ${
                    pipelineState.status === 'error'
                      ? 'is-error'
                      : pipelineState.status === 'success'
                        ? 'is-success'
                        : ''
                  }`}
                >
                  {pipelineState.status === 'processing' && (
                    <LoaderCircle size={18} strokeWidth={2} className="ns-spin" aria-hidden="true" />
                  )}
                  {pipelineState.status === 'success' && (
                    <CircleCheck size={18} strokeWidth={2} aria-hidden="true" />
                  )}
                  {pipelineState.status === 'error' && (
                    <CircleAlert size={18} strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{pipelineState.message}</span>
                </span>

                {pipelineState.status === 'processing' && (
                  <span className="ns-status-percent">{pipelineState.percent}%</span>
                )}
              </div>

              {pipelineState.status === 'processing' && (
                <div className="ns-progress-track">
                  <div
                    className="ns-progress-fill"
                    style={{ width: `${pipelineState.percent}%` }}
                  />
                </div>
              )}

              {pipelineState.status === 'error' &&
                pipelineState.message.toLowerCase().includes('api key') && (
                  <div>
                    <button
                      type="button"
                      className="ns-btn-outline-sm"
                      onClick={onOpenSettings}
                    >
                      Open Settings to configure API key
                    </button>
                  </div>
                )}

              {pipelineState.logs.length > 0 && (
                <div className="ns-status-log">
                  {pipelineState.logs.slice(-8).map((entry) => (
                    <div
                      key={entry.id}
                      className={`ns-log-line ${
                        entry.type === 'error'
                          ? 'is-error'
                          : entry.type === 'success'
                            ? 'is-success'
                            : ''
                      }`}
                    >
                      [{entry.timestamp}] {entry.message}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      <div className="ns-controls-row">
        <LanguageDropdown
          value={languageKey}
          onChange={onLanguageChange}
          disabled={isProcessing}
        />

        <GenerateButton
          disabled={!selectedFile}
          isProcessing={isProcessing}
          onClick={onGenerate}
        />
      </div>
    </section>
  );
}
