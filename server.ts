import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("medprice.db");

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS materials (
    id TEXT PRIMARY KEY,
    name TEXT,
    genericName TEXT,
    category TEXT,
    manufacturer TEXT,
    unitPrice REAL,
    quantity INTEGER,
    totalValue REAL,
    benchmarkPrice REAL,
    benchmarkMedianVolume INTEGER,
    benchmarkMedianContractMonths INTEGER,
    hospitalName TEXT,
    hospitalType TEXT,
    isAnonymous INTEGER DEFAULT 0,
    period TEXT
  )
`);

// Seed data if empty
const count = db.prepare("SELECT COUNT(*) as count FROM materials").get() as { count: number };
if (count.count === 0) {
  const hospitalTypes = ['Kliniczny', 'Wojewódzki', 'Powiatowy', 'Miejski'];
  const hospitalNames = ['Szpital Uniwersytecki nr 1', 'Szpital Wojewódzki w Poznaniu', 'Szpital Powiatowy w Wołominie', 'Miejski Szpital Zespolony'];
  
  const mockData = [
    { id: '1', name: 'Mercator Nitrylex Black M', genericName: 'Rękawice nitrylowe bezpudrowe', category: 'Rękawice', manufacturer: 'Mercator', unitPrice: 0.22, quantity: 500000, totalValue: 110000, benchmarkPrice: 0.19, benchmarkMedianVolume: 1200000, benchmarkMedianContractMonths: 12, period: '2024-Q1', hospitalName: 'Szpital Kliniczny im. Jurasza', hospitalType: 'Kliniczny', isAnonymous: 0 },
    { id: '2', name: 'BD Discardit II 5ml', genericName: 'Strzykawka 2-częściowa 5ml', category: 'Iniekcja', manufacturer: 'BD', unitPrice: 0.45, quantity: 100000, totalValue: 45000, benchmarkPrice: 0.42, benchmarkMedianVolume: 250000, benchmarkMedianContractMonths: 24, period: '2024-Q1', hospitalName: 'Anonimowy Szpital', hospitalType: 'Wojewódzki', isAnonymous: 1 },
    { id: '3', name: 'B.Braun Vasofix Safety G20', genericName: 'Kaniula bezpieczna G20', category: 'Kaniule', manufacturer: 'B.Braun', unitPrice: 2.10, quantity: 20000, totalValue: 42000, benchmarkPrice: 1.95, benchmarkMedianVolume: 45000, benchmarkMedianContractMonths: 24, period: '2024-Q1', hospitalName: 'Szpital Powiatowy w Pile', hospitalType: 'Powiatowy', isAnonymous: 0 },
    { id: '4', name: 'Zarys Mask-Pro 3ply', genericName: 'Maska chirurgiczna 3-warstwowa', category: 'Ochrona', manufacturer: 'Zarys', unitPrice: 0.08, quantity: 1000000, totalValue: 80000, benchmarkPrice: 0.07, benchmarkMedianVolume: 5000000, benchmarkMedianContractMonths: 12, period: '2024-Q1', hospitalName: 'Anonimowy Szpital', hospitalType: 'Miejski', isAnonymous: 1 },
    { id: '5', name: 'Hartmann Soft-Zellin', genericName: 'Gaziki nasączone alkoholem', category: 'Dezynfekcja', manufacturer: 'Hartmann', unitPrice: 0.12, quantity: 300000, totalValue: 36000, benchmarkPrice: 0.14, benchmarkMedianVolume: 400000, benchmarkMedianContractMonths: 36, period: '2024-Q1', hospitalName: 'Szpital Kliniczny w Gdańsku', hospitalType: 'Kliniczny', isAnonymous: 0 },
    { id: '6', name: 'Baxa Enteral CH16', genericName: 'Sonda żołądkowa dożywienie CH16', category: 'Cewniki', manufacturer: 'Baxa', unitPrice: 5.40, quantity: 5000, totalValue: 27000, benchmarkPrice: 4.80, benchmarkMedianVolume: 12000, benchmarkMedianContractMonths: 24, period: '2024-Q1', hospitalName: 'Szpital Wojewódzki w Łodzi', hospitalType: 'Wojewódzki', isAnonymous: 0 },
    { id: '7', name: 'Terumo Neolus 21G', genericName: 'Igła iniekcyjna 0.8 x 40mm', category: 'Iniekcja', manufacturer: 'Terumo', unitPrice: 0.12, quantity: 200000, totalValue: 24000, benchmarkPrice: 0.10, benchmarkMedianVolume: 800000, benchmarkMedianContractMonths: 24, period: '2024-Q1', hospitalName: 'Anonimowy Szpital', hospitalType: 'Powiatowy', isAnonymous: 1 },
    { id: '8', name: '3M Tegaderm Diamond', genericName: 'Opatrunek foliowy do kaniul', category: 'Kaniule', manufacturer: '3M', unitPrice: 1.85, quantity: 15000, totalValue: 27750, benchmarkPrice: 1.60, benchmarkMedianVolume: 50000, benchmarkMedianContractMonths: 12, period: '2024-Q1', hospitalName: 'Miejski Szpital w Krakowie', hospitalType: 'Miejski', isAnonymous: 0 },
    { id: '9', name: 'Medline Comfort Ease L', genericName: 'Fartuch barierowy ochronny', category: 'Ochrona', manufacturer: 'Medline', unitPrice: 3.50, quantity: 10000, totalValue: 35000, benchmarkPrice: 3.10, benchmarkMedianVolume: 25000, benchmarkMedianContractMonths: 12, period: '2024-Q1', hospitalName: 'Szpital Kliniczny w Warszawie', hospitalType: 'Kliniczny', isAnonymous: 0 },
    { id: '10', name: 'Schülke Octenisept 1L', genericName: 'Preparat do dezynfekcji błon śluzowych', category: 'Dezynfekcja', manufacturer: 'Schülke', unitPrice: 48.00, quantity: 1000, totalValue: 48000, benchmarkPrice: 44.50, benchmarkMedianVolume: 2500, benchmarkMedianContractMonths: 24, period: '2024-Q1', hospitalName: 'Anonimowy Szpital', hospitalType: 'Wojewódzki', isAnonymous: 1 }
  ];

  const insert = db.prepare(`
    INSERT INTO materials (id, name, genericName, category, manufacturer, unitPrice, quantity, totalValue, benchmarkPrice, benchmarkMedianVolume, benchmarkMedianContractMonths, hospitalName, hospitalType, isAnonymous, period)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((items) => {
    for (const item of items) insert.run(item.id, item.name, item.genericName, item.category, item.manufacturer, item.unitPrice, item.quantity, item.totalValue, item.benchmarkPrice, item.benchmarkMedianVolume, item.benchmarkMedianContractMonths, item.hospitalName, item.hospitalType, item.isAnonymous, item.period);
  });

  insertMany(mockData);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/materials", (req, res) => {
    const materials = db.prepare("SELECT * FROM materials").all();
    res.json(materials);
  });

  app.post("/api/materials", (req, res) => {
    const item = req.body;
    const insert = db.prepare(`
      INSERT INTO materials (id, name, genericName, category, manufacturer, unitPrice, quantity, totalValue, benchmarkPrice, benchmarkMedianVolume, benchmarkMedianContractMonths, hospitalName, hospitalType, isAnonymous, period)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insert.run(item.id, item.name, item.genericName, item.category, item.manufacturer, item.unitPrice, item.quantity, item.totalValue, item.benchmarkPrice, item.benchmarkMedianVolume, item.benchmarkMedianContractMonths, item.hospitalName, item.hospitalType, item.isAnonymous, item.period);
    res.status(201).json(item);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
