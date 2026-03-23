
import React, { useState } from 'react';
import { LayoutDashboard, BarChart3, UploadCloud, Lightbulb, Activity, Menu, X, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard' as AppView, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'benchmarking' as AppView, label: 'Benchmarking', icon: BarChart3 },
    { id: 'upload' as AppView, label: 'Import Danych', icon: UploadCloud },
    { id: 'recommendations' as AppView, label: 'Rekomendacje', icon: Lightbulb },
    { id: 'optimization' as AppView, label: 'Optymalizacja', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden">
      {/* Sidebar Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 bg-slate-900 text-white transform transition-all duration-300 ease-in-out flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}
        w-64
      `}>
        <div className="h-full flex flex-col overflow-hidden">
          <div className={`p-6 flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
            <div className="bg-blue-600 p-2 rounded-lg shrink-0">
              <Activity className="w-6 h-6 text-white" />
            </div>
            {!isSidebarCollapsed && (
              <h1 className="text-xl font-bold tracking-tight whitespace-nowrap animate-in fade-in duration-300">
                MedPrice<span className="text-blue-400 font-light">Pro</span>
              </h1>
            )}
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto overflow-x-hidden">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveView(item.id);
                  setIsSidebarOpen(false);
                }}
                title={isSidebarCollapsed ? item.label : undefined}
                className={`
                  w-full flex items-center rounded-xl transition-all
                  ${isSidebarCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'}
                  ${activeView === item.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                `}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {!isSidebarCollapsed && (
                  <span className="font-medium whitespace-nowrap animate-in fade-in duration-300">
                    {item.label}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800 flex flex-col gap-4">
            {!isSidebarCollapsed && (
              <div className="bg-slate-800 rounded-xl p-4 whitespace-nowrap animate-in fade-in duration-300">
                <p className="text-xs text-slate-400 mb-1">Szpital Kliniczny Nr 1</p>
                <p className="text-sm font-semibold truncate">Dział Zamówień Publicznych</p>
              </div>
            )}
            
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className={`hidden lg:flex items-center p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors ${isSidebarCollapsed ? 'justify-center' : 'justify-end'}`}
              title={isSidebarCollapsed ? "Rozwiń menu" : "Zwiń menu"}
            >
              {isSidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 glass-effect border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10">
          <button 
            className="lg:hidden p-2 text-slate-600"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1" />
          
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-xs font-medium text-slate-500">Status Systemu</span>
              <span className="text-xs font-bold text-green-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                Aktualny benchmark
              </span>
            </div>
          </div>
        </header>

        {/* Viewport */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
