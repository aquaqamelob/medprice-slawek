
import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  Target, 
  Layers, 
  ArrowRight, 
  AlertTriangle, 
  CheckCircle2, 
  BarChart3,
  DollarSign,
  Zap
} from 'lucide-react';
import { MaterialPriceRecord } from '../types';

interface CostOptimizationModuleProps {
  data: MaterialPriceRecord[];
}

interface OptimizationInsight {
  id: string;
  type: 'consolidation' | 'switching' | 'renegotiation' | 'rationalization';
  title: string;
  description: string;
  potentialSavings: number;
  impact: 'High' | 'Medium' | 'Low';
  actionItems: string[];
  affectedItems: string[];
}

const CostOptimizationModule: React.FC<CostOptimizationModuleProps> = ({ data }) => {
  const insights = useMemo(() => {
    const results: OptimizationInsight[] = [];

    // 1. Volume Consolidation Insight
    // Group by genericName and check if multiple manufacturers are used
    const genericGroups: Record<string, MaterialPriceRecord[]> = {};
    data.forEach(item => {
      if (!genericGroups[item.genericName]) genericGroups[item.genericName] = [];
      genericGroups[item.genericName].push(item);
    });

    let consolidationPotential = 0;
    const consolidationItems: string[] = [];
    
    Object.entries(genericGroups).forEach(([generic, items]) => {
      const uniqueManufacturers = new Set(items.map(i => i.manufacturer));
      if (uniqueManufacturers.size > 1) {
        // Potential saving: assume we can get the best price among them for all
        const bestPrice = Math.min(...items.map(i => i.unitPrice));
        const currentTotal = items.reduce((acc, i) => acc + i.totalValue, 0);
        const totalQuantity = items.reduce((acc, i) => acc + i.quantity, 0);
        const potentialTotal = bestPrice * totalQuantity;
        const saving = currentTotal - potentialTotal;
        
        if (saving > 1000) {
          consolidationPotential += saving;
          consolidationItems.push(generic);
        }
      }
    });

    if (consolidationPotential > 0) {
      results.push({
        id: 'opt-1',
        type: 'consolidation',
        title: 'Konsolidacja Wolumenu Generycznego',
        description: `Wykryto ${consolidationItems.length} grup produktów generycznych kupowanych od wielu dostawców. Standaryzacja na jednego dostawcę pozwoli na uzyskanie lepszych warunków handlowych.`,
        potentialSavings: consolidationPotential,
        impact: consolidationPotential > 50000 ? 'High' : 'Medium',
        actionItems: [
          'Wybierz preferowanego dostawcę dla każdej grupy generycznej',
          'Przeprowadź zapytanie ofertowe na skonsolidowany wolumen',
          'Zaktualizuj receptariusz szpitalny'
        ],
        affectedItems: consolidationItems.slice(0, 5)
      });
    }

    // 2. Generic Switching (Trade to Generic/Benchmark)
    const overpricedItems = data.filter(i => i.unitPrice > i.benchmarkPrice * 1.15);
    const switchingPotential = overpricedItems.reduce((acc, i) => acc + (i.unitPrice - i.benchmarkPrice) * i.quantity, 0);
    
    if (overpricedItems.length > 0) {
      results.push({
        id: 'opt-2',
        type: 'switching',
        title: 'Optymalizacja Zamienników',
        description: `Zidentyfikowano ${overpricedItems.length} pozycji, których cena znacznie odbiega od benchmarku rynkowego. Przejście na produkty o cenie rynkowej wygeneruje natychmiastowe oszczędności.`,
        potentialSavings: switchingPotential,
        impact: 'High',
        actionItems: [
          'Zweryfikuj dostępność tańszych zamienników o tym samym składzie',
          'Skonsultuj się z ordynatorami w sprawie dopuszczenia zamienników',
          'Sprawdź aktualne przetargi centralne'
        ],
        affectedItems: overpricedItems.map(i => i.name).slice(0, 5)
      });
    }

    // 3. Renegotiation Strategy
    const highValueItems = [...data].sort((a, b) => b.totalValue - a.totalValue).slice(0, 10);
    const renegotiationItems = highValueItems.filter(i => i.unitPrice > i.benchmarkPrice);
    const renegotiationPotential = renegotiationItems.reduce((acc, i) => acc + (i.unitPrice - i.benchmarkPrice) * i.quantity, 0);

    if (renegotiationItems.length > 0) {
      results.push({
        id: 'opt-3',
        type: 'renegotiation',
        title: 'Strategia Renegocjacji Kluczowych Kontraktów',
        description: `Skupienie się na 10 największych pozycjach kosztowych, które są powyżej benchmarku, pozwoli na najszybszy zwrot z inwestycji w proces negocjacyjny.`,
        potentialSavings: renegotiationPotential,
        impact: 'High',
        actionItems: [
          'Przygotuj raport porównawczy dla wybranych dostawców',
          'Zaplanuj spotkania negocjacyjne z TOP 3 dostawcami',
          'Wykorzystaj argument wolumenu rynkowego w rozmowach'
        ],
        affectedItems: renegotiationItems.map(i => i.name).slice(0, 5)
      });
    }

    // 4. Vendor Rationalization
    const categoryVendors: Record<string, Set<string>> = {};
    data.forEach(i => {
      if (!categoryVendors[i.category]) categoryVendors[i.category] = new Set();
      categoryVendors[i.category].add(i.manufacturer);
    });

    const complexCategories = Object.entries(categoryVendors)
      .filter(([_, vendors]) => vendors.size > 5)
      .map(([cat, _]) => cat);

    if (complexCategories.length > 0) {
      results.push({
        id: 'opt-4',
        type: 'rationalization',
        title: 'Racjonalizacja Bazy Dostawców',
        description: `W kategoriach takich jak ${complexCategories.join(', ')} korzystasz z ponad 5 różnych producentów. Redukcja liczby dostawców obniży koszty procesowe i logistyczne.`,
        potentialSavings: 15000, // Estimated process saving
        impact: 'Low',
        actionItems: [
          'Analiza ABC dostawców w wybranych kategoriach',
          'Wprowadzenie umów ramowych z kluczowymi partnerami',
          'Uproszczenie procesu składania zamówień'
        ],
        affectedItems: complexCategories
      });
    }

    return results;
  }, [data]);

  const totalPotential = insights.reduce((acc, i) => acc + i.potentialSavings, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Strategie Optymalizacji</h2>
          <p className="text-slate-500">Konkretne działania oparte na analizie Twoich danych zakupowych.</p>
        </div>
        <div className="bg-blue-600 text-white px-6 py-4 rounded-3xl shadow-lg shadow-blue-200 flex items-center gap-4">
          <div className="p-2 bg-white/20 rounded-xl">
            <Zap className="w-6 h-6 fill-white" />
          </div>
          <div>
            <p className="text-xs text-blue-100 font-medium uppercase tracking-wider">Całkowity Potencjał</p>
            <p className="text-2xl font-black">{totalPotential.toLocaleString()} zł <span className="text-sm font-normal text-blue-100">/ rok</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {insights.map((insight) => (
          <div key={insight.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-all">
            <div className="p-8 flex-1">
              <div className="flex items-start justify-between mb-6">
                <div className={`p-4 rounded-2xl ${
                  insight.type === 'consolidation' ? 'bg-indigo-50 text-indigo-600' :
                  insight.type === 'switching' ? 'bg-emerald-50 text-emerald-600' :
                  insight.type === 'renegotiation' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-600'
                }`}>
                  {insight.type === 'consolidation' && <Layers className="w-6 h-6" />}
                  {insight.type === 'switching' && <Target className="w-6 h-6" />}
                  {insight.type === 'renegotiation' && <TrendingUp className="w-6 h-6" />}
                  {insight.type === 'rationalization' && <BarChart3 className="w-6 h-6" />}
                </div>
                <div className="text-right">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                    insight.impact === 'High' ? 'bg-rose-100 text-rose-700' :
                    insight.impact === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    Impact: {insight.impact}
                  </span>
                  <p className="text-2xl font-black text-slate-900 mt-2">+{insight.potentialSavings.toLocaleString()} zł</p>
                </div>
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-3">{insight.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">{insight.description}</p>

              <div className="space-y-3 mb-8">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kluczowe Działania</p>
                {insight.actionItems.map((action, idx) => (
                  <div key={idx} className="flex items-center gap-3 group/item">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-sm text-slate-700 font-medium">{action}</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 rounded-2xl p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Przykładowe Pozycje</p>
                <div className="flex flex-wrap gap-2">
                  {insight.affectedItems.map((item, idx) => (
                    <span key={idx} className="bg-white px-3 py-1 rounded-lg text-[11px] font-bold text-slate-600 border border-slate-200">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <button className="w-full py-5 bg-slate-50 border-t border-slate-100 text-slate-900 font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition-all group">
              Uruchom Analizę Szczegółową
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <h3 className="text-3xl font-bold mb-4">Potrzebujesz wsparcia w negocjacjach?</h3>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Nasi eksperci mogą przygotować dla Ciebie dedykowany raport negocjacyjny zawierający szczegółowe dane o cenach transakcyjnych w Twoim regionie.
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="bg-blue-600 hover:bg-blue-500 px-8 py-4 rounded-2xl font-bold transition-all flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Zamów Raport Ekspercki
            </button>
            <button className="bg-white/10 hover:bg-white/20 px-8 py-4 rounded-2xl font-bold transition-all border border-white/10">
              Skontaktuj się z analitykiem
            </button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full opacity-10 pointer-events-none">
          <TrendingUp className="w-full h-full" />
        </div>
      </div>
    </div>
  );
};

export default CostOptimizationModule;
