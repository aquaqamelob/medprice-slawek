
export type HospitalType = 'Kliniczny' | 'Wojewódzki' | 'Powiatowy' | 'Miejski';

export interface HospitalBenchmark {
  hospitalName?: string;
  isAnonymous: boolean;
  hospitalType: HospitalType;
  price: number;
  volume: number;
  date: string;
  isUserHospital?: boolean;
}

export interface MaterialPriceRecord {
  id: string;
  name: string; // Nazwa handlowa
  genericName: string; // Synonim / Nazwa generyczna
  category: string;
  manufacturer: string;
  unitPrice: number;
  quantity: number;
  totalValue: number;
  benchmarkPrice: number;
  benchmarkMedianVolume: number; // Mediana wolumenu rynkowego
  benchmarkMedianContractMonths: number; // Mediana czasu trwania kontraktu (m-ce)
  hospitalName?: string;
  hospitalType?: HospitalType;
  period: string;
  priceSource?: string; // Przetarg, Badanie rynku, Ceny katalogowe
  marketComparisons?: HospitalBenchmark[];
  updatedAt?: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  potentialSavings: number;
  priority: 'low' | 'medium' | 'high';
}

export interface HospitalStats {
  totalSpent: number;
  potentialSavingsTotal: number;
  priceIndexVsMarket: number; 
  topOverpricedItemsCount: number;
}

export type AppView = 'dashboard' | 'benchmarking' | 'upload' | 'recommendations' | 'optimization';
