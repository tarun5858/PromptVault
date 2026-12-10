import {Navigate, Outlet} from 'react-router-dom';

export default function ProtectedRoute({isAuthenticated, isLoading}){
    if(isLoading){
        return(
            <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Verifying session...</span>
        </div>
      </div>
        )
    }
    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace/>
}