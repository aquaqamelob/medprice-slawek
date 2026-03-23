
import React from 'react';
import { Lightbulb, ArrowRight, Wallet, ShieldCheck, Zap, Loader2, AlertCircle, X, Info, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Recommendation } from '../types';

interface RecommendationsProps {
  recommendations: Recommendation[];
}

const Recommendations: React.FC<RecommendationsProps> = ({ recommendations }) => {
  const [isLoading, setIsLoading] = React.useState(recommendations.length === 0);
  const [selectedRec, setSelectedRec] = React.useState<Recommendation | null>(null);

  // Simple effect to stop loading if recommendations appear or after a timeout
  React.useEffect(() => {
    if (recommendations.length > 0) {
      setIsLoading(false);
    } else {
      const timer = setTimeout(() => setIsLoading(false), 8000); // 8s timeout
      return () => clearTimeout(timer);
    }
  }, [recommendations]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Inteligentne Wnioski</h2>
          <p className="text-slate-500">Algorytmy AI przeanalizowały Twój portfel zakupowy pod kątem oszczędności.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full font-bold text-sm">
          <Zap className="w-4 h-4 fill-blue-700" />
          Gotowe rekomendacje
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {isLoading ? (
            <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
              <p className="text-slate-900 font-bold text-lg">Przetwarzanie danych przez AI...</p>
              <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
                Trwa analiza Twojego portfela zakupowego względem aktualnych benchmarków rynkowych.
              </p>
            </div>
          ) : recommendations.length > 0 ? (
            recommendations.map((rec) => (
              <div key={rec.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${
                      rec.priority === 'high' ? 'bg-rose-50 text-rose-600' : 
                      rec.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      <Lightbulb className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900">{rec.title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                         <span className={`text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded ${
                           rec.priority === 'high' ? 'bg-rose-100 text-rose-700' : 
                           rec.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                         }`}>
                           Priorytet: {rec.priority === 'high' ? 'Wysoki' : rec.priority === 'medium' ? 'Średni' : 'Niski'}
                         </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-400">Możliwa oszczędność</p>
                    <p className="text-2xl font-black text-slate-900">{rec.potentialSavings.toLocaleString()} zł</p>
                  </div>
                </div>
                
                <p className="text-slate-600 leading-relaxed mb-6">
                  {rec.description}
                </p>

                <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                        H{i}
                      </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-50 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                      +12
                    </div>
                    <span className="ml-4 text-xs text-slate-400 self-center">Szpitale o podobnym profilu stosują to rozwiązanie</span>
                  </div>
                  <button 
                    onClick={() => setSelectedRec(rec)}
                    className="flex items-center gap-2 text-blue-600 font-bold group-hover:gap-4 transition-all"
                  >
                    Szczegóły analizy
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white p-12 rounded-3xl border border-rose-100 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8" />
              </div>
              <p className="text-slate-900 font-bold text-lg">Brak nowych rekomendacji</p>
              <p className="text-slate-500 text-sm mt-2 max-w-sm">
                Nie udało się wygenerować rekomendacji. Może to wynikać z chwilowego przeciążenia serwerów AI lub braku danych o odchyleniach.
              </p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
              >
                Odśwież dane
              </button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl shadow-blue-900/10">
            <h4 className="text-lg font-bold mb-6">Podsumowanie Potencjału</h4>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-white/10 rounded-xl"><Wallet className="w-5 h-5 text-blue-400"/></div>
                <div>
                  <p className="text-xs text-slate-400">Suma oszczędności</p>
                  <p className="text-xl font-bold">
                    {recommendations.reduce((acc, curr) => acc + curr.potentialSavings, 0).toLocaleString()} zł 
                    <span className="text-xs font-normal text-slate-500 ml-1">/ rok</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-2 bg-white/10 rounded-xl"><ShieldCheck className="w-5 h-5 text-green-400"/></div>
                <div>
                  <p className="text-xs text-slate-400">Status weryfikacji</p>
                  <p className="text-xl font-bold">Zgodne z benchmarkiem</p>
                </div>
              </div>
            </div>
            <button className="w-full mt-8 bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20">
              Eksportuj Raport PDF
            </button>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900 mb-4">Wskazówki Działania</h4>
            <ul className="space-y-4">
              <li className="flex gap-3 text-sm">
                <div className="w-5 h-5 bg-green-50 text-green-600 rounded flex-shrink-0 flex items-center justify-center font-bold">1</div>
                <p className="text-slate-600">Przygotuj aneks do umowy na pozycje o największym odchyleniu.</p>
              </li>
              <li className="flex gap-3 text-sm">
                <div className="w-5 h-5 bg-green-50 text-green-600 rounded flex-shrink-0 flex items-center justify-center font-bold">2</div>
                <p className="text-slate-600">Wykorzystaj medianę czasu kontraktu jako argument w negocjacjach.</p>
              </li>
              <li className="flex gap-3 text-sm">
                <div className="w-5 h-5 bg-green-50 text-green-600 rounded flex-shrink-0 flex items-center justify-center font-bold">3</div>
                <p className="text-slate-600">Rozważ konsolidację wolumenu z innymi szpitalami w sieci.</p>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedRec && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRec(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 md:p-10">
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 rounded-2xl ${
                      selectedRec.priority === 'high' ? 'bg-rose-50 text-rose-600' : 
                      selectedRec.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      <Lightbulb className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-900">{selectedRec.title}</h3>
                      <span className={`inline-block mt-2 text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full ${
                        selectedRec.priority === 'high' ? 'bg-rose-100 text-rose-700' : 
                        selectedRec.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        Priorytet: {selectedRec.priority === 'high' ? 'Wysoki' : selectedRec.priority === 'medium' ? 'Średni' : 'Niski'}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedRec(null)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        Kontekst Rynkowy
                      </h4>
                      <p className="text-slate-600 leading-relaxed">
                        {selectedRec.description}
                      </p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-500 mb-1">Potencjał oszczędności</p>
                      <p className="text-3xl font-black text-slate-900">{selectedRec.potentialSavings.toLocaleString()} zł <span className="text-sm font-normal text-slate-400">/ rok</span></p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Rekomendowane Kroki</h4>
                    <div className="space-y-4">
                      {[
                        "Weryfikacja aktualnych warunków handlowych u dostawcy.",
                        "Analiza wolumenu zakupowego z ostatnich 12 miesięcy.",
                        "Przygotowanie zapytania ofertowego do alternatywnych źródeł.",
                        "Konsultacja z działem medycznym w sprawie zamienników."
                      ].map((step, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <div className="mt-1 bg-green-50 text-green-600 p-0.5 rounded">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                          <p className="text-sm text-slate-700 font-medium leading-snug">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all">
                    Wdróż rekomendację
                  </button>
                  <button 
                    onClick={() => setSelectedRec(null)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Zamknij
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Recommendations;
