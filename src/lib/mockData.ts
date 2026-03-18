export const revenueData = [
  { month: "Jan", revenue: 82000, target: 100000 },
  { month: "Fev", revenue: 95000, target: 100000 },
  { month: "Mar", revenue: 110000, target: 100000 },
  { month: "Abr", revenue: 98000, target: 110000 },
  { month: "Mai", revenue: 125000, target: 110000 },
  { month: "Jun", revenue: 142000, target: 120000 },
  { month: "Jul", revenue: 138000, target: 130000 },
  { month: "Ago", revenue: 155000, target: 140000 },
  { month: "Set", revenue: 168000, target: 150000 },
  { month: "Out", revenue: 175000, target: 160000 },
  { month: "Nov", revenue: 192000, target: 170000 },
  { month: "Dez", revenue: 210000, target: 180000 },
];

export const funnelData = [
  { stage: "Leads", value: 1240, fill: "hsl(217, 91%, 60%)" },
  { stage: "Contato", value: 860, fill: "hsl(217, 91%, 50%)" },
  { stage: "Reunião", value: 420, fill: "hsl(217, 91%, 40%)" },
  { stage: "Proposta", value: 180, fill: "hsl(45, 93%, 47%)" },
  { stage: "Fechado", value: 95, fill: "hsl(142, 70%, 45%)" },
];

export const topSellers = [
  { name: "Ana Silva", revenue: 48500, deals: 12, conversion: 32.4 },
  { name: "Carlos Mendes", revenue: 42800, deals: 10, conversion: 28.7 },
  { name: "Maria Oliveira", revenue: 38200, deals: 9, conversion: 25.1 },
  { name: "Pedro Santos", revenue: 35600, deals: 8, conversion: 22.8 },
  { name: "Julia Costa", revenue: 31400, deals: 7, conversion: 19.6 },
];

export const clients = [
  { id: 1, name: "TechCorp Brasil", contact: "joao@techcorp.com", product: "Enterprise", mrr: 4500, status: "ativo", date: "2024-01-15", tags: ["enterprise", "tech"] },
  { id: 2, name: "Startup Flow", contact: "maria@startupflow.io", product: "Growth", mrr: 2800, status: "ativo", date: "2024-02-20", tags: ["startup", "saas"] },
  { id: 3, name: "DataVision", contact: "pedro@datavision.com", product: "Enterprise", mrr: 6200, status: "ativo", date: "2023-11-05", tags: ["enterprise", "data"] },
  { id: 4, name: "CloudNet", contact: "ana@cloudnet.com", product: "Pro", mrr: 1900, status: "cancelado", date: "2024-03-01", tags: ["cloud"] },
  { id: 5, name: "FinServ Digital", contact: "carlos@finserv.com", product: "Enterprise", mrr: 7800, status: "ativo", date: "2023-09-12", tags: ["finance", "enterprise"] },
  { id: 6, name: "EduTech Pro", contact: "julia@edutech.com", product: "Growth", mrr: 3200, status: "ativo", date: "2024-04-18", tags: ["education"] },
  { id: 7, name: "RetailMax", contact: "lucas@retailmax.com", product: "Pro", mrr: 2100, status: "ativo", date: "2024-05-02", tags: ["retail"] },
  { id: 8, name: "HealthPlus", contact: "mariana@healthplus.com", product: "Enterprise", mrr: 5400, status: "ativo", date: "2023-12-20", tags: ["health"] },
];

