import { useState } from "react";
import { parseImportJSON } from "../utils/backupService";
import { axiosInstance } from "../lib/axios";

export default function ImportModal({ isOpen, onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [parsedPrompts, setParsedPrompts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError("");

    try {
      const prompts = await parseImportJSON(selectedFile);
      setParsedPrompts(prompts);
    } catch (err) {
      setError(err.message);
      setParsedPrompts([]);
    }
  };

  const handleImportSubmit = async () => {
    if (parsedPrompts.length === 0) return;

    setLoading(true);
    setError("");

    try {
      // bulk post or individual creation promises
      await Promise.all(
        parsedPrompts.map((prompt) =>
          axiosInstance.post("/prompts", {
            title: prompt.title,
            description: prompt.description || "",
            category: prompt.category || "General",
            tags: prompt.tags || [],
            content: prompt.content,
            isFavorite: prompt.isFavorite || false,
          }),
        ),
      );

      onSuccess();
      handleClose();
    } catch (err) {
      setError("Failed to import prompts to database.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setParsedPrompts([]);
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-white">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-700 flex justify-between items-center">
          <h2 className="text-lg font-bold">Import Backup File</h2>
          <button onClick={handleClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-400 rounded-lg text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Select Prompt Vault JSON File
            </label>
            <input
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
            />
          </div>

          {parsedPrompts.length > 0 && (
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 text-xs text-slate-300">
              <span className="text-emerald-400 font-semibold">✓ Found {parsedPrompts.length} valid prompt(s):</span>
              <ul className="mt-2 max-h-32 overflow-y-auto space-y-1 font-mono text-[11px] text-slate-400">
                {parsedPrompts.map((p, idx) => (
                  <li key={idx} className="truncate">• {p.title}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 bg-slate-800/80 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImportSubmit}
            disabled={parsedPrompts.length === 0 || loading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium disabled:opacity-50"
          >
            {loading ? 'Importing...' : `Import ${parsedPrompts.length} Prompts`}
          </button>
        </div>

      </div>
    </div>
  )

}
