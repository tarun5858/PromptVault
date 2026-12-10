// frontend/src/pages/AnalyticsPage.jsx
import { useState, useEffect } from "react";
import { axiosInstance } from "../lib/axios";

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axiosInstance.get("/analytics/stats");
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-slate-950 text-slate-400 p-8 text-center">Loading Analytics...</div>;
  }

  const { summary, recentLogs, topPrompts } = stats || {};

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">📊 Analytics & Usage</h1>
      <p className="text-slate-400 text-sm mb-8">Track your AI runs, prompt counts, and token usage metrics.</p>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <p className="text-xs text-slate-400 font-medium">Total Saved Prompts</p>
          <h3 className="text-2xl font-bold text-white mt-1">{summary?.totalPrompts || 0}</h3>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <p className="text-xs text-slate-400 font-medium">Public Marketplace Prompts</p>
          <h3 className="text-2xl font-bold text-emerald-400 mt-1">{summary?.totalPublicPrompts || 0}</h3>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <p className="text-xs text-slate-400 font-medium">Total AI Executions</p>
          <h3 className="text-2xl font-bold text-indigo-400 mt-1">{summary?.totalExecutions || 0}</h3>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <p className="text-xs text-slate-400 font-medium">Est. Tokens Consumed</p>
          <h3 className="text-2xl font-bold text-amber-400 mt-1">{summary?.totalTokens || 0}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Most Executed Prompts */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <h2 className="text-base font-semibold mb-4">🔥 Most Executed Prompts</h2>
          <div className="space-y-3">
            {topPrompts?.length === 0 ? (
              <p className="text-xs text-slate-500">No executions recorded yet.</p>
            ) : (
              topPrompts?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center bg-slate-950 p-3 rounded-lg text-xs">
                  <span className="text-slate-200 truncate pr-2">{item.title}</span>
                  <span className="bg-indigo-600/20 text-indigo-400 px-2 py-0.5 rounded font-mono font-semibold">
                    {item.count} runs
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Execution History Log */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-xl">
          <h2 className="text-base font-semibold mb-4">📜 Recent Execution Logs</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-400">
              <thead className="bg-slate-950 text-slate-300 uppercase font-mono border-b border-slate-800">
                <tr>
                  <th className="p-2.5">Prompt Title</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Tokens</th>
                  <th className="p-2.5">Executed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {recentLogs?.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-4 text-slate-500">
                      No logs found. Run a prompt from Dashboard or Marketplace!
                    </td>
                  </tr>
                ) : (
                  recentLogs?.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-800/30">
                      <td className="p-2.5 text-slate-200 font-medium">{log.promptTitle}</td>
                      <td className="p-2.5">
                        <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px]">
                          {log.status}
                        </span>
                      </td>
                      <td className="p-2.5 font-mono">{log.tokensUsed}</td>
                      <td className="p-2.5 text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}