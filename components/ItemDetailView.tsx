
import React, { useState, useMemo } from 'react';
import { ArrowLeft, Activity, ShieldAlert, TrendingDown, Target, ExternalLink, Globe, Info, RefreshCw } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, Cell, ReferenceLine } from 'recharts';
import { MaterialPriceRecord, HospitalBenchmark } from '../types';

interface ItemDetailViewProps {
  item: MaterialPriceRecord;
  onBack: () => void;
  selectedHospitalTypes: string[];
}

const ItemDetailView: React.FC<ItemDetailViewProps> = ({ item, onBack, selectedHospitalTypes }) => {
  const [isCurrencyNormalized, setIsCurrencyNormalized] = useState(false);
  
  const marketData: (HospitalBenchmark & { hospitalName: string })[] = useMemo(() => {
    const allData = [
      { hospitalName: 'Szpital Uniwersytecki nr 1', hospitalType: 'Kliniczny', price: item.unitPrice * 0.85, volume: item.quantity * 2.1, date: '2024-01-15', isAnonymous: false },
      { hospitalName: 'Anonimowy Szpital', hospitalType: 'Wojewódzki', price: item.unitPrice * 0.88, volume: item.quantity * 0.8, date: '2023-12-10', isAnonymous: true },
      { hospitalName: 'Szpital Kliniczny im. Jurasza', hospitalType: 'Kliniczny', price: item.unitPrice * 0.92, volume: item.quantity * 1.5, date: '2024-01-05', isAnonymous: false },
      { hospitalName: 'Szpital Powiatowy w Wołominie', hospitalType: 'Powiatowy', price: item.unitPrice * 1.05, volume: item.quantity * 0.3, date: '2024-02-01', isAnonymous: false },
      { hospitalName: 'Anonimowy Szpital', hospitalType: 'Kliniczny', price: item.unitPrice * 0.98, volume: item.quantity * 1.2, date: '2024-01-20', isAnonymous: true },
      { hospitalName: 'Miejski Szpital Zespolony', hospitalType: 'Miejski', price: item.unitPrice * 1.10, volume: item.quantity * 0.5, date: '2024-01-05', isAnonymous: false },
      { hospitalName: 'Twój Szpital', hospitalType: 'Kliniczny', price: item.unitPrice, volume: item.quantity, date: '2024-02-15', isUserHospital: true, isAnonymous: false },
    ] as (HospitalBenchmark & { hospitalName: string })[];

    if (selectedHospitalTypes.length === 0) return allData;
    return allData.filter(d => d.isUserHospital || selectedHospitalTypes.includes(d.hospitalType));
  }, [item, selectedHospitalTypes]);

  // Kursy walut (mock) - w rzeczywistości pobierane z API NBP
  const exchangeRate = 4.3412; // EUR/PLN z dnia oferty
  const currentRate = 4.2850; // Dzisiejszy kurs

  // Funkcja ujednolicająca cenę (jeśli oferta była np. w EUR, a chcemy porównać realny koszt po kursie dnia)
  const getDisplayPrice = (p: number) => {
    if (!isCurrencyNormalized) return p;
    // Symulacja: urealniamy cenę o zmianę kursu waluty (polska specyfika importu medycznego)
    return p * (currentRate / exchangeRate);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs">
          <div className="flex items-center justify-between gap-4 mb-1">
            <p className="font-bold">{data.hospitalName}</p>
            {data.isAnonymous && (
              <span className="px-1.5 py-0.5 bg-white text-slate-900 text-[8px] rounded-sm uppercase font-black tracking-tighter shadow-sm">Anonim</span>
            )}
          </div>
          <p className="text-[10px] text-slate-400 mb-1 italic">Typ: {data.hospitalType}</p>
          <p>Cena (100j.): <span className="text-blue-400">{(getDisplayPrice(data.price) * 100).toFixed(2)} zł</span></p>
          <p>Wolumen roczny: <span className="text-blue-400">{data.volume.toLocaleString()} szt.</span></p>
          <p className="text-slate-400 mt-1">Data: {data.date}</p>
        </div>
      );
    }
    return null;
  };

  const bestPrice = Math.min(...marketData.map(d => d.price));
  const potentialSavings = (getDisplayPrice(item.unitPrice) - getDisplayPrice(bestPrice)) * item.quantity;

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-medium group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Wróć do analizy kategorii
        </button>

        <div className="flex items-center gap-2">
           <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 flex items-center gap-3 shadow-sm">
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-400 font-bold uppercase leading-none">Kurs EUR/PLN</span>
                <span className="text-xs font-black text-slate-700">{currentRate.toFixed(4)}</span>
              </div>
              <button 
                onClick={() => setIsCurrencyNormalized(!isCurrencyNormalized)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                  isCurrencyNormalized 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Globe className={`w-3 h-3 ${isCurrencyNormalized ? 'animate-spin-slow' : ''}`} />
                {isCurrencyNormalized ? 'Waluta: Ujednolicona' : 'Ujednolic wg kursu'}
              </button>
           </div>
        </div>
      </div>

      {/* Header Summary */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {item.category}
                </span>
                <span className="text-slate-400 text-sm font-medium">ID: {item.id}</span>
                {isCurrencyNormalized && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded">
                    <RefreshCw className="w-3 h-3" />
                    SKORYGOWANO O KURS WALUTY
                  </span>
                )}
              </div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-1">{item.name}</h2>
              <p className="text-lg text-slate-500 font-medium">Producent: <span className="text-slate-900">{item.manufacturer}</span></p>
            </div>
            <div className="bg-white p-8 rounded-3xl border border-slate-100 min-w-[280px] shadow-sm">
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.1em] mb-2">
                {isCurrencyNormalized ? 'Cena (100j.) po ujednoliceniu' : 'Twoja Cena (100j.) Netto'}
              </p>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-4xl font-black text-slate-900">{(getDisplayPrice(item.unitPrice) * 100).toFixed(2)} zł</span>
                <span className="text-slate-400 font-bold text-sm">/ 100j.</span>
              </div>
              <div className="space-y-3 pt-4 border-t border-slate-50">
                <div className="flex justify-between text-[10px] font-black">
                  <span className="text-slate-400 uppercase tracking-wider">Wolumen roczny</span>
                  <span className="text-slate-900">{item.quantity.toLocaleString()} szt.</span>
                </div>
                <div className="flex justify-between text-[10px] font-black">
                  <span className="text-slate-400 uppercase tracking-wider">Czas umowy</span>
                  <span className="text-slate-900">{(item.benchmarkMedianContractMonths / 12).toFixed(1)} lat</span>
                </div>
              </div>
              {isCurrencyNormalized && (
                <p className="text-[10px] text-slate-400 mt-2 italic">Oryginał: {(item.unitPrice * 100).toFixed(2)} PLN / 100j.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scatter Plot */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                Mapa Rynkowa: Cena vs Wolumen
              </h4>
              <p className="text-sm text-slate-500">Porównanie z uwzględnieniem skali zakupów</p>
            </div>
            <div className="flex gap-4 text-[10px] font-bold uppercase">
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-600" /> Ty</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-slate-300" /> Rynek</div>
            </div>
          </div>
          
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  type="number" 
                  dataKey="volume" 
                  name="Wolumen" 
                  unit=" szt." 
                  axisLine={false}
                  tickLine={false}
                  tick={{fill: '#94a3b8', fontSize: 11}}
                  label={{ value: 'Wolumen roczny', position: 'insideBottom', offset: -10, fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                />
                <YAxis 
                  type="number" 
                  dataKey="price" 
                  name="Cena" 
                  unit=" zł" 
                  axisLine={false}
                  tickLine={false}
                  tick={{fill: '#94a3b8', fontSize: 11}}
                  domain={['dataMin - 0.05', 'dataMax + 0.05']}
                  tickFormatter={(val) => isCurrencyNormalized ? ((val * (currentRate/exchangeRate)) * 100).toFixed(2) : (val * 100).toFixed(2)}
                />
                <ZAxis type="number" range={[100, 400]} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine 
                  y={item.benchmarkPrice} 
                  stroke="#94a3b8" 
                  strokeDasharray="5 5" 
                  label={{ 
                    value: isCurrencyNormalized ? 'Średnia skorygowana' : 'Średnia rynkowa', 
                    position: 'right', 
                    fill: '#94a3b8', 
                    fontSize: 10 
                  }} 
                />
                <Scatter name="Hospitals" data={marketData}>
                  {marketData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.isUserHospital ? '#2563eb' : '#cbd5e1'}
                      stroke={entry.isUserHospital ? '#bfdbfe' : '#f1f5f9'}
                      strokeWidth={entry.isUserHospital ? 8 : 2}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-4">
            <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800 leading-relaxed">
              <strong>Informacja o walucie:</strong> Produkty z tej kategorii (Import) są wrażliwe na kurs EUR. 
              {isCurrencyNormalized ? (
                <span> Obecny widok urealnia ceny historyczne do dzisiejszego kursu <strong>{currentRate}</strong>, co pozwala na obiektywne porównanie ofert z różnych okresów.</span>
              ) : (
                <span> Kliknij "Ujednolic wg kursu", aby wyeliminować wpływ inflacji walutowej na wynik benchmarkingu.</span>
              )}
            </div>
          </div>
        </div>

        {/* Comparison Side */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl shadow-blue-900/20">
            <h4 className="font-bold mb-6 flex items-center gap-2 text-blue-400">
              <ShieldAlert className="w-5 h-5" />
              Ranking wg Ceny {isCurrencyNormalized ? 'Skorygowanej' : 'Realnej'}
            </h4>
            <div className="space-y-4">
              {marketData.sort((a,b) => a.price - b.price).map((m, idx) => (
                <div key={idx} className={`flex items-center justify-between p-3 rounded-xl border ${m.isUserHospital ? 'bg-blue-600 border-blue-400' : 'bg-white/5 border-white/10'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${m.isUserHospital ? 'bg-white text-blue-600' : 'bg-slate-800 text-slate-400'}`}>
                      {idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold">{m.hospitalName}</p>
                        {m.isAnonymous && (
                          <span className="px-1.5 py-0.5 bg-white text-slate-900 text-[8px] rounded-sm uppercase font-black tracking-tighter shadow-sm">Anonim</span>
                        )}
                      </div>
                      <p className="text-[10px] opacity-60">{m.hospitalType} • {m.volume.toLocaleString()} szt. / rok</p>
                    </div>
                  </div>
                  <p className="font-black">{(getDisplayPrice(m.price) * 100).toFixed(2)} zł</p>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-white/10">
              <p className="text-xs text-slate-400 uppercase font-bold mb-1">Potencjał po korekcie kursu</p>
              <p className="text-3xl font-black text-green-400">{potentialSavings.toLocaleString()} zł</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailView;
