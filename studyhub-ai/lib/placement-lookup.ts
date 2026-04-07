import placementStats from "@/data/placement-stats.json";

type Domain = "Sci&Tech" | "Comm&Mgmt" | "Others";

const TOPIC_DOMAIN_MAP: Record<string, Domain> = {
  dbms: "Sci&Tech",
  database: "Sci&Tech",
  sql: "Sci&Tech",
  "operating systems": "Sci&Tech",
  os: "Sci&Tech",
  "data structures": "Sci&Tech",
  algorithms: "Sci&Tech",
  networking: "Sci&Tech",
  oops: "Sci&Tech",
  "object oriented": "Sci&Tech",
  "computer networks": "Sci&Tech",
  "software engineering": "Sci&Tech",
  programming: "Sci&Tech",
  python: "Sci&Tech",
  java: "Sci&Tech",
  "machine learning": "Sci&Tech",
  "artificial intelligence": "Sci&Tech",
  ai: "Sci&Tech",
  marketing: "Comm&Mgmt",
  finance: "Comm&Mgmt",
  management: "Comm&Mgmt",
  economics: "Comm&Mgmt",
  accounting: "Comm&Mgmt",
  business: "Comm&Mgmt",
  hr: "Comm&Mgmt",
};

export function getDomainForTopic(topic: string): Domain {
  const key = topic.toLowerCase();
  for (const [k, v] of Object.entries(TOPIC_DOMAIN_MAP)) {
    if (key.includes(k)) return v;
  }
  return "Sci&Tech"; // default for CS students
}

export interface DomainStats {
  domain: Domain;
  rate: string;
  avgDegreeP: string;
  avgSalary: string;
  workexWithRate: string;
  workexWithoutRate: string;
}

export function getStatsForDomain(domain: Domain): DomainStats {
  const byDegree = placementStats.byDegree as Record<
    string,
    { rate: string; avgDegreeP: string; avgSalary: string }
  >;
  const d = byDegree[domain] ?? byDegree["Sci&Tech"];
  return {
    domain,
    rate: d.rate,
    avgDegreeP: d.avgDegreeP,
    avgSalary: d.avgSalary,
    workexWithRate: placementStats.workexStats.withWorkex,
    workexWithoutRate: placementStats.workexStats.withoutWorkex,
  };
}
