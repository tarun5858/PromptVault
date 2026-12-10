import { useState, useEffect, useCallback } from "react";
import { axiosInstance } from "../lib/axios";
import PromptCard from "../components/PromptCard";
import PromptModal from "../components/PromptModal";
import { exportPromptsToJSON } from "../utils/backupService";
import ImportModal from "../components/ImportModal";
import AIExecutionModal from "../components/AIExecutionModal";
import ExplorePage from "./ExplorePage";
const CATEGORIES = [
  "All",
  "General",
  "Coding",
  "Marketing",
  "Writing",
  "Productivity",
];

const TOOLS = ["All", "ChatGPT", "Claude", "Midjourney", "Gemini"];

export default function Dashboard() {
  const [prompts, setPrompts] = useState([]);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Search & Filter States
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTool, setSelectedTool] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [executingPrompt, setExecutingPrompt] = useState(null);

  // Pagination States
  const [page, setPage] = useState(1);
  const [limit] = useState(9);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(null);

  // API Call function to fetch prompts based on active filters
  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        sortBy,
      };

      if (search.trim()) params.q = search.trim();
      if (selectedCategory !== "All") params.category = selectedCategory;
      if (selectedTool !== "All") params.tool = selectedTool;
      if (onlyFavorites) params.isFavorite = "true";

      // Hitting the search endpoint with dynamic params
      const res = await axiosInstance.get("search", { params });

      if (res.data && res.data.success) {
        setPrompts(res.data.data || []);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      } else if (Array.isArray(res.data)) {
        setPrompts(res.data);
      } else if (res.data.prompts) {
        setPrompts(res.data.prompts);
      } else {
        setPrompts([]);
      }
    } catch (err) {
      console.error("Failed to fetch prompts:", err);
      setPrompts([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, selectedTool, sortBy, onlyFavorites, page, limit]);

  // Trigger search on state updates with slight debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPrompts();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchPrompts]);

  // Filter Event Handlers
  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  const handleToolChange = (tool) => {
    setSelectedTool(tool);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleToggleFavoritesFilter = () => {
    setOnlyFavorites((prev) => !prev);
    setPage(1);
  };

  const handleToggleFavorite = async (id) => {
    try {
      await axiosInstance.patch(`/prompts/${id}/favorite`);
      fetchPrompts();
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this prompt?")) return;
    try {
      await axiosInstance.delete(`/prompts/${id}`);
      fetchPrompts();
    } catch (err) {
      console.error("Failed to delete prompt:", err);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingPrompt(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (prompt) => {
    setEditingPrompt(prompt);
    setIsModalOpen(true);
  };

  // Toggle Public/Private Handler
  const handleTogglePublic = async (id) => {
    try {
      const res = await axiosInstance.patch(`/prompts/${id}/toggle-public`);
      if (res.data.success) {
        setPrompts((prev) =>
          prev.map((p) => (p._id === id ? { ...p, isPublic: !p.isPublic } : p))
        );
      }
    } catch (err) {
      console.error("Failed to toggle public status:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white text-left">
              Prompt Vault
            </h1>
            <p className="text-slate-400 text-xs md:text-sm mt-1 text-left">
              {/* Manage, search, and dynamically execute your prompt collection. */}
              PromptVault resolves the issue of prompt fragmentation for AI power users. Instead of losing high-performing prompts in chat histories or raw text files, PromptVault gives users a dedicated dashboard with full text search, category filtering, dynamic variable substitution (like name), and a complete JSON export/import backup engine for cross-platform portability.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => exportPromptsToJSON(prompts)}
              disabled={prompts.length === 0}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-medium transition disabled:opacity-50 flex items-center gap-1.5"
            >
              📥 Export JSON
            </button>

            <button
              onClick={() => setIsImportOpen(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-medium transition flex items-center gap-1.5"
            >
              📤 Import Backup
            </button>
            <button
              onClick={handleOpenCreateModal}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-sm shadow-lg shadow-indigo-500/20 transition"
            >
              + Create Prompt
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
          {/* Search Bar */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search prompts by title, content, description..."
              value={search}
              onChange={handleSearchChange}
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
            />
            <span className="absolute left-3 top-2.5 text-slate-500 text-sm">
              🔍
            </span>
          </div>

          {/* Tools & Sorting Dropdowns */}
          <div className="flex items-center gap-2">
            <select
              value={selectedTool}
              onChange={(e) => handleToolChange(e.target.value)}
              className="bg-slate-900 text-slate-300 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
            >
              {TOOLS.map((t) => (
                <option key={t} value={t}>
                  {t === "All" ? "All Tools" : t}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={handleSortChange}
              className="bg-slate-900 text-slate-300 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="latest">Latest</option>
              <option value="mostCopied">Most Copied</option>
              <option value="mostLiked">Most Liked</option>
            </select>
          </div>

          {/* Category Tabs & Favorites */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 overflow-x-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition whitespace-nowrap ${
                    selectedCategory === cat
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              onClick={handleToggleFavoritesFilter}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition flex items-center gap-1.5 ${
                onlyFavorites
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
              }`}
            >
              ★ Favorites
            </button>
          </div>
        </div>

        {/* Display Prompts Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 bg-slate-800/40 border border-slate-800 rounded-xl animate-pulse p-5"
              />
            ))}
          </div>
        ) : prompts.length === 0 ? (
          <div className="text-center py-16 bg-slate-800/20 border border-slate-800 rounded-2xl">
            <p className="text-slate-400 text-sm mb-3">
              No prompts found matching category "{selectedCategory}".
            </p>
            <button
              onClick={handleOpenCreateModal}
              className="px-4 py-2 bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30 rounded-lg text-xs font-semibold transition"
            >
              Create New Prompt for {selectedCategory}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {prompts.map((prompt) => (
       <div key={prompt._id}>
      <PromptCard
        prompt={prompt}
        onEdit={handleOpenEditModal}
        onDelete={handleDelete}
        onToggleFavorite={handleToggleFavorite}
        onTogglePublic={handleTogglePublic}
        // onExecute={(p) => setExecutingPrompt(p)}
        onExecute={(selectedPrompt) => setExecutingPrompt(selectedPrompt)}
      />
    </div>
            ))}
          </div>
          
        )}
<AIExecutionModal
  isOpen={!!executingPrompt}
  onClose={() => setExecutingPrompt(null)}
  prompt={executingPrompt}
/>

        {/* Pagination */}
        {!loading && prompts.length > 0 && pagination.totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 pt-4 border-t border-slate-800">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-medium hover:bg-slate-700 disabled:opacity-40 transition"
            >
              Previous
            </button>
            <span className="text-slate-400 text-xs">
              Page <strong className="text-white">{pagination.page}</strong> of{" "}
              <strong className="text-white">{pagination.totalPages}</strong>
            </span>
            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="px-4 py-2 bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-medium hover:bg-slate-700 disabled:opacity-40 transition"
            >
              Next
            </button>
          </div>
        )}

        {/* Modals */}
        <PromptModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchPrompts}
          initialData={editingPrompt}
        />

        <ImportModal
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
          onSuccess={fetchPrompts}
        />
      </div>
    </div>
  );
}

// import { useState, useEffect, useCallback } from "react";
// import { axiosInstance } from "../lib/axios";
// import PromptCard from "../components/PromptCard";
// import PromptModal from "../components/PromptModal";
// import { exportPromptsToJSON } from "../utils/backupService";
// import ImportModal from "../components/ImportModal";

// const CATEGORIES = [
//   "All",
//   "General",
//   "Coding",
//   "Marketing",
//   "Writing",
//   "Productivity",
// ];

// export default function Dashboard() {
//   const [prompts, setPrompts] = useState([]);
//   const [isImportOpen, setIsImportOpen] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("All");
//   const [onlyFavorites, setOnlyfavorites] = useState(false);

//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [editingPrompt, setEditingPrompt] = useState(null);

//   const fetchPrompts = useCallback(async () => {
//     setLoading(true);
//     try {
//       const params = [];
//       if (search.trim()) params.search = search.trim();
//       if (selectedCategory !== "All") params.category = selectedCategory;
//       if (onlyFavorites) params.isFavorite = "true";

//       const res = await axiosInstance.get("/prompts", { params });
//       setPrompts(res.data.prompts || []);
//     } catch (err) {
//       console.error("Failed to fetch prompts:", err);
//     } finally {
//       setLoading(false);
//     }
//   }, [search, selectedCategory, onlyFavorites]);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       fetchPrompts();
//     }, 300);
//     return () => clearTimeout(timer);
//   }, [fetchPrompts]);

//   const handleToggleFavorite = async (id) => {
//     try {
//       await axiosInstance.patch(`/prompts/${id}/favorite`);
//       fetchPrompts();
//     } catch (err) {
//       console.error("Failed to toggle favorite:", err);
//     }
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this prompt?")) return;
//     try {
//       await axiosInstance.delete(`/prompts/${id}`);
//       fetchPrompts();
//     } catch (err) {
//       console.error("Failed to delete prompt:", err);
//     }
//   };

//   const handleOpenCreateModal = () => {
//     setEditingPrompt(null);
//     setIsModalOpen(true);
//   };

//   const handleOpenEditModal = (prompt) => {
//     setEditingPrompt(prompt);
//     setIsModalOpen(true);
//   };

//   return (
//     <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8">
//       <div className="max-w-7xl mx-auto space-y-6">
//         {/* Top Header */}
//         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-5">
//           <div className="text-left">
//             <h1 className="text-2xl md:text-3xl font-extrabold text-white">
//               Prompt Vault
//             </h1>
//             <p className="text-slate-400 text-xs md:text-sm mt-1">
//               {/* Store, organize, and quickly run your reusable prompt templates. */}
//               PromptVault resolves the issue of prompt fragmentation for AI power users. Instead of losing high-performing prompts in chat histories or raw text files, PromptVault gives users a dedicated dashboard with full text search, category filtering, dynamic variable substitution (like name), and a complete JSON export/import backup engine for cross-platform portability.
//             </p>
//           </div>

//           <div className="flex items-center gap-2 flex-wrap">
//             <button
//               onClick={() => exportPromptsToJSON(prompts)}
//               disabled={prompts.length === 0}
//               className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-medium transition disabled:opacity-50 flex items-center gap-1.5"
//             >
//               📥 Export JSON
//             </button>

//             <button
//               onClick={() => setIsImportOpen(true)}
//               className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-medium transition flex items-center gap-1.5"
//             >
//               📤 Import Backup
//             </button>
//             <button
//               onClick={handleOpenCreateModal}
//               className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-sm shadow-lg shadow-indigo-500/20 transition"
//             >
//               + Create Prompt
//             </button>
//           </div>
//         </div>

//         {/* Filter Controls Bar */}
//         <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
//           {/* Search Bar */}
//           <div className="relative flex-1">
//             <input
//               type="text"
//               placeholder="Search prompts by title, content, description..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
//             />
//             <span className="absolute left-3 top-2.5 text-slate-500 text-sm">
//               🔍
//             </span>
//           </div>

//           {/* Category Tabs & Favorite Filter */}
//           <div className="flex flex-wrap items-center gap-2">
//             <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 overflow-x-auto">
//               {CATEGORIES.map((cat) => (
//                 <button
//                   key={cat}
//                   onClick={() => setSelectedCategory(cat)}
//                   className={`px-3 py-1.5 text-xs font-medium rounded-lg transition whitespace-nowrap ${
//                     selectedCategory === cat
//                       ? "bg-indigo-600 text-white"
//                       : "text-slate-400 hover:text-slate-200"
//                   }`}
//                 >
//                   {cat}
//                 </button>
//               ))}
//             </div>

//             <button
//               onClick={() => setOnlyfavorites(!onlyFavorites)}
//               className={`px-3 py-2 rounded-xl text-xs font-medium border transition flex items-center gap-1.5 ${
//                 onlyFavorites
//                   ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
//                   : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
//               }`}
//             >
//               ★ Favorites
//             </button>
//           </div>
//         </div>

//         {/* Prompt Card Grid / States */}
//         {loading ? (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
//             {[1, 2, 3, 4, 5, 6].map((n) => (
//               <div
//                 key={n}
//                 className="h-64 bg-slate-800/40 border border-slate-800 rounded-xl animate-pulse p-5"
//               />
//             ))}
//           </div>
//         ) : prompts.length === 0 ? (
//           <div className="text-center py-16 bg-slate-800/20 border border-slate-800 rounded-2xl">
//             <p className="text-slate-400 text-sm mb-3">
//               No prompts found matching your filter criteria.
//             </p>
//             <button
//               onClick={handleOpenCreateModal}
//               className="px-4 py-2 bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30 rounded-lg text-xs font-semibold transition"
//             >
//               Create Your First Prompt
//             </button>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
//             {prompts.map((prompt) => (
//               <PromptCard
//                 key={prompt._id}
//                 prompt={prompt}
//                 onEdit={handleOpenEditModal}
//                 onDelete={handleDelete}
//                 onToggleFavorite={handleToggleFavorite}
//               />
//             ))}
//           </div>
//         )}

//         {/* Modal */}
//         <PromptModal
//           isOpen={isModalOpen}
//           onClose={() => setIsModalOpen(false)}
//           onSuccess={fetchPrompts}
//           initialData={editingPrompt}
//         />

//         {/* Prompt Grid & Modals */}
//         {/* ... */}
        
//         <ImportModal
//           isOpen={isImportOpen}
//           onClose={() => setIsImportOpen(false)}
//           onSuccess={fetchPrompts}
//         />
        
//       </div>
//     </div>
//   );
// }
