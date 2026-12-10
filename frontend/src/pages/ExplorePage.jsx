// frontend/src/pages/ExplorePage.jsx
import { useState, useEffect } from "react";
import { axiosInstance } from "../lib/axios";
import AIExecutionModal from "../components/AIExecutionModal";

export default function ExplorePage() {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [executingPrompt, setExecutingPrompt] = useState(null);

  const categories = ["All", "General", "Coding", "Marketing", "Writing", "Productivity"];

  const fetchPublicPrompts = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `/prompts/public?search=${search}&category=${category}`
      );
      if (res.data.success) {
        setPrompts(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load community prompts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicPrompts();
  }, [search, category]);

  const handleFork = async (id) => {
    try {
      const res = await axiosInstance.post(`/prompts/${id}/fork`);
      if (res.data.success) {
        alert("Prompt successfully forked to your Vault!");
        fetchPublicPrompts();
      }
    } catch (err) {
      console.error("Fork error:", err);
    }
  };

  const handleUpvote = async (id) => {
    try {
      await axiosInstance.post(`/prompts/${id}/upvote`);
      fetchPublicPrompts();
    } catch (err) {
      console.error("Upvote error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">🌐 Community Prompt Marketplace</h1>
        <p className="text-slate-400 text-sm">
          Discover, run, and fork high-performing AI prompts crafted by top engineers.
        </p>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-4 mt-6 items-center justify-between">
          <input
            type="text"
            placeholder="Search community prompts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />

          <div className="flex gap-2 overflow-x-auto w-full sm:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  category === cat
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-900 text-slate-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <p className="text-center text-slate-500 py-12">Loading Marketplace...</p>
        ) : prompts.length === 0 ? (
          <div className="text-center text-slate-500 py-12 bg-slate-900/40 rounded-2xl border border-slate-800">
            No public prompts found matching your query.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {prompts.map((p) => (
              <div
                key={p._id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                      {p.category}
                    </span>
                    <span className="text-xs text-slate-500">
                      by {p.userId?.name || "Anonymous"}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-100 text-base mb-1">{p.title}</h3>
                  <p className="text-xs text-slate-400 mb-3 line-clamp-2">{p.description}</p>

                  <div className="bg-slate-950 p-2.5 rounded-lg text-xs font-mono text-slate-400 line-clamp-3 mb-4">
                    {p.content}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <button
                      onClick={() => handleUpvote(p._id)}
                      className="hover:text-indigo-400 transition flex items-center gap-1"
                    >
                      👍 {p.upvotes?.length || 0}
                    </button>
                    <span>🍴 {p.forksCount || 0} forks</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleFork(p._id)}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg transition"
                    >
                      🍴 Fork
                    </button>
                    <button
                      onClick={() => setExecutingPrompt(p)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg transition"
                    >
                      ⚡ Run
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Modal */}
      <AIExecutionModal
        isOpen={!!executingPrompt}
        onClose={() => setExecutingPrompt(null)}
        prompt={executingPrompt}
      />
    </div>
  );
}