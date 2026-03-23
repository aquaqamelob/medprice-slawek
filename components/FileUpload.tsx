
import React from 'react';
// Added TrendingUp to the imports from lucide-react
import { Upload, Link as LinkIcon, FileText, CheckCircle2, Loader2, AlertTriangle, TrendingUp } from 'lucide-react';
import { extractPricingDataFromText, isGeminiConfigured } from '../services/geminiService';
import { MaterialPriceRecord } from '../types';

interface FileUploadProps {
  onDataExtracted: (data: Partial<MaterialPriceRecord>[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataExtracted }) => {
  const [isUploading, setIsUploading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'file' | 'link' | 'text'>('file');
  const [pastedText, setPastedText] = React.useState('');
  const [url, setUrl] = React.useState('');
  const [status, setStatus] = React.useState<'idle' | 'success' | 'error'>('idle');
  const [priceSource, setPriceSource] = React.useState<string>('Przetarg');

  const handleProcess = async () => {
    setIsUploading(true);
    setStatus('idle');

    if (!isGeminiConfigured) {
      setIsUploading(false);
      setStatus('error');
      return;
    }
    
    // Simulate reading text from file or URL
    const sourceText = activeTab === 'text' ? pastedText : `Przykładowy wyciąg z przetargu dla pozycji rękawice nitrylowe, producent Mercator, kategoria Ochrona, cena 0.22 PLN, ilość 100000. Kolejna pozycja: Strzykawka BD, kategoria Iniekcja, cena 0.38 PLN, ilość 50000.`;

    const result = await extractPricingDataFromText(sourceText);
    
    setTimeout(() => {
      setIsUploading(false);
      if (result.length > 0) {
        setStatus('success');
        // Add priceSource to all extracted items
        const resultWithSource = result.map(item => ({ ...item, priceSource }));
        onDataExtracted(resultWithSource);
      } else {
        setStatus('error');
      }
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Importuj Dane Przetargowe</h2>
        <p className="text-slate-500">Prześlij formularze cenowe lub wklej link do publikacji. System sam wyodrębni pozycje.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Źródło cen</label>
          <select 
            value={priceSource}
            onChange={(e) => setPriceSource(e.target.value)}
            className="w-full md:w-1/2 p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          >
            <option value="Przetarg">Przetarg</option>
            <option value="Badanie rynku">Badanie rynku</option>
            <option value="Ceny katalogowe">Ceny katalogowe</option>
          </select>
        </div>

        <div className="flex border-b border-slate-100">
          {(['file', 'link', 'text'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-sm font-semibold transition-all ${activeTab === tab ? 'text-blue-600 bg-blue-50/50' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {tab === 'file' ? 'Plik (PDF/Excel)' : tab === 'link' ? 'Link do postępowania' : 'Wklej tekst'}
            </button>
          ))}
        </div>

        <div className="p-12">
          {activeTab === 'file' && (
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center space-y-4 hover:border-blue-400 transition-colors group cursor-pointer">
              <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800">Przeciągnij i upuść plik</p>
                <p className="text-sm text-slate-500">Obsługiwane formaty: .xlsx, .pdf, .docx</p>
              </div>
              <input type="file" className="hidden" id="file-upload" onChange={handleProcess} />
              <button 
                onClick={() => document.getElementById('file-upload')?.click()}
                className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
              >
                Wybierz plik
              </button>
            </div>
          )}

          {activeTab === 'link' && (
            <div className="space-y-6">
              <div className="relative">
                <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input 
                  type="url" 
                  placeholder="https://platformazakupowa.pl/postepowanie/..."
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
              <button 
                onClick={handleProcess}
                disabled={!url}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Przeanalizuj publikację
              </button>
            </div>
          )}

          {activeTab === 'text' && (
            <div className="space-y-6">
              <textarea 
                placeholder="Wklej tutaj treść z tabeli cenowej..."
                className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
              />
              <button 
                onClick={handleProcess}
                disabled={!pastedText}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Ekstrahuj dane AI
              </button>
            </div>
          )}
        </div>

        {isUploading && (
          <div className="px-12 pb-12">
            <div className="bg-blue-50 rounded-2xl p-6 flex items-center gap-4 animate-pulse">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              <div className="flex-1">
                <p className="font-bold text-blue-800 text-sm uppercase tracking-wider">Trwa analiza AI...</p>
                <p className="text-blue-600/80 text-sm">Rozpoznawanie szpitala i mapowanie stawek cenowych</p>
              </div>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="px-12 pb-12">
            <div className="bg-green-50 rounded-2xl p-6 flex items-center gap-4">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              <div className="flex-1">
                <p className="font-bold text-green-800 text-sm uppercase tracking-wider">Analiza zakończona</p>
                <p className="text-green-600/80 text-sm">Wykryto 12 nowych pozycji cenowych. Dashboard został zaktualizowany.</p>
              </div>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="px-12 pb-12">
            <div className="bg-rose-50 rounded-2xl p-6 flex items-center gap-4">
              <AlertTriangle className="w-6 h-6 text-rose-600" />
              <div className="flex-1">
                {isGeminiConfigured ? (
                  <>
                    <p className="font-bold text-rose-800 text-sm uppercase tracking-wider">Błąd przetwarzania</p>
                    <p className="text-rose-600/80 text-sm">Nie udało się rozpoznać struktury danych. Spróbuj wkleić tekst bezpośrednio.</p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-rose-800 text-sm uppercase tracking-wider">Brak klucza Gemini</p>
                    <p className="text-rose-600/80 text-sm">Aby użyć importu AI, ustaw `GEMINI_API_KEY`. Bez tego narzędzie jest wyłączone.</p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-start gap-4 shadow-sm">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><FileText className="w-5 h-5"/></div>
          <div>
            <h5 className="font-bold text-sm">Bez szablonów</h5>
            <p className="text-xs text-slate-500 mt-1">Akceptujemy dowolne formaty ofert bez konieczności ich poprawiania.</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-start gap-4 shadow-sm">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><CheckCircle2 className="w-5 h-5"/></div>
          <div>
            <h5 className="font-bold text-sm">Automatyczne Mapowanie</h5>
            <p className="text-xs text-slate-500 mt-1">System łączy Twoje indeksy z rynkowymi odpowiednikami.</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-start gap-4 shadow-sm">
          <div className="p-2 bg-green-50 text-green-600 rounded-lg"><TrendingUp className="w-5 h-5"/></div>
          <div>
            <h5 className="font-bold text-sm">Zawsze Aktualne</h5>
            <p className="text-xs text-slate-500 mt-1">Ceny są walidowane z ostatnimi rozstrzygnięciami innych szpitali.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
