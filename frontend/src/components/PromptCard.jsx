import { useState } from "react";
import { fillTemplate } from "../utils/extractVariables";

export default function PromptCard({prompt, onEdit, onDelete, onToggleFavorite,onTogglePublic,onExecute}){
  const [copied, setCopied] = useState(false);
  const [showVariableRunner, setShowVariableRunner] = useState(false);
  const [variableInputs, setVariableInputs] = useState({});

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(()=> setCopied(false), 2000);
  }


  const handleVariableChange = (varName, value) => {
    setVariableInputs((prev) => ({...prev, [varName]: value}));
  };
  const finalPromptText = fillTemplate(prompt.content, variableInputs);

  return(
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl p-5 shadow-lg flex flex-col justify-between transition-all hover:border-slate-600 hover:shadow-indigo-500/5">
      {/* Header */}
      <div>
        <div className="flex justify-between items-start gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {prompt.category || 'General'}
            </span>
            {prompt.variables?.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {prompt.variables.length} var{prompt.variables.length > 1 ? 's' : ''}
              </span>
            )}
            {/* Public/Private Toggle Button */}
            <button
              onClick={() => onTogglePublic(prompt._id)}
              className={`text-[10px] font-medium px-2 py-0.5 rounded-md border transition ${
                prompt.isPublic
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                  : "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
              }`}
              title="Click to toggle public status"
            >
              {prompt.isPublic ? "🌐 Public" : "🔒 Private"}
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onToggleFavorite(prompt._id)}
              title={prompt.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-700/50 transition"
            >
              {prompt.isFavorite ? '★' : '☆'}
            </button>
            <button
              onClick={() => onEdit(prompt)}
              title="Edit prompt"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition text-sm"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(prompt._id)}
              title="Delete prompt"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-700/50 transition text-sm"
            >
              Delete
            </button>
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-100 mb-1">{prompt.title}</h3>
        {prompt.description && (
          <p className="text-slate-400 text-xs mb-3 line-clamp-2">{prompt.description}</p>
        )}

        {/* Content Box */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 my-3 font-mono text-xs text-slate-300 max-h-36 overflow-y-auto whitespace-pre-wrap">
          {prompt.content}
        </div>

        {/* Tags */}
        {prompt.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {prompt.tags.map((tag) => (
              <span key={tag} className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Interactive Variable Drawer Toggle */}
        {prompt.variables?.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-700/60">
            <button
              onClick={() => setShowVariableRunner(!showVariableRunner)}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              {showVariableRunner ? '▲ Hide Variable Inputs' : '▼ Fill Variables & Copy'}
            </button>

            {showVariableRunner && (
              <div className="mt-3 space-y-2 bg-slate-900/80 p-3 rounded-lg border border-slate-700/50">
                {prompt.variables.map((v) => (
                  <div key={v}>
                    <label className="block text-[11px] font-mono text-indigo-300 mb-1">
                      {v}
                    </label>
                    <input
                      type="text"
                      placeholder={`Enter value for ${v}...`}
                      value={variableInputs[v] || ''}
                      onChange={(e) => handleVariableChange(v, e.target.value)}
                      className="w-full px-2.5 py-1 bg-slate-950 border border-slate-700 rounded text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Copy Action */}
        {/* Action Buttons */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800">
        {/* ⚡ Run AI Button */}
        <button
          onClick={() => onExecute(prompt)}
          className="px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-medium transition flex items-center gap-1.5"
        >
          ⚡ Run AI
        </button>
        <span className="text-[11px] text-slate-500">
          {new Date(prompt.createdAt).toLocaleDateString()}
        </span>

        <button
          onClick={() => handleCopy(showVariableRunner ? finalPromptText : prompt.content)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
            copied
              ? 'bg-emerald-600 text-white'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          {copied ? '✓ Copied!' : showVariableRunner ? 'Copy Formatted' : 'Quick Copy'}
        </button>
      </div>
    </div>
  )
}