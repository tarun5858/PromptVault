import { useState, useEffect, useMemo } from "react";
import { axiosInstance } from "../lib/axios";
import { extractVariables, fillTemplate } from "../utils/extractVariables";

export default function PromptModal({
  isOpen,
  onClose,
  onSuccess,
  initialData = null,
}) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
    tags: "",
    content: "",
  });

  const [loading, setLoading] = useState(false);
  const [testVariableValues, setTestVariableValues] = useState({});
  const [activeTab, setActiveTab] = useState("editor"); // 'editor' | 'test
  const [error, setError] = useState("");

  const [content, setContent] = useState("");
  const [variables, setVariables] = useState([]);
  const [variablesMap, setVariablesMap] = useState({});

  // Extract variables dynamically as the user types prompt content
  const detectedVariables = useMemo(() => {
    return extractVariables(formData.content);
  }, [formData.content]);

  // sync modal form state when opened or editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        description: initialData.description || "",
        content: initialData.content || initialData.template || "",
        category: initialData.category || "General",
        tool: initialData.tool || "ChatGPT",
        tags: Array.isArray(initialData.tags) ? initialData.tags.join(", ") : initialData.tags || "",
      });
    } else {
      setFormData({
        title: "",
        description: "",
        content: "",
        category: "General",
        tool: "ChatGPT",
        tags: "",
      });
    }
  }, [initialData, isOpen]);

  // Whenever content changes, automatically extract variables
  useEffect(() => {
    const detectedVars = extractVariables(content);
    setVariables(detectedVars);

    // Preserve existing user inputs while adding newly detected variables
    setVariablesMap((prev) => {
      const updatedMap = { ...prev };
      detectedVars.forEach((v) => {
        if (updatedMap[v] === undefined) {
          updatedMap[v] = "";
        }
      });
      return updatedMap;
    });
  }, [content]);

    if (!isOpen) return null;

    // Extract variables dynamically inside {{variable}} brackets
  const detectedVars = Array.from(
    new Set((formData.content.match(/\{\{([^}]+)\}\}/g) || []).map((v) => v.replace(/[{}]/g, "").trim()))
  );

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleVariableTestChange = (varName, value) => {
    setTestVariableValues((prev) => ({ ...prev, [varName]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Title and prompt content are required");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        tags: formData.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (initialData?._id) {
        // Edit mode
        await axiosInstance.put(`/prompts${initialData._id}`, payload);
      } else {
        // Create mode
        await axiosInstance.post("/prompts", payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save prompt");
    } finally {
      setLoading(false);
    }
  };

  const filledPromptPreview = fillTemplate(
    formData.content,
    testVariableValues,
  );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-white">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-800/80">
          <div>
            <h2 className="text-xl font-bold text-slate-100">
              {initialData ? "Edit Prompt" : "Create New Prompt"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Use{" "}
              <code className="text-indigo-400 font-mono">
                {"{{variable}}"}
              </code>{" "}
              tags to insert dynamic inputs.
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-700/50 transition"
          >
            ✕
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-700 px-6 bg-slate-900/50">
          <button
            onClick={() => setActiveTab("editor")}
            className={`py-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === "editor"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            Prompt Template
          </button>
          <button
            onClick={() => setActiveTab("test")}
            className={`py-3 px-4 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === "test"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            Test Live Variables
            {detectedVariables.length > 0 && (
              <span className="bg-indigo-500/20 text-indigo-300 text-xs px-2 py-0.5 rounded-full border border-indigo-500/30">
                {detectedVariables.length}
              </span>
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-400 rounded-lg text-sm">
              {error}
            </div>
          )}

          {activeTab === "editor" ? (
            <form
              id="prompt-form"
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. SEO Blog Post Generator"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="General">General</option>
                    <option value="Coding">Coding</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Writing">Writing</option>
                    <option value="Productivity">Productivity</option>
                  </select>
                </div>

<div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Tool</label>
              <select
                value={formData.tool}
                onChange={(e) => setFormData({ ...formData, tool: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="ChatGPT">ChatGPT</option>
                <option value="Claude">Claude</option>
                <option value="Midjourney">Midjourney</option>
                <option value="Gemini">Gemini</option>
              </select>
           
          </div>
                

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    name="tags"
                    placeholder="e.g. react, tailwind, node"
                    value={formData.tags}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Description
                </label>
                <input
                  type="text"
                  name="description"
                  placeholder="Briefly describe what this prompt does..."
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Prompt Content *
                </label>
                <textarea
                  name="content"
                  required
                  rows={6}
                  placeholder="Write a blog post about {{topic}} in a {{tone}} tone. Target audience: {{audience}}."
                  value={formData.content}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Detected Variables Badge Preview */}
              {detectedVariables.length > 0 && (
                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/80">
                  <span className="text-xs text-slate-400 block mb-2 font-medium">
                    Auto-detected Variables:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {detectedVariables.map((v) => (
                      <span
                        key={v}
                        className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono rounded-md"
                      >
                        {"{{"}
                        {v}
                        {"}}"}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </form>
          ) : (
            /* Test Live Variables Tab */
            <div className="space-y-5">
              {detectedVariables.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  No <code className="text-indigo-400">{"{{variables}}"}</code>{" "}
                  detected yet. Add placeholders in the template tab to test
                  live dynamic inputs.
                </div>
              ) : (
                <>
                  <div className="space-y-3 bg-slate-900/50 p-4 rounded-xl border border-slate-700/80">
                    <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Fill Input Values:
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {detectedVariables.map((v) => (
                        <div key={v}>
                          <label className="block text-xs font-mono text-indigo-300 mb-1">
                            {v}
                          </label>
                          <input
                            type="text"
                            placeholder={`Value for ${v}...`}
                            value={testVariableValues[v] || ""}
                            onChange={(e) =>
                              handleVariableTestChange(v, e.target.value)
                            }
                            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-md text-sm text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Generated Prompt Output:
                    </h3>
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-sm text-indigo-200 whitespace-pre-wrap">
                      {filledPromptPreview}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-700 bg-slate-800/80 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm font-medium transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="prompt-form"
            disabled={loading}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition disabled:opacity-50"
          >
            {loading
              ? "Saving..."
              : initialData
                ? "Update Prompt"
                : "Create Prompt"}
          </button>
        </div>
      </div>
    </div>
  );
}
