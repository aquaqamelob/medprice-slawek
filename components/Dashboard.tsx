
import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, Target, Package, 
  AlertCircle, ArrowLeft, ChevronRight, BarChart3, 
  Users, Building2, Landmark, ShieldCheck, ArrowUpDown, ArrowUp, ArrowDown 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts';
import { MaterialPriceRecord, HospitalStats } from '../types';

interface DashboardProps {
  data: MaterialPriceRecord[];
  stats: HospitalStats;
  onSelectMaterial?: (item: MaterialPriceRecord) => void;
  selectedHospitalTypes: string[];
  benchmarkingMode: 'trade' | 'generic';
}

type LocalSortConfig = {
  key: keyof MaterialPriceRecord | 'potential';
  direction: 'asc' | 'desc';
} | null;

const Dashboard: React.FC<DashboardProps> = ({ data, stats, onSelectMaterial, selectedHospitalTypes, benchmarkingMode }) => {
  const [selectedCategoryDrillDown, setSelectedCategoryDrillDown] = useState<string | null>(null);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [sortConfig, setSortConfig] = useState<LocalSortConfig>({ key: 'potential', direction: 'desc' });
  const [activeKPIDrillDown, setActiveKPIDrillDown] = useState<'savings' | 'critical' | null>(null);

  const chartData = [
    { name: 'Sty', price: 100, market: 102 },
    { name: 'Lut', price: 98, market: 101 },
    { name: 'Mar', price: 105, market: 103 },
    { name: 'Kwi', price: 95, market: 99 },
    { name: 'Maj', price: 92, market: 98 },
    { name: 'Cze', price: 90, market: 97 },
  ];

  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    data.forEach(item => {
      categories[item.category] = (categories[item.category] || 0) + item.totalValue;
    });
    return Object.entries(categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  const selectedMaterial = useMemo(() => {
    return data.find(m => m.id === selectedMaterialId) || null;
  }, [data, selectedMaterialId]);

  const hospitalComparisonData = useMemo(() => {
    if (!selectedMaterial) return [];
    const allData = [
      { name: 'Szpital Uniwersytecki nr 1', price: selectedMaterial.benchmarkPrice * 0.92, icon: Landmark, color: '#2563eb', type: 'Kliniczny', isAnonymous: false },
      { name: 'Anonimowy Szpital', price: selectedMaterial.benchmarkPrice * 0.95, icon: Building2, color: '#64748b', type: 'Wojewódzki', isAnonymous: true },
      { name: 'Twój Szpital', price: selectedMaterial.unitPrice, icon: ShieldCheck, color: '#f59e0b', isUser: true, type: 'Kliniczny', isAnonymous: false },
      { name: 'Szpital Kliniczny im. Jurasza', price: selectedMaterial.benchmarkPrice * 1.05, icon: Building2, color: '#64748b', type: 'Kliniczny', isAnonymous: false },
      { name: 'Szpital Powiatowy w Wołominie', price: selectedMaterial.benchmarkPrice * 1.08, icon: Building2, color: '#94a3b8', type: 'Powiatowy', isAnonymous: false },
      { name: 'Anonimowy Szpital', price: selectedMaterial.benchmarkPrice * 1.15, icon: Building2, color: '#94a3b8', type: 'Miejski', isAnonymous: true },
    ];

    const filtered = selectedHospitalTypes.length === 0 
      ? allData 
      : allData.filter(h => h.isUser || selectedHospitalTypes.includes(h.type));

    return filtered.sort((a, b) => a.price - b.price);
  }, [selectedMaterial, selectedHospitalTypes]);

  const categoryItems = useMemo(() => {
    if (!selectedCategoryDrillDown) return [];
    return data
      .filter(item => item.category === selectedCategoryDrillDown)
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 5);
  }, [data, selectedCategoryDrillDown]);

  const categoryStats = useMemo(() => {
    if (!selectedCategoryDrillDown) return null;
    const catItems = data.filter(item => item.category === selectedCategoryDrillDown);
    const spent = catItems.reduce((acc, curr) => acc + curr.totalValue, 0);
    const savings = catItems.reduce((acc, curr) => {
      const diff = curr.unitPrice - curr.benchmarkPrice;
      return diff > 0 ? acc + (diff * curr.quantity) : acc;
    }, 0);
    return { spent, savings };
  }, [data, selectedCategoryDrillDown]);

  const requestSort = (key: keyof MaterialPriceRecord | 'potential') => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-20" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-3 h-3 ml-1 text-blue-600" /> 
      : <ArrowDown className="w-3 h-3 ml-1 text-blue-600" />;
  };

  const sortedDeviations = useMemo(() => {
    let items = [...data];
    
    if (activeKPIDrillDown === 'critical') {
      items = items.filter(item => (item.unitPrice - item.benchmarkPrice) / item.benchmarkPrice > 0.15);
    }

    if (sortConfig) {
      items.sort((a, b) => {
        let aVal: any, bVal: any;
        if (sortConfig.key === 'potential') {
          aVal = (a.unitPrice - a.benchmarkPrice) * a.quantity;
          bVal = (b.unitPrice - b.benchmarkPrice) * b.quantity;
        } else {
          aVal = a[sortConfig.key as keyof MaterialPriceRecord];
          bVal = b[sortConfig.key as keyof MaterialPriceRecord];
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return items.slice(0, 5);
  }, [data, sortConfig]);

  const CustomTrendTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const price = payload[0].value;
      const market = payload[1].value;
      const diff = ((price - market) / market) * 100;
      
      return (
        <div className="bg-white p-4 rounded-2xl shadow-xl border border-slate-100 animate-in fade-in zoom-in duration-200">
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">{label}</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-8">
              <span className="text-sm font-medium text-slate-600">Twoja Cena:</span>
              <span className="text-sm font-black text-blue-600">{price.toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between gap-8">
              <span className="text-sm font-medium text-slate-600">Benchmark:</span>
              <span className="text-sm font-black text-slate-400">{market.toFixed(1)}%</span>
            </div>
            <div className="pt-2 border-t border-slate-50 flex items-center justify-between gap-8">
              <span className="text-sm font-medium text-slate-600">Odchylenie:</span>
              <span className={`text-sm font-black ${diff > 0 ? 'text-rose-600' : 'text-green-600'}`}>
                {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomCategoryTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      const total = categoryData.reduce((acc, curr) => acc + curr.value, 0);
      const percentage = (value / total) * 100;
      
      return (
        <div className="bg-white p-4 rounded-2xl shadow-xl border border-slate-100 animate-in fade-in zoom-in duration-200">
          <p className="text-sm font-black text-slate-900 mb-1">{payload[0].payload.name}</p>
          <div className="space-y-1">
            <p className="text-lg font-black text-blue-600">{value.toLocaleString()} zł</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{percentage.toFixed(1)}% udziału</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div 
          onClick={() => {
            const el = document.getElementById('category-share-chart');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 cursor-pointer hover:border-blue-300 transition-all"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Całkowite Wydatki</p>
              <h3 className="text-2xl font-bold">{stats.totalSpent.toLocaleString()} zł</h3>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
            <TrendingDown className="w-4 h-4" />
            <span>-2.4% vs ubiegły rok</span>
          </div>
        </div>

        <div 
          onClick={() => setActiveKPIDrillDown(activeKPIDrillDown === 'savings' ? null : 'savings')}
          className={`p-6 rounded-2xl shadow-sm border transition-all cursor-pointer group ${
            activeKPIDrillDown === 'savings' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-100 hover:border-blue-300'
          }`}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-3 rounded-xl ${activeKPIDrillDown === 'savings' ? 'bg-white/20 text-white' : 'bg-green-50 text-green-600'}`}>
              <Target className="w-6 h-6" />
            </div>
            <div>
              <p className={`text-sm font-medium ${activeKPIDrillDown === 'savings' ? 'text-blue-100' : 'text-slate-500'}`}>Potencjał Oszczędności</p>
              <h3 className="text-2xl font-bold">{stats.potentialSavingsTotal.toLocaleString()} zł</h3>
            </div>
          </div>
          <div className={`text-xs flex items-center gap-1 ${activeKPIDrillDown === 'savings' ? 'text-blue-200' : 'text-slate-400'}`}>
            {activeKPIDrillDown === 'savings' ? 'Kliknij, aby zamknąć drill-down' : 'Kliknij, aby zobaczyć breakdown'}
            <ChevronRight className={`w-3 h-3 transition-transform ${activeKPIDrillDown === 'savings' ? 'rotate-90' : ''}`} />
          </div>
        </div>

        <div 
          onClick={() => {
            const el = document.getElementById('trend-chart');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 cursor-pointer hover:border-amber-300 transition-all"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Indeks Cenowy</p>
              <h3 className="text-2xl font-bold">{(stats.priceIndexVsMarket * 100).toFixed(1)}%</h3>
            </div>
          </div>
          <div className="text-xs text-slate-400">Twoje ceny względem średniej rynkowej</div>
        </div>

        <div 
          onClick={() => setActiveKPIDrillDown(activeKPIDrillDown === 'critical' ? null : 'critical')}
          className={`p-6 rounded-2xl shadow-sm border transition-all cursor-pointer group ${
            activeKPIDrillDown === 'critical' ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white border-slate-100 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-3 rounded-xl ${activeKPIDrillDown === 'critical' ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-600'}`}>
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className={`text-sm font-medium ${activeKPIDrillDown === 'critical' ? 'text-rose-100' : 'text-slate-500'}`}>Pozycje Krytyczne</p>
              <h3 className="text-2xl font-bold">{stats.topOverpricedItemsCount}</h3>
            </div>
          </div>
          <div className={`text-xs flex items-center gap-1 ${activeKPIDrillDown === 'critical' ? 'text-rose-200' : 'text-slate-400'}`}>
            {activeKPIDrillDown === 'critical' ? 'Filtrowanie aktywne' : 'Kliknij, aby filtrować tabelę'}
            <ChevronRight className={`w-3 h-3 transition-transform ${activeKPIDrillDown === 'critical' ? 'rotate-90' : ''}`} />
          </div>
        </div>
      </div>

      {/* Drill Down Section for Savings */}
      {activeKPIDrillDown === 'savings' && (
        <div className="bg-blue-50 border border-blue-100 p-8 rounded-[2rem] animate-in slide-in-from-top-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h4 className="text-xl font-black text-blue-900 uppercase tracking-tight">Breakdown Potencjału Oszczędności</h4>
              <p className="text-sm text-blue-700 font-medium">Gdzie Twój szpital traci najwięcej kapitału?</p>
            </div>
            <button 
              onClick={() => setActiveKPIDrillDown(null)}
              className="px-4 py-2 bg-white text-blue-600 rounded-xl text-xs font-bold shadow-sm hover:bg-blue-600 hover:text-white transition-all"
            >
              Zamknij widok
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100">
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Top Producenci</h5>
              <div className="space-y-3">
                {Array.from(new Set(data.map(i => i.manufacturer))).slice(0, 4).map((m, idx) => {
                  const mSavings = data.filter(i => i.manufacturer === m).reduce((acc, curr) => {
                    const diff = curr.unitPrice - curr.benchmarkPrice;
                    return diff > 0 ? acc + (diff * curr.quantity) : acc;
                  }, 0);
                  return (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm font-bold text-slate-700">{m}</span>
                      <span className="text-sm font-black text-blue-600">{mSavings.toLocaleString()} zł</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100">
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Top Kategorie</h5>
              <div className="space-y-3">
                {categoryData.slice(0, 4).map((c, idx) => {
                  const cSavings = data.filter(i => i.category === c.name).reduce((acc, curr) => {
                    const diff = curr.unitPrice - curr.benchmarkPrice;
                    return diff > 0 ? acc + (diff * curr.quantity) : acc;
                  }, 0);
                  return (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm font-bold text-slate-700">{c.name}</span>
                      <span className="text-sm font-black text-blue-600">{cSavings.toLocaleString()} zł</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 flex flex-col justify-center items-center text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <BarChart3 className="w-8 h-8" />
              </div>
              <p className="text-sm font-bold text-slate-900 mb-1">Pełna Analiza AI</p>
              <p className="text-xs text-slate-500 mb-4">Przejdź do sekcji rekomendacji, aby zobaczyć gotowe strategie negocjacyjne.</p>
              <button className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline">
                Otwórz Rekomendacje
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Trend Chart */}
        <div id="trend-chart" className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-bold text-slate-800">Trend Indeksu Cenowego</h4>
            <select className="text-sm border-none bg-slate-50 rounded-lg px-2 py-1 outline-none">
              <option>Ostatnie 6 msc</option>
              <option>Ostatni rok</option>
            </select>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip content={<CustomTrendTooltip />} />
                <Area type="monotone" dataKey="price" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" name="Twoja Cena" />
                <Area type="monotone" dataKey="market" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" fill="none" name="Benchmark" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share - With Drill Down */}
        <div id="category-share-chart" className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
          {!selectedCategoryDrillDown ? (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300 h-full">
              <h4 className="font-bold text-slate-800 mb-2">Struktura Wydatków wg Kategorii</h4>
              <p className="text-xs text-slate-400 mb-6">Kliknij na kategorię, aby zobaczyć szczegóły</p>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={categoryData} 
                    layout="vertical"
                    onClick={(state) => {
                      if (state && state.activeLabel !== undefined) {
                        // Fix for line 222: convert activeLabel (string | number) to string
                        setSelectedCategoryDrillDown(String(state.activeLabel));
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc', radius: 4}} 
                      content={<CustomCategoryTooltip />}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20} className="cursor-pointer">
                      {categoryData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={index === 0 ? '#2563eb' : index === 1 ? '#3b82f6' : '#94a3b8'} 
                          className="hover:opacity-80 transition-opacity"
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-left-4 duration-300 h-full">
              <div className="flex items-center justify-between mb-6">
                <button 
                  onClick={() => setSelectedCategoryDrillDown(null)}
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold text-sm transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Powrót do kategorii
                </button>
                <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {selectedCategoryDrillDown}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Wydatki w kategorii</p>
                  <p className="text-lg font-black text-slate-900">{categoryStats?.spent.toLocaleString()} zł</p>
                </div>
                <div className="bg-green-50 p-4 rounded-xl">
                  <p className="text-[10px] text-green-600 uppercase font-bold mb-1">Potencjał oszczędności</p>
                  <p className="text-lg font-black text-green-700">{categoryStats?.savings.toLocaleString()} zł</p>
                </div>
              </div>

              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Największe indeksy</h5>
              <div className="space-y-2">
                {categoryItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl hover:border-blue-200 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                        <Package className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 truncate w-32 md:w-48">
                          {benchmarkingMode === 'trade' ? item.name : item.genericName}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {benchmarkingMode === 'trade' ? item.manufacturer : `Grupa: ${item.category}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-slate-900">{item.totalValue.toLocaleString()} zł</p>
                      <p className={`text-[10px] font-bold ${item.unitPrice > item.benchmarkPrice ? 'text-rose-500' : 'text-green-500'}`}>
                        {item.unitPrice > item.benchmarkPrice ? '+' : ''}{(((item.unitPrice - item.benchmarkPrice)/item.benchmarkPrice)*100).toFixed(1)}% vs ryn.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top Deviations & Material Drill Down */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden transition-all duration-500 ${selectedMaterialId ? 'lg:col-span-1' : 'lg:col-span-3'}`}>
          <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
            <div>
              <h4 className="font-black text-slate-900 text-lg uppercase tracking-tight">Największe Odchylenia Cenowe</h4>
              <p className="text-xs text-slate-400 font-medium">Pozycje o najwyższym potencjale renegocjacyjnym</p>
            </div>
            <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl shadow-sm">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-slate-50">
                  <th 
                    className="px-6 py-2 text-[10px] uppercase font-black tracking-widest text-slate-400 cursor-pointer hover:text-blue-600 transition-colors"
                    onClick={() => requestSort(benchmarkingMode === 'trade' ? 'name' : 'genericName')}
                  >
                    <div className="flex items-center">
                      {benchmarkingMode === 'trade' ? 'Materiał / Producent' : 'Synonim / Kategoria'}
                      {getSortIcon(benchmarkingMode === 'trade' ? 'name' : 'genericName')}
                    </div>
                  </th>
                  {!selectedMaterialId && (
                    <th 
                      className="px-4 py-2 text-[10px] uppercase font-black tracking-widest text-slate-400 text-right cursor-pointer hover:text-blue-600 transition-colors"
                      onClick={() => requestSort('unitPrice')}
                    >
                      <div className="flex items-center justify-end">
                        Twoja Cena (100j.)
                        {getSortIcon('unitPrice')}
                      </div>
                    </th>
                  )}
                  {!selectedMaterialId && (
                    <th 
                      className="px-4 py-2 text-[10px] uppercase font-black tracking-widest text-slate-400 text-right cursor-pointer hover:text-blue-600 transition-colors"
                      onClick={() => requestSort('benchmarkPrice')}
                    >
                      <div className="flex items-center justify-end">
                        Benchmark (100j.)
                        {getSortIcon('benchmarkPrice')}
                      </div>
                    </th>
                  )}
                  <th 
                    className="px-6 py-2 text-[10px] uppercase font-black tracking-widest text-slate-400 text-right cursor-pointer hover:text-blue-600 transition-colors"
                    onClick={() => requestSort('potential')}
                  >
                    <div className="flex items-center justify-end">
                      Potencjał
                      {getSortIcon('potential')}
                    </div>
                  </th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sortedDeviations.map((item) => {
                  const diff = ((item.unitPrice - item.benchmarkPrice) / item.benchmarkPrice) * 100;
                  const potential = (item.unitPrice - item.benchmarkPrice) * item.quantity;
                  const isSelected = selectedMaterialId === item.id;
                  
                  return (
                    <tr 
                      key={item.id} 
                      onClick={() => setSelectedMaterialId(isSelected ? null : item.id)}
                      className={`group cursor-pointer transition-all ${isSelected ? 'bg-blue-50/50' : 'hover:bg-blue-50/30'}`}
                    >
                      <td className="px-6 py-2">
                        <div className="font-bold text-slate-900 text-sm truncate max-w-[350px] group-hover:text-blue-600 transition-colors">
                          {benchmarkingMode === 'trade' ? item.name : item.genericName}
                        </div>
                        <div className="text-[10px] text-slate-400 uppercase font-black mt-0.5 tracking-tight">
                          {benchmarkingMode === 'trade' ? item.manufacturer : `Grupa: ${item.category}`}
                        </div>
                      </td>
                      {!selectedMaterialId && (
                        <td className="px-4 py-2 text-right font-black text-sm text-slate-900">
                          {(item.unitPrice * 100).toFixed(2)} zł
                        </td>
                      )}
                      {!selectedMaterialId && (
                        <td className="px-4 py-2 text-right text-slate-500 font-medium text-sm">
                          {(item.benchmarkPrice * 100).toFixed(2)} zł
                        </td>
                      )}
                      <td className="px-6 py-2 text-right">
                         <span className={`text-sm font-black ${potential > 0 ? 'text-rose-600' : 'text-green-600'}`}>
                           {potential > 0 ? `+${potential.toLocaleString()} zł` : `${potential.toLocaleString()} zł`}
                         </span>
                         <div className="text-[10px] text-slate-400 font-bold mt-0.5">
                           {(diff > 0 ? '+' : '') + diff.toFixed(1)}%
                         </div>
                      </td>
                      <td className="px-4 py-2">
                        <ChevronRight className={`w-5 h-5 text-slate-200 group-hover:text-blue-500 transition-all ${isSelected ? 'rotate-180 text-blue-500' : 'group-hover:translate-x-1'}`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Material Comparison Drill Down View */}
        {selectedMaterial && (
          <div className="lg:col-span-2 bg-slate-900 rounded-[2rem] p-10 text-white animate-in slide-in-from-right-8 duration-500 shadow-2xl shadow-blue-900/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6">
              <button 
                onClick={() => setSelectedMaterialId(null)}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/5"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                 <span className="px-3 py-1 bg-blue-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20">
                   Szczegóły Benchmarku
                 </span>
                 <span className="text-slate-500 text-xs font-bold tracking-widest">ID: {selectedMaterial.id.toUpperCase()}</span>
              </div>
              <h3 className="text-3xl font-black tracking-tight mb-2">
                {benchmarkingMode === 'trade' ? selectedMaterial.name : selectedMaterial.genericName}
              </h3>
              <p className="text-blue-400 text-lg font-bold">
                {benchmarkingMode === 'trade' ? selectedMaterial.manufacturer : `Grupa: ${selectedMaterial.category}`}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-8">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-6 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" />
                  Rozkład cen rynkowych
                </p>
                <div className="space-y-4">
                  {hospitalComparisonData.map((h, idx) => (
                    <div key={idx} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${h.isUser ? 'bg-amber-500/10 border-amber-500/30 ring-1 ring-amber-500/20' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-xl ${h.isUser ? 'bg-amber-500 text-white' : 'bg-white/10 text-slate-400'}`}>
                          <h.icon className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-bold ${h.isUser ? 'text-amber-400' : 'text-slate-200'}`}>{h.name}</span>
                            {h.isAnonymous && (
                              <span className="px-1.5 py-0.5 bg-white text-slate-900 text-[8px] rounded-sm uppercase font-black tracking-tighter shadow-sm">Anonim</span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 font-medium">{h.type}</span>
                        </div>
                      </div>
                      <span className="font-black text-lg">{(h.price * 100).toFixed(2)} zł</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/5 rounded-[2rem] p-8 border border-white/5 flex flex-col justify-between backdrop-blur-sm">
                <div className="mb-6">
                  <h4 className="text-sm font-black uppercase tracking-widest mb-4 text-blue-400">Parametry Kontraktu</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Wolumen roczny</p>
                      <p className="text-sm font-black">{selectedMaterial.quantity.toLocaleString()} szt.</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Czas umowy</p>
                      <p className="text-sm font-black">{(selectedMaterial.benchmarkMedianContractMonths / 12).toFixed(1)} lat</p>
                    </div>
                  </div>
                </div>

                <div>
                   <h4 className="text-sm font-black uppercase tracking-widest mb-2 text-blue-400">Pozycja Kwantylowa</h4>
                   <p className="text-xs text-slate-400 mb-8 font-medium">Analiza efektywności względem 120 placówek</p>
                   
                   <div className="relative h-6 bg-white/10 rounded-full overflow-hidden mb-4 border border-white/5">
                      <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-600 to-blue-400 shadow-lg shadow-blue-500/50" style={{ width: '45%' }}></div>
                      <div className="absolute top-0 left-[75%] h-full w-1.5 bg-amber-500 z-10 shadow-[0_0_15px_rgba(245,158,11,0.5)]"></div>
                   </div>
                   <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      <span>Liderzy (Q1)</span>
                      <span className="text-amber-500">Twój Szpital (Q3)</span>
                      <span>Najdrożsi</span>
                   </div>
                </div>

                <div className="pt-8 border-t border-white/5 mt-10">
                   <p className="text-xs text-slate-400 font-black uppercase tracking-widest mb-2">Potencjał renegocjacji</p>
                   <p className="text-4xl font-black text-green-400 tracking-tighter">
                     {((selectedMaterial.unitPrice - selectedMaterial.benchmarkPrice * 0.95) * selectedMaterial.quantity).toLocaleString()} zł
                   </p>
                   <p className="text-[10px] text-slate-500 mt-4 italic leading-relaxed font-medium">
                     *Wyliczone na podstawie mediany cen transakcyjnych w grupie porównawczej placówek klinicznych o skali &gt; 500 łóżek.
                   </p>
                   
                   {onSelectMaterial && (
                     <button 
                       onClick={() => onSelectMaterial(selectedMaterial)}
                       className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2"
                     >
                       Otwórz pełną analizę rynkową
                       <ChevronRight className="w-4 h-4" />
                     </button>
                   )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
