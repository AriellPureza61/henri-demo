import { useEffect, useMemo, useRef, useState } from "react";
import {
  Home,
  Bot,
  ArrowLeftRight,
  CreditCard,
  TrendingUp,
  Sparkles,
  Eye,
  EyeOff,
  ChevronRight,
  Plus,
  Trash2,
  Tag,
  Search,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  CalendarClock,
  Repeat,
  Utensils,
  Wallet,
  X,
  Check,
  Send,
  ShoppingBag,
  Users,
  RotateCcw,
  Bell,
} from "lucide-react";
import {
  INITIAL_ACCOUNTS,
  INITIAL_CATEGORIES,
  INITIAL_INSTALLMENT_PLANS,
  INITIAL_INVESTMENTS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_TXS,
  formatBRL,
  type DemoAccount,
  type DemoCategory,
  type DemoSubscription,
  type DemoTx,
} from "./data/demoData";

type TabId = "home" | "agentes" | "atividades" | "cartoes" | "investimentos" | "assessor";

const MOBILE_NAV: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Início", icon: Home },
  { id: "agentes", label: "Agentes", icon: Bot },
  { id: "atividades", label: "Atividades", icon: ArrowLeftRight },
  { id: "cartoes", label: "Cartões", icon: CreditCard },
];

const DESKTOP_NAV: { id: TabId; label: string; icon: typeof Home }[] = [
  ...MOBILE_NAV,
  { id: "investimentos", label: "Investimentos", icon: TrendingUp },
  { id: "assessor", label: "Henri IA", icon: Sparkles },
];

const COLOR_SWATCHES = ["#CCFF00", "#10B981", "#F97316", "#F43F5E", "#8B5CF6", "#38BDF8", "#F59E0B", "#EC4899"];

function LimeSparkline({ values }: { values: number[] }) {
  const pts = values.length >= 2 ? values : [0, 0];
  const max = Math.max(1, ...pts);
  const w = 320;
  const h = 76;
  const coords = pts.map((v, i) => ({
    x: (i / (pts.length - 1)) * (w - 14) + 4,
    y: h - 10 - (v / max) * (h - 22),
  }));
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const area = `${line} L${coords[coords.length - 1]!.x.toFixed(1)},${h} L${coords[0]!.x.toFixed(1)},${h} Z`;
  const last = coords[coords.length - 1]!;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-20 w-full overflow-visible">
      <defs>
        <linearGradient id="lime-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CCFF00" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#CCFF00" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#lime-area)" />
      <path d={line} fill="none" stroke="#CCFF00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r="4.5" fill="#CCFF00" />
    </svg>
  );
}

function LimitDonut({ pct }: { pct: number }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = (Math.min(100, Math.max(0, pct)) / 100) * circ;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="9" />
      <circle cx="36" cy="36" r={r} fill="none" stroke="#CCFF00" strokeWidth="9" strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
    </svg>
  );
}

