export type Provider = "inter" | "nubank" | "swile";

export interface DemoAccount {
  id: string;
  provider: Provider;
  institution: string;
  type: "checking" | "credit_card" | "benefits";
  name: string;
  balanceCents: number;
  creditLimitCents?: number;
  closingDay?: number;
  dueDay?: number;
  color: string;
  short: string;
}

export interface DemoCategory {
  id: string;
  key: string;
  name: string;
  color: string;
  isDefault: boolean;
}

export interface DemoTx {
  id: string;
  accountId: string;
  date: string;
  merchant: string;
  amountCents: number;
  type: "income" | "expense";
  category: string;
  installment?: string;
  splitHalf?: boolean;
  needsReview?: boolean;
  reviewReason?: "unknown_category" | "swile_bucket" | "both" | null;
  swileWalletType?: "alimentacao" | "saldo_livre" | null;
}

export interface DemoSubscription {
  id: string;
  name: string;
  amountCents: number;
  billingDay: number;
  accountId: string;
  category: string;
  status: "active" | "paused";
  paidThisMonth: boolean;
}

export interface DemoInstallmentPlan {
  id: string;
  merchant: string;
  amountPerInstallmentCents: number;
  paid: number;
  total: number;
  endsAt: string;
}

export interface DemoInvestment {
  id: string;
  name: string;
  institution: string;
  balanceCents: number;
  rateLabel: string;
}

export const INITIAL_CATEGORIES: DemoCategory[] = [
  { id: "c1", key: "mercado", name: "Mercado", color: "#10B981", isDefault: true },
  { id: "c2", key: "restaurantes", name: "Restaurantes", color: "#F97316", isDefault: true },
  { id: "c3", key: "delivery", name: "Delivery", color: "#F43F5E", isDefault: true },
  { id: "c4", key: "transporte", name: "Transporte", color: "#38BDF8", isDefault: true },
  { id: "c5", key: "assinaturas", name: "Assinaturas", color: "#8B5CF6", isDefault: true },
  { id: "c6", key: "educacao", name: "Educação", color: "#CCFF00", isDefault: true },
  { id: "c7", key: "compras", name: "Compras", color: "#EC4899", isDefault: true },
  { id: "c8", key: "saude", name: "Saúde", color: "#14B8A6", isDefault: true },
  { id: "c9", key: "moradia", name: "Moradia", color: "#F59E0B", isDefault: true },
  { id: "c10", key: "salario", name: "Salário & Renda", color: "#22C55E", isDefault: true },
  { id: "c11", key: "outros", name: "Outros", color: "#71717A", isDefault: true },
];

export const INITIAL_ACCOUNTS: DemoAccount[] = [
  {
    id: "acc-inter-cc",
    provider: "inter",
    institution: "Banco Inter",
    type: "checking",
    name: "Conta Corrente",
    balanceCents: 384_500,
    color: "#FF7A00",
    short: "inter",
  },
  {
    id: "acc-inter-gold",
    provider: "inter",
    institution: "Banco Inter",
    type: "credit_card",
    name: "Cartão Inter Gold",
    balanceCents: -148_900,
    creditLimitCents: 650_000,
    closingDay: 12,
    dueDay: 19,
    color: "#FF7A00",
    short: "inter",
  },
  {
    id: "acc-nubank-cc",
    provider: "nubank",
    institution: "Nubank",
    type: "checking",
    name: "Conta Corrente",
    balanceCents: 192_000,
    color: "#8B5CF6",
    short: "nu",
  },
  {
    id: "acc-swile-va",
    provider: "swile",
    institution: "Swile",
    type: "benefits",
    name: "Alimentação",
    balanceCents: 64_250,
    color: "#F43F5E",
    short: "sw",
  },
  {
    id: "acc-swile-livre",
    provider: "swile",
    institution: "Swile",
    type: "benefits",
    name: "Saldo Livre",
    balanceCents: 218_000,
    color: "#F43F5E",
    short: "sw",
  },
];

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
}

