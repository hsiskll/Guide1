import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, Image as ImageIcon, Copy, Check, Trash2, Eye, RefreshCw, 
  Search, Plus, FileImage, ExternalLink, Info, Code, AlertCircle, X
} from 'lucide-react';
import { resolveImgSrc, handleImgError, fetchLiveFigures } from '../utils/markdown';

export interface FigureItem {
  filename: string;
  url: string;
  size?: number;
  mtime?: string | Date;
}

export default function FigureManagerTab() {
  const [figures, setFigures] = useState<FigureItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [previewFig, setPreviewFig] = useState<FigureItem | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Custom upload fields
  const [customName, setCustomName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [deleteConfirmFig, setDeleteConfirmFig] = useState<FigureItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchFigures = async () => {
    setLoading(true);
    try {
      fetchLiveFigures();
      const res = await fetch('/api/figures');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.figures)) {
          setFigures(data.figures);
        }
      }
    } catch (err) {
      console.error('Failed to fetch figures:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFigures();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!customName) {
        const cleanName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        setCustomName(cleanName.replace(/[^a-zA-Z0-9_\.\- ]/g, '_'));
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      if (!customName) {
        const cleanName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        setCustomName(cleanName.replace(/[^a-zA-Z0-9_\.\- ]/g, '_'));
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setStatusMsg(null);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Content = reader.result as string;
        const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.'));
        const fileTitle = customName.trim() ? `${customName.trim()}${ext}` : selectedFile.name;

        const res = await fetch('/api/figures', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: fileTitle,
            content: base64Content
          })
        });

        if (res.ok) {
          const data = await res.json();
          setStatusMsg({ type: 'success', text: `Figure "${data.filename}" saved to public/assets/figures/ successfully!` });
          setSelectedFile(null);
          setCustomName('');
          if (fileInputRef.current) fileInputRef.current.value = '';
          fetchFigures();
        } else {
          const err = await res.json().catch(() => ({}));
          setStatusMsg({ type: 'error', text: err.error || 'Failed to upload figure.' });
        }
        setUploading(false);
      };
      reader.readAsDataURL(selectedFile);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Upload failed' });
      setUploading(false);
    }
  };

  const handleDelete = async (filename: string) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/figures?filename=${encodeURIComponent(filename)}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setStatusMsg({ type: 'success', text: `Deleted ${filename}` });
        setFigures(prev => prev.filter(f => f.filename !== filename));
        setDeleteConfirmFig(null);
        fetchFigures();
      } else {
        const err = await res.json().catch(() => ({}));
        setStatusMsg({ type: 'error', text: err.error || `Failed to delete ${filename}` });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: 'Delete failed' });
    } finally {
      setDeleting(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTag(text);
    setTimeout(() => setCopiedTag(null), 2000);
  };

  const filteredFigures = figures.filter(f => 
    f.filename.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 font-sans">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-[var(--sur)] border border-[var(--bd)] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--gd)] mb-1">
            <ImageIcon className="w-4 h-4" />
            <span>Assets &amp; Media Manager</span>
          </div>
          <h1 className="text-2xl font-bold text-[var(--t1)] font-serif">
            Figure &amp; Diagram Manager
          </h1>
          <p className="text-sm text-[var(--t2)] mt-1 max-w-2xl">
            Upload and manage study figures in <code className="px-1.5 py-0.5 rounded bg-[var(--ra)] font-mono text-xs text-[var(--gd)]">public/assets/figures/</code>.
            Use these in chapter markdown with <code className="px-1.5 py-0.5 rounded bg-[var(--ra)] font-mono text-xs text-[var(--t1)]">![fig:filename|Caption]</code>.
          </p>
        </div>

        <button
          onClick={fetchFigures}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-[var(--ra)] text-[var(--t1)] hover:bg-[var(--bd)] transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Assets</span>
        </button>
      </div>

      {statusMsg && (
        <div className={`p-4 rounded-xl text-xs font-medium flex items-center justify-between ${
          statusMsg.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
            : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{statusMsg.text}</span>
          </div>
          <button onClick={() => setStatusMsg(null)} className="text-current opacity-70 hover:opacity-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload Zone */}
      <div className="p-6 rounded-2xl bg-[var(--sur)] border border-[var(--bd)] shadow-sm space-y-4">
        <h2 className="text-base font-bold text-[var(--t1)] flex items-center gap-2">
          <Upload className="w-4 h-4 text-[var(--gd)]" />
          <span>Add New Figure to Directory</span>
        </h2>

        <div 
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition cursor-pointer flex flex-col items-center justify-center ${
            dragActive 
              ? 'border-[var(--gd)] bg-[var(--gg)]' 
              : 'border-[var(--bd)] hover:border-[var(--gd)] bg-[var(--bg)]'
          }`}
        >
          <input 
            ref={fileInputRef} 
            type="file" 
            accept="image/*" 
            className="hidden" 
            onChange={handleFileSelect} 
          />

          <FileImage className="w-10 h-10 text-[var(--t3)] mb-2" />
          {selectedFile ? (
            <div>
              <p className="text-sm font-bold text-[var(--t1)]">{selectedFile.name}</p>
              <p className="text-xs text-[var(--t3)]">{(selectedFile.size / 1024).toFixed(1)} KB • Click to change</p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium text-[var(--t1)]">
                Drag and drop image here, or <span className="text-[var(--gd)] font-bold">browse</span>
              </p>
              <p className="text-xs text-[var(--t3)] mt-1">Supports PNG, SVG, JPG, WEBP, GIF</p>
            </div>
          )}
        </div>

        {selectedFile && (
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <div className="flex-1 w-full">
              <label className="text-xs font-bold text-[var(--t2)] block mb-1">
                Asset ID / Clean Filename (Optional):
              </label>
              <input 
                type="text" 
                value={customName} 
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. biome_distribution, ecotone, 1.3.1"
                className="w-full px-3 py-2 text-xs rounded-xl bg-[var(--bg)] border border-[var(--bd)] text-[var(--t1)] focus:outline-none focus:border-[var(--gd)]"
              />
            </div>

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="w-full sm:w-auto mt-auto px-6 py-2.5 text-xs font-bold rounded-xl bg-[var(--gd)] text-[var(--bg)] hover:opacity-90 transition cursor-pointer shadow-sm flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Save to public/assets/figures/</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Gallery Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--t1)] font-serif">
              Existing Figures ({filteredFigures.length})
            </h2>
            <p className="text-xs text-[var(--t3)]">
              All image files currently available in <code className="font-mono">/assets/figures/</code>
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[var(--t3)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search figures..." 
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-[var(--sur)] border border-[var(--bd)] text-[var(--t1)] focus:outline-none focus:border-[var(--gd)]"
            />
          </div>
        </div>

        {filteredFigures.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[var(--sur)] border border-[var(--bd)]">
            <ImageIcon className="w-12 h-12 text-[var(--t3)] mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium text-[var(--t2)]">No figures found.</p>
            <p className="text-xs text-[var(--t3)] mt-1">Upload an image above to populate your study figures library.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredFigures.map((fig) => {
              const cleanId = fig.filename.replace(/\.(png|jpg|jpeg|svg|webp|gif)$/i, '');
              const mdTag = `![fig:${cleanId}|${cleanId}]`;
              const isCopied = copiedTag === mdTag;

              return (
                <div 
                  key={fig.filename} 
                  className="rounded-xl bg-[var(--sur)] border border-[var(--bd)] overflow-hidden shadow-sm hover:border-[var(--gd)] transition flex flex-col group"
                >
                  <div className="h-40 bg-[var(--ra)] relative flex items-center justify-center p-2 overflow-hidden">
                    <img 
                      src={fig.url} 
                      alt={fig.filename}
                      loading="lazy"
                      onError={handleImgError}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-300"
                    />

                    <div className="absolute top-2 right-2 flex items-center gap-1">
                      <button
                        onClick={() => setPreviewFig(fig)}
                        title="Preview Figure"
                        className="p-1.5 rounded-lg bg-[var(--bg)]/90 backdrop-blur text-[var(--t1)] hover:bg-[var(--gd)] hover:text-[var(--bg)] transition shadow-sm cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => setDeleteConfirmFig(fig)}
                        title="Delete Figure"
                        className="p-1.5 rounded-lg bg-[var(--bg)]/90 backdrop-blur text-rose-600 hover:bg-rose-600 hover:text-white transition shadow-sm cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-[var(--t1)] truncate" title={fig.filename}>
                        {fig.filename}
                      </p>
                      <p className="text-[10px] text-[var(--t3)] font-mono">
                        {fig.size ? `${(fig.size / 1024).toFixed(1)} KB` : 'Local Asset'}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-1 border-t border-[var(--bd)]">
                      <button
                        onClick={() => copyToClipboard(mdTag, 'Tag')}
                        className="w-full py-1.5 px-2 text-[10px] font-bold rounded-lg bg-[var(--ra)] hover:bg-[var(--gg)] hover:text-[var(--gd)] text-[var(--t1)] transition cursor-pointer flex items-center justify-center gap-1.5 font-mono"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied Tag!</span>
                          </>
                        ) : (
                          <>
                            <Code className="w-3 h-3" />
                            <span>Copy Tag ({`![fig:${cleanId}]`})</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Syntax Guide Card */}
      <div className="p-6 rounded-2xl bg-[var(--sur)] border border-[var(--bd)] shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-[var(--t1)] flex items-center gap-2">
          <Info className="w-4 h-4 text-[var(--gd)]" />
          <span>Markdown Figure Embedding Cheatsheet</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--bd)] space-y-1">
            <span className="font-bold text-[var(--gd)] font-mono">Short Syntax:</span>
            <code className="block p-2 rounded bg-[var(--ra)] font-mono text-[var(--t1)]">
              ![fig:biome_distribution|Biome Chart]
            </code>
            <p className="text-[11px] text-[var(--t3)]">
              Automatically resolves filename <code className="font-mono">biome_distribution.png</code> or <code className="font-mono">.svg</code> inside <code className="font-mono">public/assets/figures/</code>.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--bd)] space-y-1">
            <span className="font-bold text-[var(--gd)] font-mono">Full Path Syntax:</span>
            <code className="block p-2 rounded bg-[var(--ra)] font-mono text-[var(--t1)]">
              ![Biome Chart](/assets/figures/biome_distribution.svg)
            </code>
            <p className="text-[11px] text-[var(--t3)]">
              Standard markdown image format pointing directly to the public assets directory.
            </p>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {previewFig && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--sur)] border border-[var(--bd)] rounded-2xl max-w-4xl w-full p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setPreviewFig(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-[var(--ra)] text-[var(--t1)] hover:bg-[var(--bd)] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-lg font-bold text-[var(--t1)] font-serif">{previewFig.filename}</h3>
              <p className="text-xs text-[var(--t3)] font-mono">{previewFig.url}</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[var(--bd)] flex items-center justify-center min-h-[300px]">
              <img 
                src={previewFig.url} 
                alt={previewFig.filename} 
                className="max-h-[60vh] max-w-full object-contain"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewFig(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-[var(--ra)] text-[var(--t1)] hover:bg-[var(--bd)] transition cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmFig && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--sur)] border border-[var(--bd)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-[var(--t1)] font-serif">Confirm Asset Deletion</h3>
            </div>

            <p className="text-xs text-[var(--t2)] leading-relaxed">
              Are you sure you want to permanently delete <code className="px-1.5 py-0.5 rounded bg-[var(--ra)] font-mono text-xs text-[var(--gd)] font-bold">{deleteConfirmFig.filename}</code> from <code className="font-mono text-xs">public/assets/figures/</code>?
            </p>

            <div className="p-3 rounded-xl bg-[var(--ra)] border border-[var(--bd)] flex items-center gap-3">
              <img 
                src={deleteConfirmFig.url} 
                alt={deleteConfirmFig.filename} 
                className="w-12 h-12 object-contain bg-white rounded-lg border border-[var(--bd)] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[var(--t1)] truncate">{deleteConfirmFig.filename}</p>
                <p className="text-[10px] text-[var(--t3)] font-mono">{deleteConfirmFig.size ? `${(deleteConfirmFig.size / 1024).toFixed(1)} KB` : ''}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--bd)]">
              <button
                onClick={() => setDeleteConfirmFig(null)}
                disabled={deleting}
                className="px-4 py-2 text-xs font-medium rounded-xl text-[var(--t2)] hover:text-[var(--t1)] hover:bg-[var(--ra)] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmFig.filename)}
                disabled={deleting}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 transition cursor-pointer flex items-center gap-2 shadow-sm"
              >
                {deleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>{deleting ? 'Deleting...' : 'Permanently Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
