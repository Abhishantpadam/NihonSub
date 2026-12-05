import React, { useEffect, useState } from 'react';
import { Folder, Play, Trash2, LoaderCircle, RefreshCw, CheckSquare, Square } from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return 'Subtitle files only';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function Projects({ onOpenProject, onGoToSubtitler }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState('');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [error, setError] = useState('');

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load projects.');
      setProjects(data.projects || []);
      setSelectedIds(new Set());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleOpen = async (jobId) => {
    setOpeningId(jobId);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(jobId)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to open project.');
      onOpenProject(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setOpeningId('');
    }
  };

  const handleDelete = async (jobId) => {
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(jobId)}`, { method: 'DELETE' });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.jobId !== jobId));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(jobId);
          return next;
        });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleSelect = (jobId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) next.delete(jobId);
      else next.add(jobId);
      return next;
    });
  };

  const allSelected = projects.length > 0 && selectedIds.size === projects.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(projects.map((p) => p.jobId)));
    }
  };

  const handleDeleteSelected = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setIsBulkDeleting(true);
    try {
      await Promise.all(
        ids.map((id) =>
          fetch(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' })
        )
      );
      setProjects((prev) => prev.filter((p) => !selectedIds.has(p.jobId)));
      setSelectedIds(new Set());
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBulkDeleting(false);
    }
  };

  return (
    <div className="ns-page-container">
      <div className="ns-page-header">
        <div>
          <h1 className="ns-page-title">Saved Projects</h1>
          <p className="ns-page-subtitle">
            Reopen previously transcribed videos and generated subtitle tracks.
          </p>
        </div>

        <div className="ns-ctrl-group">
          {projects.length > 0 && (
            <button type="button" className="ns-btn-outline-sm" onClick={toggleSelectAll}>
              {allSelected ? (
                <CheckSquare size={15} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Square size={15} strokeWidth={2} aria-hidden="true" />
              )}
              <span>{allSelected ? 'Clear Selection' : 'Select All'}</span>
            </button>
          )}

          {selectedIds.size > 0 && (
            <button
              type="button"
              className="ns-btn-danger-sm"
              disabled={isBulkDeleting}
              onClick={handleDeleteSelected}
            >
              {isBulkDeleting ? (
                <LoaderCircle size={15} strokeWidth={2} className="ns-spin" aria-hidden="true" />
              ) : (
                <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
              )}
              <span>Delete Selected ({selectedIds.size})</span>
            </button>
          )}

          <button type="button" className="ns-btn-outline-sm" onClick={loadProjects}>
            <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="ns-inline-msg is-error" style={{ marginBottom: 16 }}>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="ns-card-surface ns-empty-panel">
          <LoaderCircle size={26} strokeWidth={2} className="ns-spin" aria-hidden="true" />
          <p className="ns-page-subtitle">Loading saved projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="ns-card-surface ns-empty-panel">
          <div className="ns-empty-icon" aria-hidden="true">
            <Folder size={26} strokeWidth={1.8} />
          </div>
          <h2 className="ns-page-title" style={{ fontSize: '1.25rem' }}>No Saved Projects</h2>
          <p className="ns-page-subtitle">
            Upload a Japanese video in Subtitler to create your first project.
          </p>
          <button type="button" className="ns-choose-btn" onClick={onGoToSubtitler}>
            <Play size={16} strokeWidth={2} aria-hidden="true" />
            <span>Go to Subtitler</span>
          </button>
        </div>
      ) : (
        <div className="ns-projects-grid">
          {projects.map((proj) => {
            const isSelected = selectedIds.has(proj.jobId);
            return (
              <article
                key={proj.jobId}
                className={`ns-card-surface ns-project-card ${isSelected ? 'is-selected' : ''}`}
              >
                <div className="ns-project-top">
                  <div style={{ minWidth: 0 }}>
                    <h2 className="ns-project-title">
                      {proj.videoFileName || proj.jobId}
                    </h2>
                    <p className="ns-project-meta" style={{ margin: '4px 0 0' }}>
                      {formatBytes(proj.sizeBytes)} · {new Date(proj.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    className={`ns-project-checkbox ${isSelected ? 'is-checked' : ''}`}
                    aria-label={isSelected ? `Deselect ${proj.jobId}` : `Select ${proj.jobId}`}
                    aria-pressed={isSelected}
                    onClick={() => toggleSelect(proj.jobId)}
                  >
                    {isSelected ? (
                      <CheckSquare size={18} strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Square size={18} strokeWidth={1.8} aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="ns-track-badges">
                  {proj.languages.map((lang) => (
                    <span key={lang} className="ns-track-badge">
                      {lang.toUpperCase()}
                    </span>
                  ))}
                </div>

                <div className="ns-project-actions">
                  <button
                    type="button"
                    className="ns-choose-btn"
                    style={{ minHeight: 38, padding: '0 16px', fontSize: '0.875rem' }}
                    disabled={openingId === proj.jobId}
                    onClick={() => handleOpen(proj.jobId)}
                  >
                    {openingId === proj.jobId ? (
                      <LoaderCircle size={15} strokeWidth={2} className="ns-spin" aria-hidden="true" />
                    ) : (
                      <Play size={15} strokeWidth={2} aria-hidden="true" />
                    )}
                    <span>Open in Player</span>
                  </button>

                  <button
                    type="button"
                    className="ns-btn-outline-sm"
                    aria-label={`Delete ${proj.jobId}`}
                    onClick={() => handleDelete(proj.jobId)}
                  >
                    <Trash2 size={15} strokeWidth={2} aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
