import { Outlet } from 'react-router';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar po lewej */}
      <Sidebar />

      {/* Prawa strona (Topbar + Treść) */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />

        {/* Tutaj React Router będzie wstrzykiwał podstrony (Dashboard, itp.) */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