export const INITIAL_TXS: DemoTx[] = [
  {
    id: "tx-triage-1",
    accountId: "acc-swile-va",
    date: daysAgo(0),
    merchant: "Empório Gourmet Brasília",
    amountCents: -7850,
    type: "expense",
    category: "outros",
    needsReview: true,
    reviewReason: "both",
    swileWalletType: null,
  },
  {
    id: "tx-triage-2",
    accountId: "acc-inter-gold",
    date: daysAgo(1),
    merchant: "PAG*KRAFT STUDIO BR",
    amountCents: -12990,
    type: "expense",
    category: "outros",
    needsReview: true,
    reviewReason: "unknown_category",
  },
  {
    id: "tx-3",
    accountId: "acc-inter-cc",
    date: daysAgo(1),
    merchant: "Salário Mensal",
    amountCents: 785_000,
    type: "income",
    category: "salario",
  },
  {
    id: "tx-4",
    accountId: "acc-inter-gold",
    date: daysAgo(2),
    merchant: "Pós-Graduação IA & QA",
    amountCents: -24990,
    type: "expense",
    category: "educacao",
    installment: "4/12",
  },
  {
    id: "tx-5",
    accountId: "acc-inter-gold",
    date: daysAgo(2),
    merchant: "Uber Trip",
    amountCents: -3420,
    type: "expense",
    category: "transporte",
  },
  {
    id: "tx-6",
    accountId: "acc-swile-va",
    date: daysAgo(3),
    merchant: "Pão de Açúcar",
    amountCents: -31240,
    type: "expense",
    category: "mercado",
    swileWalletType: "alimentacao",
  },
  {
    id: "tx-7",
    accountId: "acc-inter-gold",
    date: daysAgo(4),
    merchant: "iFood *Outback",
    amountCents: -9480,
    type: "expense",
    category: "delivery",
    splitHalf: true,
  },
  {
    id: "tx-8",
    accountId: "acc-nubank-cc",
    date: daysAgo(5),
    merchant: "Aluguel & Condomínio",
    amountCents: -195_000,
    type: "expense",
    category: "moradia",
  },
  {
    id: "tx-9",
    accountId: "acc-inter-gold",
    date: daysAgo(6),
    merchant: "Apple Store Brasil",
    amountCents: -34900,
    type: "expense",
    category: "compras",
    installment: "3/10",
  },
  {
    id: "tx-10",
    accountId: "acc-inter-gold",
    date: daysAgo(7),
    merchant: "Nike.com BR",
    amountCents: -14990,
    type: "expense",
    category: "compras",
    installment: "2/4",
  },
  {
    id: "tx-11",
    accountId: "acc-swile-livre",
    date: daysAgo(8),
    merchant: "Premiação Trimestral",
    amountCents: 145_000,
    type: "income",
    category: "salario",
    swileWalletType: "saldo_livre",
  },
  {
    id: "tx-12",
    accountId: "acc-inter-gold",
    date: daysAgo(9),
    merchant: "Drogasil Farmácia",
    amountCents: -8640,
    type: "expense",
    category: "saude",
  },
];

export const INITIAL_SUBSCRIPTIONS: DemoSubscription[] = [
  { id: "s1", name: "Academia Smart Fit", amountCents: 13990, billingDay: 10, accountId: "acc-inter-gold", category: "saude", status: "active", paidThisMonth: true },
  { id: "s2", name: "Spotify Duo", amountCents: 2790, billingDay: 15, accountId: "acc-inter-gold", category: "assinaturas", status: "active", paidThisMonth: false },
  { id: "s3", name: "iCloud+ 2TB", amountCents: 4990, billingDay: 18, accountId: "acc-inter-gold", category: "assinaturas", status: "active", paidThisMonth: false },
  { id: "s4", name: "Netflix Padrão", amountCents: 4490, billingDay: 22, accountId: "acc-inter-gold", category: "assinaturas", status: "active", paidThisMonth: false },
  { id: "s5", name: "ChatGPT / Cloud AI", amountCents: 9900, billingDay: 25, accountId: "acc-nubank-cc", category: "educacao", status: "paused", paidThisMonth: false },
];

export const INITIAL_INSTALLMENT_PLANS: DemoInstallmentPlan[] = [
  { id: "p1", merchant: "Apple Store Brasil", amountPerInstallmentCents: 34900, paid: 3, total: 10, endsAt: "Jul/27" },
  { id: "p2", merchant: "Pós-Graduação IA & QA", amountPerInstallmentCents: 24990, paid: 4, total: 12, endsAt: "Ago/27" },
  { id: "p3", merchant: "Nike.com BR", amountPerInstallmentCents: 14990, paid: 2, total: 4, endsAt: "Fev/27" },
];

export const INITIAL_INVESTMENTS: DemoInvestment[] = [
  { id: "i1", name: "CDB Liquidez Diária Inter", institution: "Banco Inter", balanceCents: 1_420_000, rateLabel: "102% CDI" },
  { id: "i2", name: "LCI 360 Dias Isenta IR", institution: "Banco Inter", balanceCents: 685_000, rateLabel: "94% CDI" },
  { id: "i3", name: "Tesouro Selic 2029", institution: "Banco Inter", balanceCents: 490_000, rateLabel: "SELIC + 0,08%" },
  { id: "i4", name: "Caixinha Reserva RDB", institution: "Nubank", balanceCents: 315_000, rateLabel: "100% CDI" },
];

export function formatBRL(cents: number, hide = false): string {
  if (hide) return "R$ •••••";
  const neg = cents < 0;
  const val = (Math.abs(cents) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${neg ? "-" : ""}R$ ${val}`;
}
