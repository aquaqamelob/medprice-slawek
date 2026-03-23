
import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import FileUpload from './components/FileUpload';
import Recommendations from './components/Recommendations';
import CostOptimizationModule from './components/CostOptimizationModule';
import ItemDetailView from './components/ItemDetailView';
import { AppView, MaterialPriceRecord, HospitalStats, Recommendation } from './types';
import { MOCK_MARKET_DATA, CATEGORIES } from './constants';
import { generateSmartRecommendations } from './services/geminiService';
import { Search, Filter, ArrowUpDown, ArrowUp, ArrowDown, ChevronRight, Package, Copy, X, SlidersHorizontal, RotateCcw, Clock, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

type SortConfig = {
  key: keyof MaterialPriceRecord | 'diff' | 'saving';
  direction: 'asc' | 'desc';
} | null;

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [data, setData] = useState<MaterialPriceRecord[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<MaterialPriceRecord | null>(null);
  const [benchmarkingMode, setBenchmarkingMode] = useState<'trade' | 'generic'>('trade');
  
  // Advanced Filter States
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterMinSaving, setFilterMinSaving] = useState<number>(0);
  const [filterManufacturer, setFilterManufacturer] = useState<string>('All');
  const [filterHospitalTypes, setFilterHospitalTypes] = useState<string[]>([]);
  const [filterDateRange, setFilterDateRange] = useState<'all' | 'last7days' | 'last30days' | 'thisQuarter' | 'custom'>('all');
  const [filterCustomDateStart, setFilterCustomDateStart] = useState<string>('');
  const [filterCustomDateEnd, setFilterCustomDateEnd] = useState<string>('');
  const [filterPriceSources, setFilterPriceSources] = useState<string[]>([]);

  // Sorting State
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'saving', direction: 'desc' });

  const manufacturers = useMemo(() => {
    const set = new Set(data.map(item => item.manufacturer));
    return ['All', ...Array.from(set)];
  }, [data]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/materials');
        const json = await response.json();
        setData(json);
      } catch (error) {
        console.error('Failed to fetch materials:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (data.length > 0) {
      const fetchRecs = async () => {
        const recs = await generateSmartRecommendations(data);
        setRecommendations(recs);
      };
      fetchRecs();
    }
  }, [data]);

  useEffect(() => {
    setSelectedItem(null);
  }, [activeView]);

  const handleDataExtracted = async (newData: Partial<MaterialPriceRecord>[]) => {
    const records: MaterialPriceRecord[] = newData.map((item, idx) => ({
      id: `new-${idx}-${Date.now()}`,
      name: item.name || 'Nieznany materiał',
      genericName: item.genericName || item.name || 'Synonim nieokreślony',
      manufacturer: item.manufacturer || 'Nieznany',
      category: item.category || 'Inne',
      unitPrice: item.unitPrice || 0,
      quantity: item.quantity || 0,
      totalValue: item.totalValue || (item.unitPrice! * item.quantity!),
      benchmarkPrice: (item.unitPrice || 0) * (0.85 + Math.random() * 0.2),
      benchmarkMedianVolume: (item.quantity || 1000) * (2 + Math.random() * 4),
      benchmarkMedianContractMonths: [12, 24, 36][Math.floor(Math.random() * 3)],
      hospitalName: 'Twój Szpital',
      hospitalType: 'Kliniczny',
      isAnonymous: false,
      period: '2024-Q1',
      priceSource: item.priceSource || 'Przetarg',
      updatedAt: new Date().toISOString()
    }));

    // Save to backend
    for (const record of records) {
      await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
    }

    setData(prev => [...records, ...prev]);
    setActiveView('dashboard');
  };

  const handleExport = () => {
    const exportData = filteredAndSortedData.map(item => ({
      'ID': item.id,
      'Nazwa (Produkt handlowy)': item.name,
      'Synonim (Generyk)': item.genericName,
      'Kategoria': item.category,
      'Producent': item.manufacturer,
      'Twoja Cena (zł)': item.unitPrice,
      'Ilość': item.quantity,
      'Wartość Całkowita (zł)': item.totalValue,
      'Benchmark Rynkowy (zł)': item.benchmarkPrice,
      'Odchylenie (%)': (((item.unitPrice - item.benchmarkPrice) / item.benchmarkPrice) * 100).toFixed(2),
      'Potencjał Oszczędności (zł)': ((item.unitPrice - item.benchmarkPrice) * item.quantity).toFixed(2),
      'Mediana Wolumenu Rynkowego': item.benchmarkMedianVolume,
      'Mediana Długości Kontraktu (m-ce)': item.benchmarkMedianContractMonths,
      'Źródło cen': item.priceSource || 'Przetarg',
      'Aktualizacja': item.updatedAt ? new Date(item.updatedAt).toLocaleDateString('pl-PL') : ''
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Dane Materiałowe");
    XLSX.writeFile(wb, "medprice_eksport.xlsx");
  };

  const requestSort = (key: keyof MaterialPriceRecord | 'diff' | 'saving') => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-30" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-3 h-3 ml-1 text-blue-600" /> 
      : <ArrowDown className="w-3 h-3 ml-1 text-blue-600" />;
  };

  const filteredAndSortedData = useMemo(() => {
    let baseFiltered = data.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterCategory !== 'All') {
      baseFiltered = baseFiltered.filter(item => item.category === filterCategory);
    }
    if (filterManufacturer !== 'All') {
      baseFiltered = baseFiltered.filter(item => item.manufacturer === filterManufacturer);
    }
    if (filterHospitalTypes.length > 0) {
      baseFiltered = baseFiltered.filter(item => item.hospitalType && filterHospitalTypes.includes(item.hospitalType));
    }
    if (filterPriceSources.length > 0) {
      baseFiltered = baseFiltered.filter(item => item.priceSource && filterPriceSources.includes(item.priceSource));
    }
    if (filterMinSaving > 0) {
      baseFiltered = baseFiltered.filter(item => {
        const saving = (item.unitPrice - item.benchmarkPrice) * item.quantity;
        return saving >= filterMinSaving;
      });
    }

    if (filterDateRange !== 'all') {
      const now = new Date();
      baseFiltered = baseFiltered.filter(item => {
        if (!item.updatedAt) return true;
        const itemDate = new Date(item.updatedAt);
        if (filterDateRange === 'last7days') {
          const sevenDaysAgo = new Date(now);
          sevenDaysAgo.setDate(now.getDate() - 7);
          return itemDate >= sevenDaysAgo;
        }
        if (filterDateRange === 'last30days') {
          const thirtyDaysAgo = new Date(now);
          thirtyDaysAgo.setDate(now.getDate() - 30);
          return itemDate >= thirtyDaysAgo;
        }
        if (filterDateRange === 'thisQuarter') {
          const currentQuarter = Math.floor(now.getMonth() / 3);
          const startOfQuarter = new Date(now.getFullYear(), currentQuarter * 3, 1);
          return itemDate >= startOfQuarter;
        }
        if (filterDateRange === 'custom') {
          if (filterCustomDateStart && filterCustomDateEnd) {
            const start = new Date(filterCustomDateStart);
            const end = new Date(filterCustomDateEnd);
            end.setHours(23, 59, 59, 999);
            return itemDate >= start && itemDate <= end;
          }
        }
        return true;
      });
    }

    let processed: MaterialPriceRecord[] = [];

    if (benchmarkingMode === 'trade') {
      processed = [...baseFiltered];
    } else {
      const grouped: Record<string, MaterialPriceRecord> = {};
      baseFiltered.forEach(item => {
        if (!grouped[item.genericName]) {
          grouped[item.genericName] = { ...item, id: `generic-${item.genericName}` };
        } else {
          const existing = grouped[item.genericName];
          const totalQty = existing.quantity + item.quantity;
          const avgPrice = (existing.unitPrice * existing.quantity + item.unitPrice * item.quantity) / totalQty;
          
          grouped[item.genericName] = {
            ...existing,
            unitPrice: avgPrice,
            quantity: totalQty,
            totalValue: existing.totalValue + item.totalValue,
            benchmarkPrice: (existing.benchmarkPrice + item.benchmarkPrice) / 2,
            benchmarkMedianVolume: (existing.benchmarkMedianVolume + item.benchmarkMedianVolume) / 2,
            benchmarkMedianContractMonths: Math.round((existing.benchmarkMedianContractMonths + item.benchmarkMedianContractMonths) / 2)
          };
        }
      });
      processed = Object.values(grouped);
    }

    if (sortConfig !== null) {
      processed.sort((a, b) => {
        let aValue: any, bValue: any;

        if (sortConfig.key === 'diff') {
          aValue = (a.unitPrice - a.benchmarkPrice) / a.benchmarkPrice;
          bValue = (b.unitPrice - b.benchmarkPrice) / b.benchmarkPrice;
        } else if (sortConfig.key === 'saving') {
          aValue = (a.unitPrice - a.benchmarkPrice) * a.quantity;
          bValue = (b.unitPrice - b.benchmarkPrice) * b.quantity;
        } else {
          aValue = a[sortConfig.key as keyof MaterialPriceRecord];
          bValue = b[sortConfig.key as keyof MaterialPriceRecord];
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return processed;
  }, [data, searchTerm, benchmarkingMode, filterCategory, filterManufacturer, filterMinSaving, filterHospitalTypes, filterDateRange, filterCustomDateStart, filterCustomDateEnd, sortConfig]);

  // Stats logic based on filtered data
  const stats = useMemo<HospitalStats>(() => {
    const totalSpent = filteredAndSortedData.reduce((acc, curr) => acc + curr.totalValue, 0);
    const potentialSavingsTotal = filteredAndSortedData.reduce((acc, curr) => {
      const diff = curr.unitPrice - curr.benchmarkPrice;
      return diff > 0 ? acc + (diff * curr.quantity) : acc;
    }, 0);
    
    const weightedIndex = filteredAndSortedData.length > 0 ? filteredAndSortedData.reduce((acc, curr) => {
      return acc + (curr.unitPrice / curr.benchmarkPrice) * curr.totalValue;
    }, 0) / totalSpent : 1;

    const topOverpricedItemsCount = filteredAndSortedData.filter(item => 
      (item.unitPrice - item.benchmarkPrice) / item.benchmarkPrice > 0.15
    ).length;

    return {
      totalSpent,
      potentialSavingsTotal,
      priceIndexVsMarket: weightedIndex,
      topOverpricedItemsCount
    };
  }, [filteredAndSortedData]);

  const resetFilters = () => {
    setFilterCategory('All');
    setFilterManufacturer('All');
    setFilterHospitalTypes([]);
    setFilterPriceSources([]);
    setFilterMinSaving(0);
    setSearchTerm('');
    setFilterDateRange('all');
    setFilterCustomDateStart('');
    setFilterCustomDateEnd('');
  };

  const hasActiveFilters = filterCategory !== 'All' || filterManufacturer !== 'All' || filterHospitalTypes.length > 0 || filterPriceSources.length > 0 || filterMinSaving > 0 || filterDateRange !== 'all';

  const filterBarUI = (
    <div className="space-y-4 mb-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Szukaj materiału lub synonimu..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setIsFilterOpen(true)}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all shadow-sm border ${
            hasActiveFilters ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Filter className="w-4 h-4" />
          Zaawansowane filtry
          {hasActiveFilters && (
            <span className="ml-1 w-5 h-5 bg-blue-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold">
              {[
                filterCategory !== 'All',
                filterManufacturer !== 'All',
                filterMinSaving > 0,
                filterHospitalTypes.length > 0,
                filterPriceSources.length > 0,
                filterDateRange !== 'all'
              ].filter(Boolean).length}
            </span>
          )}
        </button>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl text-sm font-bold shadow-sm hover:bg-slate-50 transition-all"
        >
          <Download className="w-4 h-4" />
          Eksportuj dane
        </button>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 animate-in slide-in-from-top-2">
          {filterCategory !== 'All' && (
            <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
              Kategoria: {filterCategory}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilterCategory('All')} />
            </span>
          )}
          {filterManufacturer !== 'All' && (
            <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
              Producent: {filterManufacturer}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilterManufacturer('All')} />
            </span>
          )}
          {filterHospitalTypes.length > 0 && (
            <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
              Typy Szpitali: {filterHospitalTypes.join(', ')}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilterHospitalTypes([])} />
            </span>
          )}
          {filterPriceSources.length > 0 && (
            <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
              Źródła cen: {filterPriceSources.join(', ')}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilterPriceSources([])} />
            </span>
          )}
          {filterMinSaving > 0 && (
            <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
              Oszczędność &gt; {filterMinSaving.toLocaleString()} zł
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilterMinSaving(0)} />
            </span>
          )}
          {filterDateRange !== 'all' && (
            <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
              Data: {
                filterDateRange === 'last7days' ? 'Ostatnie 7 dni' :
                filterDateRange === 'last30days' ? 'Ostatnie 30 dni' :
                filterDateRange === 'thisQuarter' ? 'Ten kwartał' :
                'Niestandardowy'
              }
              <X className="w-3 h-3 cursor-pointer" onClick={() => {
                setFilterDateRange('all');
                setFilterCustomDateStart('');
                setFilterCustomDateEnd('');
              }} />
            </span>
          )}
          <button onClick={resetFilters} className="text-xs text-slate-400 hover:text-slate-600 font-bold underline decoration-dotted ml-2">
            Wyczyść wszystko
          </button>
        </div>
      )}
    </div>
  );

  return (
    <Layout activeView={activeView} setActiveView={setActiveView}>
      {/* Advanced Filter Drawer */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsFilterOpen(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900">Zaawansowane Filtry</h3>
              </div>
              <button onClick={() => setIsFilterOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Kategoria</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setFilterCategory('All')}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${filterCategory === 'All' ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400'}`}
                  >
                    Wszystkie
                  </button>
                  {CATEGORIES.map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${filterCategory === cat ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Producent</label>
                <select 
                  value={filterManufacturer}
                  onChange={(e) => setFilterManufacturer(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
                >
                  {manufacturers.map(m => (
                    <option key={m} value={m}>{m === 'All' ? 'Wszyscy Producenci' : m}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex justify-between">
                  <span>Min. Potencjał Oszczędności</span>
                  <span className="text-blue-600">{filterMinSaving.toLocaleString()} zł</span>
                </label>
                <input 
                  type="range" 
                  min="0" 
                  max="50000" 
                  step="1000"
                  value={filterMinSaving}
                  onChange={(e) => setFilterMinSaving(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                  <span>0 zł</span>
                  <span>50 000+ zł</span>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Zakres Dat (Aktualizacja)</label>
                <select 
                  value={filterDateRange}
                  onChange={(e) => setFilterDateRange(e.target.value as any)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
                >
                  <option value="all">Wszystkie daty</option>
                  <option value="last7days">Ostatnie 7 dni</option>
                  <option value="last30days">Ostatnie 30 dni</option>
                  <option value="thisQuarter">Ten kwartał</option>
                  <option value="custom">Zakres niestandardowy</option>
                </select>
                
                {filterDateRange === 'custom' && (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Od</label>
                      <input 
                        type="date" 
                        value={filterCustomDateStart}
                        onChange={(e) => setFilterCustomDateStart(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Do</label>
                      <input 
                        type="date" 
                        value={filterCustomDateEnd}
                        onChange={(e) => setFilterCustomDateEnd(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Typ Szpitala (Wielowybór)</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Kliniczny', 'Wojewódzki', 'Powiatowy', 'Miejski'].map(type => (
                    <label key={type} className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${filterHospitalTypes.includes(type) ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-blue-400'}`}>
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        checked={filterHospitalTypes.includes(type)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFilterHospitalTypes([...filterHospitalTypes, type]);
                          } else {
                            setFilterHospitalTypes(filterHospitalTypes.filter(t => t !== type));
                          }
                        }}
                      />
                      <span className="text-xs font-bold">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Źródło cen (Wielowybór)</label>
                <div className="grid grid-cols-1 gap-2">
                  {['Przetarg', 'Badanie rynku', 'Ceny katalogowe'].map(source => (
                    <label key={source} className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${filterPriceSources.includes(source) ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-blue-400'}`}>
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        checked={filterPriceSources.includes(source)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFilterPriceSources([...filterPriceSources, source]);
                          } else {
                            setFilterPriceSources(filterPriceSources.filter(s => s !== source));
                          }
                        }}
                      />
                      <span className="text-xs font-bold">{source}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
              <button 
                onClick={resetFilters}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Resetuj
              </button>
              <button 
                onClick={() => setIsFilterOpen(false)}
                className="flex-[2] py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
              >
                Pokaż {filteredAndSortedData.length} wyników
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 font-bold">Inicjalizacja bazy danych MedPrice...</p>
        </div>
      ) : (
        <>
          {activeView === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">Przegląd</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Podsumowanie Twoich zakupów i potencjału optymalizacyjnego.
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                  <button 
                    onClick={() => setBenchmarkingMode('trade')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      benchmarkingMode === 'trade' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    Produkt handlowy
                  </button>
                  <button 
                    onClick={() => setBenchmarkingMode('generic')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      benchmarkingMode === 'generic' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Synonim (Generyk)
                  </button>
                </div>
              </div>

              {filterBarUI}
              <Dashboard 
                data={filteredAndSortedData} 
                stats={stats} 
                selectedHospitalTypes={filterHospitalTypes}
                benchmarkingMode={benchmarkingMode}
                onSelectMaterial={(item) => { 
                  setSelectedItem(item); 
                  setActiveView('benchmarking'); 
                }} 
              />
            </div>
          )}
          {activeView === 'upload' && <FileUpload onDataExtracted={handleDataExtracted} />}
          {activeView === 'recommendations' && <Recommendations recommendations={recommendations} />}
          {activeView === 'optimization' && <CostOptimizationModule data={data} />}

          {activeView === 'benchmarking' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {!selectedItem ? (
                <>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-3xl font-bold text-slate-900">Analiza Porównawcza</h2>
                      <p className="text-sm text-slate-500 mt-1">
                        Analiza Twoich zakupów względem rynkowych median i warunków kontraktowych.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                      <button 
                        onClick={() => setBenchmarkingMode('trade')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          benchmarkingMode === 'trade' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <Package className="w-3.5 h-3.5" />
                        Produkt handlowy
                      </button>
                      <button 
                        onClick={() => setBenchmarkingMode('generic')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          benchmarkingMode === 'generic' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Synonim (Generyk)
                      </button>
                    </div>
                  </div>

                  {filterBarUI}

                  <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-8 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort(benchmarkingMode === 'trade' ? 'name' : 'genericName')}>
                              <div className="flex items-center">
                                {benchmarkingMode === 'trade' ? 'Produkt / Producent' : 'Synonim Produktowy'}
                                {getSortIcon(benchmarkingMode === 'trade' ? 'name' : 'genericName')}
                              </div>
                            </th>
                            <th className="px-6 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort('category')}>
                              <div className="flex items-center">Kategoria {getSortIcon('category')}</div>
                            </th>
                            <th className="px-6 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 text-right cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort('unitPrice')}>
                              <div className="flex items-center justify-end">Twoja Cena {getSortIcon('unitPrice')}</div>
                            </th>
                            <th className="px-6 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 text-right cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort('benchmarkPrice')}>
                              <div className="flex items-center justify-end">Benchmark Rynkowy {getSortIcon('benchmarkPrice')}</div>
                            </th>
                            <th className="px-6 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 text-center cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort('diff')}>
                              <div className="flex items-center justify-center">Efektywność {getSortIcon('diff')}</div>
                            </th>
                            <th className="px-6 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 text-center cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort('updatedAt')}>
                              <div className="flex items-center justify-center">Aktualizacja {getSortIcon('updatedAt')}</div>
                            </th>
                            <th className="px-8 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 text-right cursor-pointer hover:text-blue-600 transition-colors" onClick={() => requestSort('saving')}>
                              <div className="flex items-center justify-end">Potencjał {getSortIcon('saving')}</div>
                            </th>
                            <th className="px-4 py-5"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {filteredAndSortedData.map((item) => {
                            const diff = ((item.unitPrice - item.benchmarkPrice) / item.benchmarkPrice) * 100;
                            const saving = (item.unitPrice - item.benchmarkPrice) * item.quantity;
                            
                            return (
                              <tr key={item.id} onClick={() => setSelectedItem(item)} className="hover:bg-blue-50/40 transition-all cursor-pointer group">
                                <td className="px-8 py-6">
                                  <div className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                                    {benchmarkingMode === 'trade' ? item.name : item.genericName}
                                  </div>
                                  <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                                    {benchmarkingMode === 'trade' ? item.manufacturer : `Grupa: ${item.category}`}
                                  </div>
                                </td>
                                <td className="px-6 py-6 text-sm text-slate-600 font-medium">{item.category}</td>
                                <td className="px-6 py-6 text-right">
                                  <div className="text-sm font-black text-slate-900">{item.unitPrice.toFixed(2)} zł</div>
                                  <div className="text-[10px] text-slate-400">{item.quantity.toLocaleString()} szt.</div>
                                </td>
                                <td className="px-6 py-6 text-right">
                                  <div className="text-sm font-black text-blue-600">{item.benchmarkPrice.toFixed(2)} zł</div>
                                  <div className="text-[10px] text-slate-400 flex flex-col items-end leading-tight mt-0.5">
                                      <span>Mediana: {item.benchmarkMedianVolume?.toLocaleString()} szt.</span>
                                      <span className="flex items-center gap-1 text-slate-500 font-bold uppercase tracking-tighter">
                                        <Clock className="w-2.5 h-2.5" />
                                        {item.benchmarkMedianContractMonths} m-cy
                                      </span>
                                  </div>
                                </td>
                                <td className="px-6 py-6">
                                  <div className="flex flex-col items-center gap-1">
                                    <div className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                      diff > 10 ? 'bg-rose-100 text-rose-700' : 
                                      diff > 0 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                                    }`}>
                                      {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
                                    </div>
                                    <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                                      <div className={`h-full ${diff > 0 ? 'bg-rose-500' : 'bg-green-500'}`} style={{ width: `${Math.min(Math.abs(diff) * 2, 100)}%` }}></div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-6 text-center text-xs font-medium text-slate-500">
                                  {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString('pl-PL') : '-'}
                                </td>
                                <td className={`px-8 py-6 text-right font-black text-sm ${saving > 0 ? 'text-rose-600' : 'text-green-600'}`}>
                                  {saving > 0 ? `+${saving.toLocaleString()} zł` : `${saving.toLocaleString()} zł`}
                                </td>
                                <td className="px-4 py-6 text-slate-300 group-hover:text-blue-50 text-right">
                                  <ChevronRight className="w-5 h-5 inline group-hover:translate-x-1 transition-transform" />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {filteredAndSortedData.length === 0 && (
                      <div className="py-24 text-center">
                        <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                          <Search className="w-6 h-6" />
                        </div>
                        <p className="text-slate-500 font-bold">Brak wyników</p>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <ItemDetailView 
                  item={selectedItem} 
                  onBack={() => setSelectedItem(null)} 
                  selectedHospitalTypes={filterHospitalTypes}
                />
              )}
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

export default App;