export const leads = [
  { id: 1, name: "Roberto Almeida", company: "LogiTech", status: "novo", source: "Inbound", sdr: "Ana Silva", date: "2024-12-01" },
  { id: 2, name: "Fernanda Lima", company: "BioHealth", status: "contato", source: "Outbound", sdr: "Carlos Mendes", date: "2024-12-02" },
  { id: 3, name: "Thiago Souza", company: "FinanceHub", status: "reuniao", source: "Referral", sdr: "Ana Silva", date: "2024-12-03" },
  { id: 4, name: "Camila Torres", company: "EduSmart", status: "novo", source: "Inbound", sdr: "Maria Oliveira", date: "2024-12-04" },
  { id: 5, name: "Bruno Dias", company: "AutoTech", status: "contato", source: "Outbound", sdr: "Pedro Santos", date: "2024-12-05" },
  { id: 6, name: "Isabela Ramos", company: "GreenEnergy", status: "reuniao", source: "Inbound", sdr: "Carlos Mendes", date: "2024-12-06" },
  { id: 7, name: "Ricardo Neves", company: "FoodCo", status: "novo", source: "Outbound", sdr: "Julia Costa", date: "2024-12-07" },
  { id: 8, name: "Patricia Gomes", company: "MediaPro", status: "contato", source: "Referral", sdr: "Ana Silva", date: "2024-12-08" },
];

export const closerDeals = [
  { id: 1, name: "TechCorp Brasil", value: 48000, stage: "lead", closer: "Ana Silva", probability: 20 },
  { id: 2, name: "Startup Flow", value: 28000, stage: "reuniao", closer: "Carlos Mendes", probability: 40 },
  { id: 3, name: "DataVision", value: 62000, stage: "proposta", closer: "Maria Oliveira", probability: 70 },
  { id: 4, name: "CloudNet", value: 19000, stage: "fechado", closer: "Pedro Santos", probability: 100 },
  { id: 5, name: "FinServ Digital", value: 78000, stage: "proposta", closer: "Ana Silva", probability: 75 },
  { id: 6, name: "EduTech Pro", value: 32000, stage: "reuniao", closer: "Julia Costa", probability: 35 },
  { id: 7, name: "RetailMax", value: 21000, stage: "lead", closer: "Carlos Mendes", probability: 15 },
  { id: 8, name: "HealthPlus", value: 54000, stage: "fechado", closer: "Maria Oliveira", probability: 100 },
  { id: 9, name: "LogiFlow", value: 36000, stage: "reuniao", closer: "Ana Silva", probability: 45 },
  { id: 10, name: "PayFast", value: 44000, stage: "proposta", closer: "Pedro Santos", probability: 60 },
];

export const teamMembers = [
  { name: "Ana Silva", role: "Closer", sales: 48500, deals: 12, conversion: 32.4, target: 50000, avatar: "AS" },
  { name: "Carlos Mendes", role: "Closer", sales: 42800, deals: 10, conversion: 28.7, target: 45000, avatar: "CM" },
  { name: "Maria Oliveira", role: "SDR", sales: 38200, deals: 9, conversion: 25.1, target: 40000, avatar: "MO" },
  { name: "Pedro Santos", role: "Closer", sales: 35600, deals: 8, conversion: 22.8, target: 38000, avatar: "PS" },
  { name: "Julia Costa", role: "SDR", sales: 31400, deals: 7, conversion: 19.6, target: 35000, avatar: "JC" },
  { name: "Lucas Ferreira", role: "SDR", sales: 28900, deals: 6, conversion: 18.2, target: 30000, avatar: "LF" },
];

export const billingData = [
  { id: 1, client: "TechCorp Brasil", value: 4500, date: "2024-12-01", status: "pago", seller: "Ana Silva" },
  { id: 2, client: "Startup Flow", value: 2800, date: "2024-12-02", status: "pago", seller: "Carlos Mendes" },
  { id: 3, client: "DataVision", value: 6200, date: "2024-12-03", status: "pendente", seller: "Maria Oliveira" },
  { id: 4, client: "CloudNet", value: 1900, date: "2024-12-04", status: "pago", seller: "Pedro Santos" },
  { id: 5, client: "FinServ Digital", value: 7800, date: "2024-12-05", status: "pendente", seller: "Ana Silva" },
  { id: 6, client: "EduTech Pro", value: 3200, date: "2024-12-06", status: "pago", seller: "Julia Costa" },
  { id: 7, client: "RetailMax", value: 2100, date: "2024-12-07", status: "pago", seller: "Carlos Mendes" },
  { id: 8, client: "HealthPlus", value: 5400, date: "2024-12-08", status: "pendente", seller: "Maria Oliveira" },
];
