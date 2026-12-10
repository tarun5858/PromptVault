import { Link, useNavigate } from "react-router-dom";

export default function Navbar({user, onLogout}){
    const navigate = useNavigate();

    const handleLogout = () => {
        onLogout();
        navigate('/login');
    }
    return (
    <nav className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40 backdrop-blur-md bg-slate-900/90">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="bg-indigo-600 text-white font-black text-lg px-2.5 py-1 rounded-lg shadow-lg shadow-indigo-500/30">
            PV
          </span>
          <span className="font-bold text-lg text-white tracking-tight">
            PromptVault
          </span>

          <div className="mx-5 flex items-center gap-6 text-sm">
        <Link
          to="/dashboard"
          className={`transition ${
            location.pathname === "/dashboard" ? "text-indigo-400 font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          My Dashboard
        </Link>
        <Link
          to="/explore"
          className={`transition flex items-center gap-1 ${
            location.pathname === "/explore" ? "text-indigo-400 font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          🌐 Explore Marketplace
        </Link>
        <Link
          to="/analytics"
          className={`transition flex items-center gap-1 ${
            location.pathname === "/explore" ? "text-indigo-400 font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          📊 Analytics
        </Link>
      </div>
        </Link>

        {/* User Profile & Actions */}
        {user && (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-slate-200">
                {user.name || 'Developer'}
              </span>
              <span className="text-[10px] text-slate-400">
                {user.email || 'user@domain.com'}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 rounded-lg text-xs font-medium transition"
            >
              Sign Out
            </button>
          </div>
        )}

      </div>
    </nav>
  );
}