export function App() {
  const [tab, setTab] = useState<TabId>("home");
  const [hideMoney, setHideMoney] = useState(false);
  const [accounts, setAccounts] = useState<DemoAccount[]>(INITIAL_ACCOUNTS);
  const [categories, setCategories] = useState<DemoCategory[]>(INITIAL_CATEGORIES);
  const [txs, setTxs] = useState<DemoTx[]>(INITIAL_TXS);
  const [subs, setSubs] = useState<DemoSubscription[]>(INITIAL_SUBSCRIPTIONS);

  const [showAccounts, setShowAccounts] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState("#CCFF00");

  // Triagem interativa (abre automaticamente se houver pendências ou via botão)
  const [triageOpen, setTriageOpen] = useState(false);
  const [rememberRule, setRememberRule] = useState(true);

  // Filtros de Atividades
  const [q, setQ] = useState("");
  const [instFilter, setInstFilter] = useState<string>("all");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [showAddTx, setShowAddTx] = useState(false);
  const [txForm, setTxForm] = useState({ accountId: "acc-inter-gold", merchant: "", amount: "", type: "expense" as "expense" | "income", category: "outros" });

  // Form de Assinatura
  const [showAddSub, setShowAddSub] = useState(false);
  const [confirmDelSubId, setConfirmDelSubId] = useState<string | null>(null);
  const [subForm, setSubForm] = useState({ name: "", amount: "", billingDay: "15", accountId: "acc-inter-gold", category: "assinaturas", status: "active" as "active" | "paused" });

  // Agentes
  const [agentOut, setAgentOut] = useState<Record<string, string>>({
    galileu: "Fatura atual do Cartão Inter Gold está em R$ 1.489,00 (23% do limite de R$ 6.500,00). 3 parcelamentos ativos comprometem R$ 748,80/mês.",
  });

  // Chat Henri IA
  const [chatInput, setChatInput] = useState("");
  const [chatMsgs, setChatMsgs] = useState<{ id: string; role: "user" | "assistant"; text: string }[]>([]);
  const [simVal, setSimVal] = useState("");
  const [simInst, setSimInst] = useState(3);
  const [simRes, setSimRes] = useState<string | null>(null);

  // Seletor deslizante do rodapé: ativa SOMENTE ao segurar (≥180ms) ou arrastar (>8px) + efeito Uber no scroll
  const navPillRef = useRef<HTMLDivElement>(null);
  const activeNavIdx = MOBILE_NAV.findIndex((i) => i.id === tab);
  const [dragPct, setDragPct] = useState<number | null>(null);
  const [dragHoverIdx, setDragHoverIdx] = useState<number | null>(null);
  const [navHidden, setNavHidden] = useState(false);
  const pointerDownRef = useRef(false);
  const dragActiveRef = useRef(false);
  const dragStartXRef = useRef(0);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      if (dragActiveRef.current) return;
      const y = window.scrollY;
      const nearTop = y < 40;
      const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 48;
      if (nearTop || nearBottom) setNavHidden(false);
      else if (y - lastY > 10) setNavHidden(true);
      else if (lastY - y > 8) setNavHidden(false);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const money = (c: number) => formatBRL(c, hideMoney);

  const accMap = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const catMap = useMemo(() => new Map(categories.map((c) => [c.key, c])), [categories]);

  const institutions = useMemo(() => {
    const order = ["inter", "nubank", "swile"] as const;
    return order.map((p) => {
      const list = accounts.filter((a) => a.provider === p);
      const first = list[0]!;
      return {
        provider: p,
        name: first.institution,
        color: first.color,
        short: first.short,
        accounts: list,
        liquidAccounts: list.filter((a) => a.type !== "credit_card"),
        creditCards: list.filter((a) => a.type === "credit_card"),
        liquidBalanceCents: list.filter((a) => a.type !== "credit_card").reduce((s, a) => s + a.balanceCents, 0),
      };
    });
  }, [accounts]);

  const liquidBalanceCents = accounts.filter((a) => a.type !== "credit_card").reduce((s, a) => s + a.balanceCents, 0);
  const interCard = accounts.find((a) => a.type === "credit_card")!;
  const openBillCents = Math.abs(interCard.balanceCents);
  const activeSubs = subs.filter((s) => s.status === "active");
  const monthlySubsCents = activeSubs.reduce((s, x) => s + x.amountCents, 0);
  const unpaidSubsCents = activeSubs.filter((s) => !s.paidThisMonth).reduce((s, x) => s + x.amountCents, 0);
  const safeTodayCents = Math.floor((liquidBalanceCents - openBillCents - unpaidSubsCents - 100_000) / 14);

  const monthExpenseCents = txs.filter((t) => t.type === "expense").reduce((s, t) => s + Math.abs(t.amountCents), 0);
  const monthIncomeCents = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amountCents, 0);
  const invTotalCents = INITIAL_INVESTMENTS.reduce((s, i) => s + i.balanceCents, 0);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of txs) {
      if (t.type !== "expense") continue;
      map.set(t.category, (map.get(t.category) ?? 0) + Math.abs(t.amountCents));
    }
    const tot = Math.max(1, [...map.values()].reduce((a, b) => a + b, 0));
    return [...map.entries()]
      .map(([key, cents]) => ({
        key,
        name: catMap.get(key)?.name ?? key,
        color: catMap.get(key)?.color ?? "#71717A",
        cents,
        pct: Math.round((cents / tot) * 100),
      }))
      .sort((a, b) => b.cents - a.cents);
  }, [txs, catMap]);

  const pendingTriage = useMemo(() => txs.filter((t) => t.needsReview), [txs]);
  const curTriage = pendingTriage[0];

  const filteredTxs = useMemo(() => {
    const clean = q.trim().toLowerCase();
    return txs.filter((t) => {
      const acc = accMap.get(t.accountId);
      if (instFilter !== "all" && acc?.provider !== instFilter) return false;
      if (catFilter !== "all" && t.category !== catFilter) return false;
      if (clean && !`${t.merchant} ${catMap.get(t.category)?.name ?? ""}`.toLowerCase().includes(clean)) return false;
      return true;
    });
  }, [txs, q, instFilter, catFilter, accMap, catMap]);

  function computeDrag(clientX: number) {
    const el = navPillRef.current;
    if (!el) return { pct: 0, idx: 0 };
    const rect = el.getBoundingClientRect();
    const innerW = Math.max(1, rect.width - 16);
    const tabW = innerW / MOBILE_NAV.length;
    const rel = clientX - rect.left - 8 - tabW / 2;
    const clamped = Math.max(0, Math.min(innerW - tabW, rel));
    return {
      pct: (clamped / tabW) * 100,
      idx: Math.max(0, Math.min(MOBILE_NAV.length - 1, Math.round(clamped / tabW))),
    };
  }

  function resolveTriageSwile(bucket: "alimentacao" | "saldo_livre") {
    if (!curTriage) return;
    const targetId = bucket === "alimentacao" ? "acc-swile-va" : "acc-swile-livre";
    if (targetId !== curTriage.accountId) {
      setAccounts((prev) =>
        prev.map((a) => {
          if (a.id === curTriage.accountId) return { ...a, balanceCents: a.balanceCents - curTriage.amountCents };
          if (a.id === targetId) return { ...a, balanceCents: a.balanceCents + curTriage.amountCents };
          return a;
        }),
      );
    }
    setTxs((prev) =>
      prev.map((t) =>
        t.id === curTriage.id
          ? {
              ...t,
              accountId: targetId,
              swileWalletType: bucket,
              reviewReason: t.reviewReason === "both" ? "unknown_category" : null,
              needsReview: t.reviewReason === "both",
            }
          : t,
      ),
    );
  }

  function resolveTriageCategory(catKey: string) {
    if (!curTriage) return;
    setTxs((prev) =>
      prev.map((t) =>
        t.id === curTriage.id ? { ...t, category: catKey, needsReview: false, reviewReason: null } : t,
      ),
    );
    if (pendingTriage.length <= 1) setTriageOpen(false);
  }

  function addManualTx(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(txForm.amount.replace(/\./g, "").replace(",", "."));
    if (!txForm.merchant.trim() || !Number.isFinite(num) || num <= 0) return;
    const cents = Math.round(num * 100) * (txForm.type === "expense" ? -1 : 1);
    const acc = accMap.get(txForm.accountId);
    const needsCat = txForm.type === "expense" && txForm.category === "outros";
    const isSwile = acc?.provider === "swile";
    const nextTx: DemoTx = {
      id: `tx-${Date.now()}`,
      accountId: txForm.accountId,
      date: new Date().toISOString().slice(0, 10),
      merchant: txForm.merchant.trim(),
      amountCents: cents,
      type: txForm.type,
      category: txForm.category,
      needsReview: needsCat,
      reviewReason: needsCat ? "unknown_category" : null,
      swileWalletType: isSwile ? (acc.id === "acc-swile-livre" ? "saldo_livre" : "alimentacao") : null,
    };
    setTxs((prev) => [nextTx, ...prev]);
    setAccounts((prev) => prev.map((a) => (a.id === txForm.accountId ? { ...a, balanceCents: a.balanceCents + cents } : a)));
    setTxForm((f) => ({ ...f, merchant: "", amount: "" }));
    setShowAddTx(false);
    if (needsCat) setTriageOpen(true);
  }

  function addSubscription(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(subForm.amount.replace(/\./g, "").replace(",", "."));
    if (!subForm.name.trim() || !Number.isFinite(num) || num <= 0) return;
    const next: DemoSubscription = {
      id: `sub-${Date.now()}`,
      name: subForm.name.trim(),
      amountCents: Math.round(num * 100),
      billingDay: Math.max(1, Math.min(31, Number(subForm.billingDay) || 10)),
      accountId: subForm.accountId,
      category: subForm.category,
      status: subForm.status,
      paidThisMonth: false,
    };
    setSubs((prev) => [next, ...prev]);
    setSubForm((f) => ({ ...f, name: "", amount: "" }));
    setShowAddSub(false);
  }

  function sendChat(text: string) {
    const clean = text.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    let answer = "";
    if (/assinatura|recorr/i.test(lower)) {
      answer = `Você tem ${activeSubs.length} assinaturas ativas somando ${formatBRL(monthlySubsCents)}/mês (${formatBRL(monthlySubsCents * 12)}/ano). A maior é Academia Smart Fit (R$ 139,90).`;
    } else if (/parcela|inter|fatura/i.test(lower)) {
      const rem = INITIAL_INSTALLMENT_PLANS.reduce((s, p) => s + (p.total - p.paid) * p.amountPerInstallmentCents, 0);
      answer = `Sua fatura aberta do Cartão Inter Gold está em ${formatBRL(openBillCents)} (fecha dia 12). Há ${INITIAL_INSTALLMENT_PLANS.length} parcelamentos ativos totalizando ${formatBRL(rem)} restantes (Apple Store 3/10, Pós IA & QA 4/12 e Nike 2/4).`;
    } else if (/posso comprar|simula|tênis|notebook/i.test(lower)) {
      answer = `Com seu Livre para Gastar Hoje em ${formatBRL(safeTodayCents)}/dia e saldo líquido de ${formatBRL(liquidBalanceCents)}, uma compra de R$ 600 em 3x (R$ 200/mês) é VIÁVEL — reduz o livre diário em apenas R$ 6,67/dia.`;
    } else if (/swile|alimenta|livre/i.test(lower)) {
      const va = accMap.get("acc-swile-va")!.balanceCents;
      const lv = accMap.get("acc-swile-livre")!.balanceCents;
      answer = `No Swile você tem ${formatBRL(va)} em Alimentação e ${formatBRL(lv)} em Saldo Livre.${pendingTriage.length ? ` Há ${pendingTriage.length} compra(s) pendente(s) na Triagem para classificar.` : ""}`;
    } else {
      const top = byCategory[0];
      answer = `Resumo real do seu mês:\n• Entradas: ${formatBRL(monthIncomeCents)}\n• Saídas: ${formatBRL(monthExpenseCents)}\n• Maior categoria: ${top?.name ?? "Moradia"} (${formatBRL(top?.cents ?? 0)})\n• Livre hoje: ${formatBRL(safeTodayCents)}/dia\n• Reserva & CDBs: ${formatBRL(invTotalCents)}`;
    }
    setChatMsgs((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: clean },
      { id: `a-${Date.now() + 1}`, role: "assistant", text: answer },
    ]);
    setChatInput("");
  }

  function resetDemo() {
    setAccounts(INITIAL_ACCOUNTS);
    setCategories(INITIAL_CATEGORIES);
    setTxs(INITIAL_TXS);
    setSubs(INITIAL_SUBSCRIPTIONS);
    setChatMsgs([]);
    setTriageOpen(true);
  }

  return (
    <div className="flex min-h-dvh bg-black text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-white/[0.08] lg:bg-[#09090B]">
        <div className="flex h-16 items-center gap-2.5 px-4">
          <img src="/icon.png" alt="Henri" className="h-9 w-9 rounded-xl" />
          <div>
            <p className="text-sm font-bold tracking-tight">Henri</p>
            <p className="text-[11px] text-[var(--color-lime)]">Personal CFO · Demo</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-3">
          {DESKTOP_NAV.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                  active ? "bg-[#19191D] text-white ring-1 ring-white/10" : "text-[var(--color-muted)] hover:bg-[#121214] hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[var(--color-lime)]" : ""}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="border-t border-white/[0.08] p-3">
          <button
            type="button"
            onClick={resetDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-[var(--color-muted)] hover:bg-white/[0.06] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Resetar dados demo
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header flutuante glassmorphism */}
        <header className="pointer-events-none sticky top-0 z-40 px-4 pb-2 pt-[calc(var(--safe-top)+0.5rem)] lg:px-8 lg:pt-4">
          <div
            className="pointer-events-auto mx-auto flex w-full max-w-5xl items-center justify-between rounded-full border border-white/[0.14] bg-[#101014]/55 px-3.5 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            style={{ WebkitBackdropFilter: "blur(24px)" }}
          >
            <button type="button" onClick={() => setTab("home")} className="flex items-center gap-2.5 pl-0.5 active:scale-95">
              <img src="/icon.png" alt="Henri" className="h-9 w-9 rounded-full" />
              <div className="text-left">
                <span className="block text-sm font-bold leading-none">HENRI</span>
                <span className="text-[10px] font-semibold text-[var(--color-lime)]">DEMO INTERATIVA</span>
              </div>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHideMoney((v) => !v)}
                aria-label="Ocultar valores"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.06] text-white/80 hover:text-[var(--color-lime)]"
              >
                {hideMoney ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              {pendingTriage.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTriageOpen(true)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-lime)]/40 bg-[var(--color-lime)]/15 text-[var(--color-lime)]"
                  title="Compras pendentes de triagem"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-lime)] text-[9px] font-bold text-black">
                    {pendingTriage.length}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setTab("assessor")}
                className="flex h-9 items-center gap-1.5 rounded-full bg-[var(--color-lime)] px-3.5 text-xs font-bold text-black transition active:scale-95"
              >
                Henri IA <Sparkles className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-[calc(var(--safe-bottom)+5.5rem)] pt-2 lg:px-8 lg:pb-10 lg:pt-4">
          {/* Banner discreto da Demo */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--color-lime)]/20 bg-[var(--color-lime)]/[0.06] px-3.5 py-2 text-xs">
            <span className="text-white/85">
              Ambiente público de demonstração (dados fictícios, sem login). Teste a triagem, assinaturas, categorias e IA!
            </span>
            {pendingTriage.length > 0 && (
              <button
                type="button"
                onClick={() => setTriageOpen(true)}
                className="rounded-full bg-[var(--color-lime)] px-3 py-1 text-[11px] font-bold text-black"
              >
                Testar Pop-up de Triagem ({pendingTriage.length})
              </button>
            )}
          </div>

          {/* ═══ TAB 1: INÍCIO ═══ */}
          {tab === "home" && (
            <div className="relative space-y-4">
              <div aria-hidden className="pierre-hero-glow pointer-events-none absolute -inset-x-4 -top-4 h-52 opacity-80" />
              <div className="relative flex items-center gap-2 overflow-x-auto pb-1">
                <button type="button" onClick={() => setShowAccounts((v) => !v)} className="shrink-0 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black">
                  Contas
                </button>
                <button type="button" onClick={() => setTab("cartoes")} className="shrink-0 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  Cartão
                </button>
                <button type="button" onClick={() => setTab("investimentos")} className="shrink-0 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  Investimentos
                </button>
                <button type="button" onClick={() => setTab("agentes")} className="shrink-0 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  Agentes
                </button>
              </div>

              <h1 className="relative pt-1 text-2xl font-bold tracking-tight sm:text-3xl">Olá, Visitante</h1>

              <section className="relative grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setTab("cartoes")} className="card flex flex-col justify-between p-4 text-left transition active:scale-[0.98]">
                  <div className="flex h-16 items-center justify-between rounded-2xl bg-[#FF7A00] px-3.5 text-white">
                    <span className="text-sm font-extrabold">Banco Inter</span>
                    <span className="text-[11px] opacity-90">Inter Gold</span>
                  </div>
                  <div className="mt-4">
                    <p className="text-xs text-[var(--color-muted)]">Fatura aberta</p>
                    <p className="num mt-0.5 text-xl font-bold">{money(openBillCents)}</p>
                  </div>
                </button>

                <button type="button" onClick={() => setShowAccounts((v) => !v)} className="card flex flex-col justify-between p-4 text-left transition active:scale-[0.98]">
                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {institutions.map((i) => (
                        <span key={i.provider} className="flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-[#121214]" style={{ background: i.color }}>
                          {i.short}
                        </span>
                      ))}
                    </div>
                    <ChevronRight className="h-4 w-4 text-[var(--color-subtle)]" />
                  </div>
                  <div className="mt-4">
                    <p className="text-xs text-[var(--color-muted)]">Saldo em contas</p>
                    <p className="num mt-0.5 text-xl font-bold">{money(liquidBalanceCents)}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--color-subtle)]">3 instituições · 4 contas</p>
                  </div>
                </button>
              </section>

              {showAccounts && (
                <section className="space-y-2.5">
                  {institutions.map((inst) => (
                    <div key={inst.provider} className="card overflow-hidden">
                      <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: inst.color }}>
                            {inst.short}
                          </span>
                          <span className="text-sm font-semibold">{inst.name}</span>
                        </div>
                        <span className="num text-xs font-semibold text-[var(--color-muted)]">{money(inst.liquidBalanceCents)}</span>
                      </div>
                      <div className="divide-y divide-white/[0.06] px-4">
                        {inst.liquidAccounts.map((a) => (
                          <div key={a.id} className="flex items-center justify-between py-3">
                            <div>
                              <p className="text-sm font-medium">{a.name}</p>
                              <p className="text-[10px] text-[var(--color-subtle)]">{a.type === "benefits" ? "Saldo disponível" : "Conta corrente"}</p>
                            </div>
                            <span className="num text-sm font-semibold">{money(a.balanceCents)}</span>
                          </div>
                        ))}
                        {inst.creditCards.map((c) => (
                          <button key={c.id} type="button" onClick={() => setTab("cartoes")} className="flex w-full items-center justify-between py-3 text-left">
                            <div>
                              <p className="text-sm font-medium">{c.name}</p>
                              <p className="text-[10px] text-[var(--color-subtle)]">Cartão de crédito · fatura aberta</p>
                            </div>
                            <span className="num text-sm font-semibold text-[var(--color-coral)]">{money(Math.abs(c.balanceCents))}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </section>
              )}

              <button type="button" onClick={() => setTab("investimentos")} className="card flex w-full items-center justify-between p-4 text-left hover:border-white/15">
                <div>
                  <p className="text-sm font-semibold">Cofrinho & Renda Fixa</p>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                    <span className="num font-semibold text-[var(--color-lime)]">{money(invTotalCents)}</span> em {INITIAL_INVESTMENTS.length} títulos CDB / Tesouro
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--color-lime)]/15 text-[var(--color-lime)]">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </button>

              <button type="button" onClick={() => setTab("atividades")} className="card block w-full p-5 text-left hover:border-white/15">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[var(--color-muted)]">Gastos do mês</p>
                  <ChevronRight className="h-4 w-4 text-[var(--color-subtle)]" />
                </div>
                <p className="num mt-1 text-2xl font-bold">{money(monthExpenseCents)}</p>
                <LimeSparkline values={[420, 980, 1450, 2100, 2560, 2980, monthExpenseCents / 100]} />
              </button>

              <section className="card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[var(--color-muted)]">Gastos por categoria · este mês</p>
                  <button type="button" onClick={() => setShowCatModal(true)} className="flex items-center gap-1 rounded-full border border-white/10 bg-[#19191D] px-2.5 py-1 text-[10px] font-medium text-[var(--color-muted)] hover:text-white">
                    <Tag className="h-3 w-3 text-[var(--color-lime)]" /> Gerenciar ({categories.length})
                  </button>
                </div>
                <p className="num mt-1 text-2xl font-bold">{money(monthExpenseCents)}</p>
                <div className="mt-4 flex h-3.5 w-full gap-1 overflow-hidden rounded-full">
                  {byCategory.slice(0, 5).map((c) => (
                    <div key={c.key} className="h-full rounded-full" style={{ width: `${Math.max(8, c.pct)}%`, backgroundColor: c.color }} />
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--color-muted)]">
                  {byCategory.slice(0, 4).map((c) => (
                    <span key={c.key} className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                      {c.name} <span className="num text-white">{money(c.cents)}</span>
                    </span>
                  ))}
                </div>
              </section>

              <section className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setTab("cartoes")} className="card flex flex-col justify-between p-4 text-left">
                  <span className="w-fit rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold">{activeSubs.length} ativas</span>
                  <div className="mt-5">
                    <p className="text-xs text-[var(--color-muted)]">Assinaturas</p>
                    <p className="num mt-0.5 text-lg font-bold">{money(monthlySubsCents)}</p>
                  </div>
                </button>
                <button type="button" onClick={() => setTab("cartoes")} className="card flex flex-col justify-between p-4 text-left">
                  <CreditCard className="h-5 w-5 text-[var(--color-muted)]" />
                  <div className="mt-5">
                    <p className="text-xs text-[var(--color-muted)]">Parcelamentos</p>
                    <p className="num mt-0.5 text-xl font-bold">{INITIAL_INSTALLMENT_PLANS.length}</p>
                    <p className="text-[10px] text-[var(--color-subtle)]">17 parcelas restantes</p>
                  </div>
                </button>
                <div className="card col-span-2 flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs text-[var(--color-muted)]">Limite usado (Inter Gold)</p>
                    <p className="num mt-1 text-lg font-bold">{money(openBillCents)}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--color-subtle)]">
                      Disp: <span className="num text-[var(--color-emerald)]">{money((interCard.creditLimitCents ?? 0) - openBillCents)}</span>
                    </p>
                  </div>
                  <LimitDonut pct={Math.round((openBillCents / (interCard.creditLimitCents ?? 1)) * 100)} />
                </div>
              </section>
            </div>
          )}

          {/* ═══ TAB 2: AGENTES ═══ */}
          {tab === "agentes" && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">Agentes Especialistas</h1>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { id: "galileu", name: "Galileu", role: "Auditor de Fatura & Parcelas", out: `Fatura Inter Gold: ${money(openBillCents)}. 3 parcelamentos ativos (Apple 3/10, Pós 4/12, Nike 2/4).` },
                  { id: "marie", name: "Marie", role: "Curadora de Orçamento & Despensa", out: `Mercado + Delivery somam ${money((byCategory.find((c) => c.key === "mercado")?.cents ?? 0) + (byCategory.find((c) => c.key === "delivery")?.cents ?? 0))}. Swile Alimentação cobre 68% do mês.` },
                  { id: "albert", name: "Albert", role: "Estrategista de Fluxo & Safe-to-Spend", out: `Livre para gastar hoje: ${money(safeTodayCents)}/dia já descontando fatura aberta e ${activeSubs.length} assinaturas.` },
                  { id: "patinhas", name: "Tio Patinhas", role: "Mentor de Renda Fixa & Reserva", out: `Carteira atual: ${money(invTotalCents)} rendendo média de 100% CDI (~${money(Math.round(invTotalCents * 0.0085))}/mês líquido).` },
                ].map((ag) => (
                  <div key={ag.id} className="card space-y-3 p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-base font-bold">{ag.name}</p>
                        <p className="text-xs text-[var(--color-muted)]">{ag.role}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAgentOut((prev) => ({ ...prev, [ag.id]: ag.out }))}
                        className="rounded-full bg-[var(--color-lime)] px-3 py-1 text-xs font-bold text-black active:scale-95"
                      >
                        Rodar
                      </button>
                    </div>
                    {agentOut[ag.id] && (
                      <p className="rounded-xl border border-white/10 bg-[#19191D] p-3 text-xs leading-relaxed text-white/90">
                        {agentOut[ag.id]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══ TAB 3: ATIVIDADES ═══ */}
          {tab === "atividades" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-2xl font-bold">Atividades</h1>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setShowCatModal(true)} className="flex h-10 items-center gap-1.5 rounded-full border border-white/10 bg-[#121214] px-3.5 text-xs font-medium text-[var(--color-muted)] hover:text-white">
                    <Tag className="h-3.5 w-3.5 text-[var(--color-lime)]" /> Categorias
                  </button>
                  <button type="button" onClick={() => setShowAddTx((v) => !v)} className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-lime)] text-black">
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-subtle)]" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar estabelecimento ou categoria..." className="w-full rounded-full border border-white/10 bg-[#121214] py-2.5 pl-11 pr-4 text-sm outline-none focus:border-[var(--color-lime)]/60" />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {[{ id: "all", label: `Todas (${filteredTxs.length})` }, ...institutions.map((i) => ({ id: i.provider, label: i.name }))].map((c) => (
                  <button key={c.id} type="button" onClick={() => setInstFilter(c.id)} className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium ${instFilter === c.id ? "border-white bg-white text-black" : "border-white/10 bg-[#121214] text-[var(--color-muted)]"}`}>
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                <button type="button" onClick={() => setCatFilter("all")} className={`shrink-0 rounded-full border px-3 py-1 text-xs ${catFilter === "all" ? "border-[var(--color-lime)] bg-[var(--color-lime)]/15 text-[var(--color-lime)]" : "border-white/10 bg-[#121214] text-[var(--color-muted)]"}`}>
                  Todas categorias
                </button>
                {categories.map((c) => (
                  <button key={c.key} type="button" onClick={() => setCatFilter(catFilter === c.key ? "all" : c.key)} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${catFilter === c.key ? "border-[var(--color-lime)] bg-[var(--color-lime)]/15 text-white" : "border-white/10 bg-[#121214] text-[var(--color-muted)]"}`}>
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.name}
                  </button>
                ))}
              </div>

              {showAddTx && (
                <form onSubmit={addManualTx} className="card grid gap-2.5 p-4 sm:grid-cols-5">
                  <select value={txForm.accountId} onChange={(e) => setTxForm({ ...txForm, accountId: e.target.value })} className="rounded-xl border border-white/10 bg-[#19191D] px-3 py-2 text-sm">
                    {institutions.map((inst) => (
                      <optgroup key={inst.provider} label={inst.name}>
                        {inst.accounts.map((a) => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <input placeholder="Estabelecimento" value={txForm.merchant} onChange={(e) => setTxForm({ ...txForm, merchant: e.target.value })} required className="rounded-xl border border-white/10 bg-[#19191D] px-3 py-2 text-sm" />
                  <input placeholder="Valor (ex: 59,90)" value={txForm.amount} onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })} required className="rounded-xl border border-white/10 bg-[#19191D] px-3 py-2 text-sm" />
                  <select value={txForm.category} onChange={(e) => setTxForm({ ...txForm, category: e.target.value })} className="rounded-xl border border-white/10 bg-[#19191D] px-3 py-2 text-sm">
                    {categories.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
                  </select>
                  <button type="submit" className="rounded-xl bg-[var(--color-lime)] py-2 text-xs font-bold text-black">Salvar</button>
                </form>
              )}

              <div className="space-y-2">
                {filteredTxs.map((t) => {
                  const acc = accMap.get(t.accountId);
                  return (
                    <div key={t.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[#121214] px-3.5 py-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: acc?.color ?? "#71717A" }} />
                          <p className="truncate text-sm font-semibold">{t.merchant}</p>
                          {t.installment && <span className="rounded-full bg-[var(--color-lime)]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-lime)]">{t.installment}</span>}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--color-muted)]">
                          <span>{t.date} · {acc?.institution}</span>
                          <select value={t.category} onChange={(e) => setTxs((prev) => prev.map((x) => (x.id === t.id ? { ...x, category: e.target.value, needsReview: false } : x)))} className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px]">
                            {categories.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
                          </select>
                          {t.type === "expense" && (
                            <button type="button" onClick={() => setTxs((prev) => prev.map((x) => (x.id === t.id ? { ...x, splitHalf: !x.splitHalf } : x)))} className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] ${t.splitHalf ? "bg-[var(--color-lime)]/20 text-[var(--color-lime)]" : "bg-white/[0.05] text-[var(--color-subtle)]"}`}>
                              <Users className="h-2.5 w-2.5" /> {t.splitHalf ? "50% reimb." : "Dividir"}
                            </button>
                          )}
                        </div>
                      </div>
                      <span className={`num shrink-0 text-sm font-bold ${t.amountCents > 0 ? "text-[var(--color-emerald)]" : "text-[var(--color-coral)]"}`}>
                        {t.amountCents > 0 ? "+" : ""}{money(t.amountCents)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ═══ TAB 4: CARTÕES, PARCELAMENTOS & ASSINATURAS ═══ */}
          {tab === "cartoes" && (
            <div className="space-y-5">
              <section className="card p-5" style={{ background: "radial-gradient(120% 90% at 100% 0%, #FF7A0028 0%, transparent 55%), #121214" }}>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">Banco Inter</p>
                <p className="text-base font-bold">Cartão Inter Gold</p>
                <p className="text-xs text-[var(--color-subtle)]">Fecha dia 12 · Vence dia 19</p>
                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs text-[var(--color-muted)]">Fatura aberta</p>
                    <p className="num text-2xl font-bold">{money(openBillCents)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[var(--color-muted)]">Limite disponível</p>
                    <p className="num text-sm font-semibold text-[var(--color-emerald)]">{money((interCard.creditLimitCents ?? 0) - openBillCents)}</p>
                  </div>
                </div>
              </section>

              <section className="card space-y-3 p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <CalendarClock className="h-4 w-4 text-[var(--color-lime)]" /> Parcelamentos em andamento ({INITIAL_INSTALLMENT_PLANS.length})
                </h2>
                {INITIAL_INSTALLMENT_PLANS.map((p) => {
                  const pct = Math.round((p.paid / p.total) * 100);
                  return (
                    <div key={p.id} className="rounded-2xl border border-white/[0.08] bg-[#141418] p-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">{p.merchant}</p>
                          <p className="text-[11px] text-[var(--color-muted)]">
                            Próxima: <span className="font-semibold text-[var(--color-lime)]">{p.paid + 1}/{p.total}</span> · faltam {p.total - p.paid} · termina {p.endsAt}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="num text-sm font-bold">{money(p.amountPerInstallmentCents)}</p>
                          <p className="num text-[10px] text-[var(--color-subtle)]">Resta {money((p.total - p.paid) * p.amountPerInstallmentCents)}</p>
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-[var(--color-lime)]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </section>

              <section className="card p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 text-sm font-semibold">
                      <Repeat className="h-4 w-4 text-[var(--color-amber)]" /> Assinaturas & Recorrências
                    </h2>
                    <p className="text-xs text-[var(--color-muted)]">
                      Mês: <span className="num text-white">{money(monthlySubsCents)}</span> · Ano: <span className="num text-white">{money(monthlySubsCents * 12)}</span>
                    </p>
                  </div>
                  <button type="button" onClick={() => setShowAddSub((v) => !v)} className="flex items-center gap-1 rounded-full bg-[var(--color-lime)] px-3 py-1 text-xs font-bold text-black">
                    <Plus className="h-3.5 w-3.5" /> {showAddSub ? "Fechar" : "Assinatura"}
                  </button>
                </div>

                {showAddSub && (
                  <form onSubmit={addSubscription} className="mb-4 grid gap-2.5 rounded-2xl border border-white/10 bg-[#141417] p-3.5 sm:grid-cols-3">
                    <input placeholder="Nome (ex: HBO Max)" value={subForm.name} onChange={(e) => setSubForm({ ...subForm, name: e.target.value })} required className="rounded-xl border border-white/10 bg-[#1B1B20] px-3 py-2 text-sm" />
                    <input placeholder="Valor mensal (R$)" value={subForm.amount} onChange={(e) => setSubForm({ ...subForm, amount: e.target.value })} required className="rounded-xl border border-white/10 bg-[#1B1B20] px-3 py-2 text-sm" />
                    <input type="number" min={1} max={31} value={subForm.billingDay} onChange={(e) => setSubForm({ ...subForm, billingDay: e.target.value })} required className="rounded-xl border border-white/10 bg-[#1B1B20] px-3 py-2 text-sm" />
                    <select value={subForm.accountId} onChange={(e) => setSubForm({ ...subForm, accountId: e.target.value })} className="rounded-xl border border-white/10 bg-[#1B1B20] px-3 py-2 text-sm">
                      {institutions.map((inst) => (
                        <optgroup key={inst.provider} label={inst.name}>
                          {inst.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </optgroup>
                      ))}
                    </select>
                    <select value={subForm.category} onChange={(e) => setSubForm({ ...subForm, category: e.target.value })} className="rounded-xl border border-white/10 bg-[#1B1B20] px-3 py-2 text-sm">
                      {categories.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
                    </select>
                    <button type="submit" className="rounded-xl bg-[var(--color-lime)] py-2 text-xs font-bold text-black">Salvar</button>
                  </form>
                )}

                <div className="divide-y divide-white/[0.07]">
                  {subs.map((s) => {
                    const paused = s.status === "paused";
                    return (
                      <div key={s.id} className="py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <button type="button" onClick={() => setSubs((prev) => prev.map((x) => (x.id === s.id ? { ...x, paidThisMonth: !x.paidThisMonth } : x)))} className="text-[var(--color-muted)] hover:text-[var(--color-emerald)]">
                              {s.paidThisMonth ? <CheckCircle2 className="h-5 w-5 text-[var(--color-emerald)]" /> : <Circle className="h-5 w-5" />}
                            </button>
                            <div>
                              <p className={`text-sm font-medium ${paused || s.paidThisMonth ? "line-through text-[var(--color-subtle)]" : ""}`}>{s.name}</p>
                              <p className="text-[10px] text-[var(--color-subtle)]">Dia {s.billingDay} · {catMap.get(s.category)?.name ?? s.category} · {paused ? "Pausada" : "Ativa"}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="num text-sm font-semibold">{money(s.amountCents)}</span>
                            <button type="button" onClick={() => setSubs((prev) => prev.map((x) => (x.id === s.id ? { ...x, status: paused ? "active" : "paused" } : x)))} className="rounded-lg p-1.5 text-[var(--color-subtle)] hover:text-white">
                              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                            </button>
                            <button type="button" onClick={() => setConfirmDelSubId(confirmDelSubId === s.id ? null : s.id)} className="rounded-lg p-1.5 text-[var(--color-subtle)] hover:text-[var(--color-coral)]">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        {confirmDelSubId === s.id && (
                          <div className="mt-2 flex items-center justify-between rounded-xl border border-[var(--color-coral)]/30 bg-[var(--color-coral)]/10 px-3 py-2 text-xs">
                            <span className="text-[var(--color-coral)]">Excluir {s.name}?</span>
                            <button type="button" onClick={() => { setSubs((prev) => prev.filter((x) => x.id !== s.id)); setConfirmDelSubId(null); }} className="rounded-lg bg-[var(--color-coral)] px-2.5 py-1 font-semibold text-white">
                              Confirmar
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* ═══ TAB 5: INVESTIMENTOS ═══ */}
          {tab === "investimentos" && (
            <div className="space-y-4">
              <section className="card p-5">
                <p className="text-xs text-[var(--color-muted)]">Patrimônio Investido (Open Finance)</p>
                <p className="num mt-1 text-3xl font-bold text-[var(--color-lime)]">{money(invTotalCents)}</p>
                <p className="mt-1 text-xs text-[var(--color-subtle)]">Reserva de emergência: 97% da meta de 6 meses concluída</p>
              </section>
              <div className="space-y-2.5">
                {INITIAL_INVESTMENTS.map((inv) => (
                  <div key={inv.id} className="card flex items-center justify-between p-4">
                    <div>
                      <p className="text-sm font-semibold">{inv.name}</p>
                      <p className="text-xs text-[var(--color-muted)]">{inv.institution} · {inv.rateLabel}</p>
                    </div>
                    <span className="num text-base font-bold text-[var(--color-lime)]">{money(inv.balanceCents)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══ TAB 6: HENRI IA ═══ */}
          {tab === "assessor" && (
            <div className="space-y-4">
              <section className="card flex items-center justify-between p-5">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--color-subtle)]">Livre para gastar hoje</p>
                  <p className="num mt-1 text-3xl font-bold text-[var(--color-emerald)]">{money(safeTodayCents)}<span className="text-xs font-normal text-[var(--color-subtle)]">/dia</span></p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-[var(--color-subtle)]">Assinaturas pendentes</p>
                  <p className="num font-semibold">{money(unpaidSubsCents)}</p>
                </div>
              </section>

              <section className="card space-y-2.5 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold"><ShoppingBag className="h-4 w-4 text-[var(--color-emerald)]" /> Simulador: Posso comprar?</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input value={simVal} onChange={(e) => setSimVal(e.target.value)} placeholder="Valor total (ex: 600)" className="rounded-xl border border-white/10 bg-[#19191D] px-3 py-2 text-sm" />
                  <select value={simInst} onChange={(e) => setSimInst(Number(e.target.value))} className="rounded-xl border border-white/10 bg-[#19191D] px-3 py-2 text-sm">
                    {[1, 2, 3, 6, 10, 12].map((n) => <option key={n} value={n}>{n}x sem juros</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const v = Number(simVal.replace(",", "."));
                      if (!v || v <= 0) return;
                      const parc = Math.round((v * 100) / simInst);
                      const newSafe = safeTodayCents - Math.round(parc / 30);
                      setSimRes(`${newSafe > 5000 ? "🟢 Compra viável" : "🟡 Atenção — aperta o mês"} · Parcela: ${formatBRL(parc)}/mês · Novo Livre hoje: ${formatBRL(newSafe)}/dia`);
                    }}
                    className="rounded-xl bg-[var(--color-lime)] py-2 text-xs font-bold text-black"
                  >
                    Simular
                  </button>
                </div>
                {simRes && <p className="rounded-xl border border-[var(--color-emerald)]/30 bg-[var(--color-emerald)]/10 p-3 text-xs">{simRes}</p>}
              </section>

              <section className="card pierre-chat-bg overflow-hidden">
                <div className="flex items-center gap-2 border-b border-white/[0.08] bg-black/60 px-4 py-3">
                  <Sparkles className="h-4 w-4 text-[var(--color-lime)]" />
                  <span className="text-sm font-semibold">Henri IA · Consultor CFO</span>
                </div>
                <div className="max-h-80 min-h-[220px] space-y-3 overflow-y-auto p-4">
                  {chatMsgs.length === 0 ? (
                    <div className="space-y-2 py-4">
                      {["Quanto gasto com assinaturas?", "Como estão meus parcelamentos no Inter?", "Posso comprar um tênis de 600 em 3x?", "Qual meu saldo no Swile?"].map((p) => (
                        <button key={p} type="button" onClick={() => sendChat(p)} className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-left text-xs text-white/90 hover:border-[var(--color-lime)]/50">
                          <span>↳ {p}</span>
                          <span className="text-[var(--color-subtle)]">↗</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    chatMsgs.map((m) => (
                      <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-[var(--color-lime)] font-medium text-black" : "border border-white/10 bg-[#19191D] text-white"}`}>
                          {m.text}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); sendChat(chatInput); }} className="flex gap-2 border-t border-white/[0.08] p-3">
                  <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Pergunte sobre faturas, parcelas, Swile..." className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#19191D] px-3.5 py-2 text-sm outline-none" />
                  <button type="submit" className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-black">
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Bottom Tab Bar flutuante com efeito Uber (auto-hide no scroll) + arraste/hold */}
      <nav
        aria-label="Navegação principal"
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(calc(var(--safe-bottom)-0.45rem),0.45rem)] transition-all duration-300 ease-out lg:hidden ${
          navHidden && dragPct === null ? "translate-y-[140%] opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div
            ref={navPillRef}
            onPointerDown={(e) => {
              pointerDownRef.current = true;
              dragActiveRef.current = false;
              dragStartXRef.current = e.clientX;
              const startX = e.clientX;
              const el = e.currentTarget;
              const pid = e.pointerId;
              if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
              holdTimerRef.current = setTimeout(() => {
                if (!pointerDownRef.current) return;
                dragActiveRef.current = true;
                try { el.setPointerCapture(pid); } catch { /* ignore */ }
                const { pct, idx } = computeDrag(startX);
                setDragPct(pct);
                setDragHoverIdx(idx);
              }, 180);
            }}
            onPointerMove={(e) => {
              if (!pointerDownRef.current) return;
              if (!dragActiveRef.current && Math.abs(e.clientX - dragStartXRef.current) > 8) {
                if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
                dragActiveRef.current = true;
                try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
              }
              if (!dragActiveRef.current) return;
              const { pct, idx } = computeDrag(e.clientX);
              setDragPct(pct);
              setDragHoverIdx(idx);
            }}
            onPointerUp={(e) => {
              if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
              const wasDragging = dragActiveRef.current;
              pointerDownRef.current = false;
              dragActiveRef.current = false;
              if (!wasDragging) return;
              const { idx } = computeDrag(e.clientX);
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
              setDragPct(null);
              setDragHoverIdx(null);
              const target = MOBILE_NAV[idx];
              if (target) setTab(target.id);
            }}
            onPointerCancel={() => {
              if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
              pointerDownRef.current = false;
              dragActiveRef.current = false;
              setDragPct(null);
              setDragHoverIdx(null);
            }}
            className="pointer-events-auto relative flex flex-1 touch-none select-none items-center rounded-full border border-white/[0.14] bg-[#101014]/55 px-2 py-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            style={{ WebkitBackdropFilter: "blur(24px)" }}
          >
            {dragPct !== null && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-1.5 left-2 scale-[1.04] rounded-full border border-white/[0.16] bg-white/[0.16] transition-none"
                style={{
                  width: `calc((100% - 1rem) / ${MOBILE_NAV.length})`,
                  transform: `translateX(${dragPct}%)`,
                }}
              />
            )}
            {MOBILE_NAV.map((item, idx) => {
              const Icon = item.icon;
              const hi = dragHoverIdx !== null ? dragHoverIdx === idx : activeNavIdx === idx;
              const selectedIdle = dragPct === null && activeNavIdx === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { if (!dragActiveRef.current) setTab(item.id); }}
                  className={`relative z-10 flex flex-1 flex-col items-center justify-center gap-1 rounded-full py-2 text-[11px] font-medium transition-colors duration-150 ${
                    selectedIdle ? "bg-white/[0.12] text-[var(--color-lime)]" : hi ? "text-[var(--color-lime)]" : "text-white/80"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setTab("assessor")}
            aria-label="Henri IA"
            className={`pointer-events-auto flex h-14 w-14 shrink-0 items-center justify-center rounded-full border shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl transition active:scale-90 ${tab === "assessor" ? "border-[var(--color-lime)] bg-[var(--color-lime)]/90 text-black" : "border-white/[0.14] bg-[#101014]/55 text-white"}`}
            style={{ WebkitBackdropFilter: "blur(24px)" }}
          >
            <Sparkles className="h-6 w-6" />
          </button>
        </div>
      </nav>

      {/* Modal Gerenciar Categorias */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#101013]">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <span className="flex items-center gap-2 text-sm font-bold"><Tag className="h-4 w-4 text-[var(--color-lime)]" /> Gerenciar Categorias</span>
              <button type="button" onClick={() => setShowCatModal(false)} className="rounded-full bg-white/[0.06] p-1.5 text-[var(--color-muted)]"><X className="h-4 w-4" /></button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCatName.trim()) return;
                const key = newCatName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
                setCategories((prev) => [...prev, { id: `c-${Date.now()}`, key, name: newCatName.trim(), color: newCatColor, isDefault: false }]);
                setNewCatName("");
              }}
              className="space-y-3 border-b border-white/[0.08] p-4"
            >
              <div className="flex gap-2">
                <input value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="Nova categoria (ex: Pets)" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#18181C] px-3 py-2 text-sm" />
                <button type="submit" className="rounded-xl bg-[var(--color-lime)] px-3.5 py-2 text-xs font-bold text-black">Criar</button>
              </div>
              <div className="flex gap-1.5">
                {COLOR_SWATCHES.map((c) => (
                  <button key={c} type="button" onClick={() => setNewCatColor(c)} className={`h-6 w-6 rounded-full ${newCatColor === c ? "ring-2 ring-white" : "opacity-70"}`} style={{ backgroundColor: c }} />
                ))}
              </div>
            </form>
            <div className="max-h-72 divide-y divide-white/[0.06] overflow-y-auto px-4 py-1">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="text-sm">{c.name}</span>
                  </div>
                  {c.key !== "outros" && (
                    <button
                      type="button"
                      onClick={() => {
                        setTxs((prev) => prev.map((t) => (t.category === c.key ? { ...t, category: "outros" } : t)));
                        setCategories((prev) => prev.filter((x) => x.id !== c.id));
                      }}
                      className="rounded-lg p-1 text-[var(--color-subtle)] hover:text-[var(--color-coral)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pop-up Interativo de Triagem do Henri (Swile + Categorias) */}
      {triageOpen && curTriage && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#101013] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div>
                <p className="text-xs font-bold text-[var(--color-lime)]">Triagem do Henri</p>
                <p className="text-[10px] text-[var(--color-subtle)]">1 de {pendingTriage.length} pendente(s)</p>
              </div>
              <button type="button" onClick={() => setTriageOpen(false)} className="rounded-full bg-white/[0.06] p-1.5 text-[var(--color-muted)]"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#16161A] p-4">
                <div>
                  <p className="text-[11px] text-[var(--color-muted)]">{accMap.get(curTriage.accountId)?.institution} · {curTriage.date}</p>
                  <p className="mt-1 text-base font-bold">{curTriage.merchant}</p>
                </div>
                <span className="num text-lg font-bold text-[var(--color-coral)]">{money(Math.abs(curTriage.amountCents))}</span>
              </div>

              {(curTriage.reviewReason === "swile_bucket" || curTriage.reviewReason === "both") && !curTriage.swileWalletType ? (
                <div className="mt-4 space-y-3">
                  <p className="text-sm font-medium">Essa compra no Swile saiu de qual saldo?</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => resolveTriageSwile("alimentacao")} className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-[#18181D] p-4 hover:border-[var(--color-lime)]/60 active:scale-95">
                      <Utensils className="h-6 w-6 text-[var(--color-lime)]" />
                      <span className="text-sm font-bold">Alimentação</span>
                      <span className="text-[10px] text-[var(--color-muted)]">VR / VA</span>
                    </button>
                    <button type="button" onClick={() => resolveTriageSwile("saldo_livre")} className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-[#18181D] p-4 hover:border-[var(--color-lime)]/60 active:scale-95">
                      <Wallet className="h-6 w-6 text-[var(--color-emerald)]" />
                      <span className="text-sm font-bold">Saldo Livre</span>
                      <span className="text-[10px] text-[var(--color-muted)]">Comissão / Prêmio</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <p className="text-sm font-medium">Não reconheci esta compra. Em qual categoria devo encaixar?</p>
                  <div className="grid max-h-52 grid-cols-2 gap-2 overflow-y-auto">
                    {categories.filter((c) => c.key !== "outros").map((c) => (
                      <button key={c.key} type="button" onClick={() => resolveTriageCategory(c.key)} className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#18181D] px-3 py-2.5 text-left text-xs font-medium hover:border-[var(--color-lime)]/60">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                        <span className="truncate">{c.name}</span>
                      </button>
                    ))}
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-[var(--color-muted)]">
                    <span className={`flex h-4 w-4 items-center justify-center rounded border ${rememberRule ? "border-[var(--color-lime)] bg-[var(--color-lime)] text-black" : "border-white/20"}`}>
                      {rememberRule && <Check className="h-3 w-3" />}
                    </span>
                    <input type="checkbox" checked={rememberRule} onChange={(e) => setRememberRule(e.target.checked)} className="sr-only" />
                    Lembrar para próximas compras neste estabelecimento
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
