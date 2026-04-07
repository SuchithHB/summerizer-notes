/**
 * process-placement-data.js
 * Run once: node scripts/process-placement-data.js
 * Reads data/raw/Placement_Data_Full_Class.csv and writes data/placement-stats.json
 *
 * Setup:
 *   1. pip install kaggle
 *   2. Place kaggle.json at ~/.kaggle/kaggle.json
 *   3. kaggle datasets download -d benroshan/factors-affecting-campus-placement
 *   4. unzip factors-affecting-campus-placement.zip -d data/raw
 *   5. npm install papaparse (one-time)
 *   6. node scripts/process-placement-data.js
 */

const fs = require("fs");
const path = require("path");

// Try to load papaparse; if not installed, show instructions
let Papa;
try {
  Papa = require("papaparse");
} catch {
  console.error("papaparse not found. Run: npm install papaparse");
  process.exit(1);
}

const csvPath = path.join(__dirname, "..", "data", "raw", "Placement_Data_Full_Class.csv");

if (!fs.existsSync(csvPath)) {
  console.error("CSV file not found at:", csvPath);
  console.error("Download it with: kaggle datasets download -d benroshan/factors-affecting-campus-placement");
  process.exit(1);
}

const csv = fs.readFileSync(csvPath, "utf8");
const { data } = Papa.parse(csv, { header: true, skipEmptyLines: true });

const placed = data.filter((r) => r.status === "Placed");
const total = data.length;

// Placement rate by degree type
const byDegree = {};
["Sci&Tech", "Comm&Mgmt", "Others"].forEach((type) => {
  const group = data.filter((r) => r.degree_t === type);
  const placedGroup = group.filter((r) => r.status === "Placed");
  const salaried = placedGroup.filter((r) => r.salary && !isNaN(parseFloat(r.salary)));
  byDegree[type] = {
    total: group.length,
    placed: placedGroup.length,
    rate: ((placedGroup.length / group.length) * 100).toFixed(1),
    avgDegreeP: (
      placedGroup.reduce((s, r) => s + parseFloat(r.degree_p || "0"), 0) / placedGroup.length
    ).toFixed(1),
    avgSalary:
      salaried.length > 0
        ? (salaried.reduce((s, r) => s + parseFloat(r.salary), 0) / salaried.length).toFixed(0)
        : "0",
  };
});

// Work experience impact
const withWorkex = data.filter((r) => r.workex === "Yes");
const withoutWorkex = data.filter((r) => r.workex === "No");
const workexStats = {
  withWorkex: ((withWorkex.filter((r) => r.status === "Placed").length / withWorkex.length) * 100).toFixed(1),
  withoutWorkex: ((withoutWorkex.filter((r) => r.status === "Placed").length / withoutWorkex.length) * 100).toFixed(1),
};

// Stream stats
const streamStats = {};
["Science", "Commerce", "Arts"].forEach((s) => {
  const group = data.filter((r) => r.hsc_s === s);
  if (!group.length) return;
  streamStats[s] = {
    rate: ((group.filter((r) => r.status === "Placed").length / group.length) * 100).toFixed(1),
  };
});

// Etest impact
const eGroups = [
  { label: "high", min: 70, max: 100 },
  { label: "medium", min: 50, max: 70 },
  { label: "low", min: 0, max: 50 },
];
const etestImpact = {};
eGroups.forEach(({ label, min, max }) => {
  const group = data.filter((r) => {
    const v = parseFloat(r.etest_p);
    return !isNaN(v) && v >= min && v < max;
  });
  etestImpact[label] = {
    range: `${min}-${max}`,
    rate: group.length ? ((group.filter((r) => r.status === "Placed").length / group.length) * 100).toFixed(1) : "0",
  };
});

const stats = {
  total,
  placedTotal: placed.length,
  overallRate: ((placed.length / total) * 100).toFixed(1),
  byDegree,
  workexStats,
  streamStats,
  etestImpact,
};

const outPath = path.join(__dirname, "..", "data", "placement-stats.json");
fs.writeFileSync(outPath, JSON.stringify(stats, null, 2));
console.log("✅ placement-stats.json written with", total, "student records.");
console.log("   Overall placement rate:", stats.overallRate + "%");
