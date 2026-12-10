// frontend/src/components/AIExecutionModal.jsx
import { useState, useEffect } from "react";
import { axiosInstance } from "../lib/axios";

export default function AIExecutionModal({ isOpen, onClose, prompt }) {
  const [inputs, setInputs] = useState({});
  const [finalPrompt, setFinalPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [codeFiles, setCodeFiles] = useState([]);

  // Extract variables like {topic}, [language] inside prompt content
  useEffect(() => {
    if (prompt?.content) {
      const matches = prompt.content.match(/[\{\[](.*?)[\}\]]/g) || [];
      const initialInputs = {};
      matches.forEach((m) => {
        const cleanKey = m.replace(/[\{\}\[\]]/g, "");
        initialInputs[cleanKey] = "";
      });
      setInputs(initialInputs);
      setFinalPrompt(prompt.content);
    }
  }, [prompt]);

  // Extract Code Blocks & Filenames automatically when response updates
  useEffect(() => {
    if (!response) {
      setCodeFiles([]);
      return;
    }

    const regex = /```([a-zA-Z0-9_+#-]+)?\n([\s\S]*?)```/g;
    const extractedFiles = [];
    let match;
    let index = 1;

    while ((match = regex.exec(response)) !== null) {
      const language = match[1] || "txt";
      const codeContent = match[2];

      // Detect filename from first line comment (e.g. // filename: App.jsx or # filename: models.py)
      const firstLine = codeContent.split("\n")[0] || "";
      const filenameMatch = firstLine.match(
        /(?:\/\/|#|\/\*)\s*filename:\s*([\w.-]+)/i,
      );

      let filename = filenameMatch
        ? filenameMatch[1]
        : `code_file_${index}.${getExtension(language)}`;

      extractedFiles.push({
        id: index,
        filename,
        content: codeContent,
      });
      index++;
    }

    setCodeFiles(extractedFiles);
  }, [response]);

  // Helper function for extensions
  const getExtension = (lang) => {
    const map = {
      javascript: "js",
      js: "js",
      jsx: "jsx",
      typescript: "ts",
      ts: "ts",
      tsx: "tsx",
      python: "py",
      py: "py",
      html: "html",
      css: "css",
      json: "json",
      bash: "sh",
      sh: "sh",
    };
    return map[lang.toLowerCase()] || "txt";
  };

  // Client-Side Direct File Download (Claude Style)
  const handleDownloadFile = (filename, content) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Update final prompt in real-time as user fills variables
  const handleInputChange = (key, value) => {
    const updatedInputs = { ...inputs, [key]: value };
    setInputs(updatedInputs);

    let replacedText = prompt?.content || "";
    Object.keys(updatedInputs).forEach((k) => {
      const val = updatedInputs[k] || `[${k}]`;
      replacedText = replacedText
        .replaceAll(`{${k}}`, val)
        .replaceAll(`[${k}]`, val);
    });
    setFinalPrompt(replacedText);
  };

  const handleExecute = async () => {
    if (!finalPrompt.trim()) return;
    setLoading(true);
    setResponse("");

    try {
      const res = await axiosInstance.post("/prompts/execute", {
        promptText: finalPrompt,
        promptId: prompt._id,
        promptTitle: prompt.title,
        content: prompt.content,
        // variables: inputVariables,
      });

      if (res.data?.success) {
        setResponse(res.data.data);
      }
    } catch (err) {
      console.error("AI execution failed:", err);
      setResponse(
        "Failed to get response from Gemini AI. Please check server logs.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !prompt) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl text-slate-100">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              ✨ Execute Prompt with Gemini AI
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{prompt.title}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg px-2"
          >
            ✕
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Dynamic Inputs Section */}
          {Object.keys(inputs).length > 0 && (
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-800 space-y-3">
              <h3 className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                Fill Prompt Variables
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.keys(inputs).map((key) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-slate-300 mb-1 capitalize">
                      {key}
                    </label>
                    <input
                      type="text"
                      placeholder={`Enter ${key}...`}
                      value={inputs[key]}
                      onChange={(e) => handleInputChange(key, e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Final Generated Prompt Preview */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Final Prompt Sent to Gemini:
            </label>
            <textarea
              value={finalPrompt}
              onChange={(e) => setFinalPrompt(e.target.value)}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Execute Button */}
          <button
            onClick={handleExecute}
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium rounded-xl text-sm transition shadow-lg shadow-indigo-500/25 disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin text-sm">⏳</span> Generating Code
                & Files...
              </>
            ) : (
              <>⚡ Run via Gemini AI</>
            )}
          </button>

          {/* Downloadable Artifacts Toolbar (Claude AI Style) */}
          {codeFiles.length > 0 && (
            <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-3">
              <span className="text-xs font-semibold text-indigo-300 block mb-2">
                📦 Generated Downloadable Files ({codeFiles.length}):
              </span>
              <div className="flex flex-wrap gap-2">
                {codeFiles.map((file) => (
                  <button
                    key={file.id}
                    onClick={() =>
                      handleDownloadFile(file.filename, file.content)
                    }
                    className="px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-400/40 rounded-lg text-xs font-mono text-indigo-200 transition flex items-center gap-1.5"
                  >
                    📥 Download{" "}
                    <span className="font-bold text-white">
                      {file.filename}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Response Output Box */}
          {response && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-emerald-400">
                  🤖 Gemini Response:
                </span>
                <button
                  onClick={handleCopy}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-md text-[11px] text-slate-300 transition"
                >
                  {copied ? "Copied! ✓" : "Copy Output"}
                </button>
              </div>
              <div className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto font-sans">
                {response}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
