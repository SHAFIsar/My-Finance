import React, { useState, useMemo } from "react";
import {
  LayoutDashboard ArrowUpRight, ArrowDownRight, Wallet, PiggyBank,
  Receipt, Target, Sparkles, Settings, Bell, Search, Plane,
  ShieldCheck, Home as HomeIcon, ShoppingBag, Utensils, Car, Zap,
  HeartPulse, Send, Menu, X, TrendingUp, Mail, Lock, Eye, EyeOff,
  Plus, Filter, Download, ChevronDown, Moon, Globe, CreditCard,
  BellRing, ShieldAlert, Trash2, LogOut, User, ArrowRight, Check
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, BarChart, Bar
} from "recharts";

/* ================================================================== */
/*  MOCK DATA                                                          */
/* ================================================================== */

const SUMMARY = { balance: 24580.32, income: 8200, expenses: 5230, savingsRate: 36 };

const TREND = [
  { d: "Mon", v: 21200 }, { d: "Tue", v: 21850 }, { d: "Wed", v: 21500 },
  { d: "Thu", v: 22700 }, { d: "Fri", v: 23100 }, { d: "Sat", v: 23950 },
  { d: "Sun", v: 24580 },
];

const CATEGORIES = [
  { name: "Housing", value: 2200, color: "#818CF8", icon: HomeIcon },
  { name: "Food", value: 780, color: "#34D399", icon: Utensils },
  { name: "Health", value: 500, color: "#FBBF24", icon: HeartPulse },
  { name: "Transport", value: 420, color: "#FB7185", icon: Car },
  { name: "Shopping", value: 610, color: "#22D3EE", icon: ShoppingBag },
  { name: "Utilities", value: 380, color: "#A78BFA", icon: Zap },
  { name: "Other", value: 340, color: "#94A3B8", icon: Wallet },
];

const BUDGETS = [
  { name: "Food & Dining", spent: 780, limit: 900, color: "#34D399", icon: Utensils },
  { name: "Shopping", spent: 610, limit: 650, color: "#22D3EE", icon: ShoppingBag },
  { name: "Entertainment", spent: 210, limit: 300, color: "#FBBF24", icon: Sparkles },
  { name: "Transport", spent: 420, limit: 400, color: "#FB7185", icon: Car },
  { name: "Utilities", spent: 380, limit: 450, color: "#A78BFA", icon: Zap },
  { name: "Health", spent: 500, limit: 600, color: "#F472B6", icon: HeartPulse },
];

const TRANSACTIONS = [
  { id: 1, name: "Whole Foods Market", cat: "Food", date: "Jul 11", amount: -86.42, icon: Utensils, color: "#34D399" },
  { id: 2, name: "Freelance Payment", cat: "Income", date: "Jul 10", amount: 1450.0, icon: Wallet, color: "#818CF8" },
  { id: 3, name: "Uber", cat: "Transport", date: "Jul 10", amount: -18.6, icon: Car, color: "#FB7185" },
  { id: 4, name: "Rent", cat: "Housing", date: "Jul 09", amount: -2200.0, icon: HomeIcon, color: "#818CF8" },
  { id: 5, name: "Zara", cat: "Shopping", date: "Jul 08", amount: -142.99, icon: ShoppingBag, color: "#22D3EE" },
  { id: 6, name: "Electric Bill", cat: "Utilities", date: "Jul 07", amount: -96.3, icon: Zap, color: "#A78BFA" },
  { id: 7, name: "Salary Deposit", cat: "Income", date: "Jul 05", amount: 4200.0, icon: Wallet, color: "#818CF8" },
  { id: 8, name: "CVS Pharmacy", cat: "Health", date: "Jul 05", amount: -42.1, icon: HeartPulse, color: "#F472B6" },
  { id: 9, name: "Netflix", cat: "Entertainment", date: "Jul 04", amount: -15.99, icon: Sparkles, color: "#FBBF24" },
  { id: 10, name: "Trader Joe's", cat: "Food", date: "Jul 03", amount: -64.2, icon: Utensils, color: "#34D399" },
  { id: 11, name: "Shell Gas Station", cat: "Transport", date: "Jul 02", amount: -52.4, icon: Car, color: "#FB7185" },
  { id: 12, name: "Gym Membership", cat: "Health", date: "Jul 01", amount: -49.0, icon: HeartPulse, color: "#F472B6" },
];

const GOALS = [
  { name: "Emergency Fund", current: 8200, target: 12000, color: "#34D399", icon: ShieldCheck, due: "Dec 2026" },
  { name: "Bali Trip", current: 2350, target: 4000, color: "#22D3EE", icon: Plane, due: "Mar 2027" },
  { name: "New Home", current: 15400, target: 60000, color: "#FBBF24", icon: HomeIcon, due: "2029" },
];

const TIPS = [
  { title: "You're on track", body: "Savings rate of 36% beats your 3-month average by 6%.", tone: "good" },
  { title: "Watch transport spend", body: "You're 5% over your transport budget this month.", tone: "warn" },
  { title: "Idle cash detected", body: "$3,200 has sat uninvested for 40+ days â€” consider a high-yield account.", tone: "info" },
];

const CHAT_SEED = [
  { role: "ai", text: "Hi Amara â€” I've reviewed your last 30 days. Want a quick summary, or ask me anything about your money?" },
  { role: "user", text: "How much could I save if I cut dining out by half?" },
  { role: "ai", text: "Cutting dining spend by half would free up roughly $390/month â€” about $4,680/year, enough to fully fund your Bali Trip goal 5 months early." },
];

const PROMPTS = ["Summarize this month", "How's my Emergency Fund pace?", "Where can I cut spending?", "Am I ready to invest more?"];

const NAV = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Transactions", icon: Receipt },
  { label: "Budgets", icon: PiggyBank },
  { label: "Goals", icon: Target },
  { label: "Advisor", icon: Sparkles },
  { label: "Settings", icon: Settings },
];

const money = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

/* ================================================================== */
/*  SHARED PRIMITIVES                                                   */
/* ================================================================== */

const Glass = ({ className = "", children, ...rest }) => (
  <div
    className={`rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.35)] ${className}`}
    {...rest}
  >
    {children}
  </div>
);

const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="font-[Sora] text-xl font-semibold text-white sm:text-2xl">{title}</h2>
      <p className="text-xs text-white/40 sm:text-sm">{subtitle}</p>
    </div>
    {action}
  </div>
);

const Toggle = ({ checked, onChange }) => (
  <button
    onClick={() => onChange(!checked)}
    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-emerald-400" : "bg-white/10"}`}
  >
    <span
      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`}
    />
  </button>
);

/* ================================================================== */
/*  LOGIN PAGE                                                          */
/* ================================================================== */

function LoginPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [showPw, setShowPw] = useState(false);

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#070914] p-4 font-[Inter]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600&display=swap');
      `}</style>
      <div
        className="pointer-events-none fixed inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 15% -10%, rgba(52,211,153,0.18), transparent), radial-gradient(ellipse 80% 50% at 90% 15%, rgba(129,140,248,0.2), transparent), radial-gradient(ellipse 60% 40% at 50% 110%, rgba(129,140,248,0.12), transparent)",
        }}
      />

      <div className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-[0_8px_60px_rgba(0,0,0,0.5)] backdrop-blur-2xl lg:grid-cols-2">
        {/* Branding panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-white/[0.03] p-8 lg:flex">
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl" />

          <div className="relative flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-indigo-500 shadow-lg shadow-emerald-500/20">
              <TrendingUp size={18} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-[Sora] text-lg font-semibold text-white">Lumen</span>
          </div>

          <div className="relative">
            <p className="font-[Sora] text-2xl font-semibold leading-snug text-white">
              Your money,<br />finally clear.
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/45">
              Track spending, hit savings goals, and get AI-backed advice â€” all in one glass-clear dashboard.
            </p>

            <div className="mt-6 h-20 w-full max-w-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={TREND}>
                  <defs>
                    <linearGradient id="loginPulse" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34D399" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#34D399" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke="#34D399" strokeWidth={2} fill="url(#loginPulse)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <p className="relative text-[11px] text-white/25">Trusted with $2.1B+ tracked across 40,000 users</p>
        </div>

        {/* Form panel */}
        <div className="p-8 sm:p-10">
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-indigo-500">
              <TrendingUp size={16} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-[Sora] text-base font-semibold text-white">Lumen</span>
          </div>

          <h1 className="font-[Sora] text-2xl font-semibold text-white">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1 text-sm text-white/40">
            {mode === "login" ? "Log in to see your financial pulse." : "Start tracking in under a minute."}
          </p>

          <form
            onSubmit={(e) => { e.preventDefault(); onLogin(); }}
            className="mt-6 space-y-4"
          >
            {mode === "signup" && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/50">Full name</label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <User size={15} className="text-white/30" />
                  <input required placeholder="Amara Osei" className="w-full bg-transparent text-sm text-white placeholder:text-white/25 focus:outline-none" />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/50">Email</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 focus-within:border-emerald-400/40">
                <Mail size={15} className="text-white/30" />
                <input required type="email" placeholder="you@example.com" className="w-full bg-transparent text-sm text-white placeholder:text-white/25 focus:outline-none" />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-medium text-white/50">Password</label>
                {mode === "login" && <button type="button" className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300">Forgot?</button>}
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 focus-within:border-emerald-400/40">
                <Lock size={15} className="text-white/30" />
                <input required type={showPw ? "text" : "password"} placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" className="w-full bg-transparent text-sm text-white placeholder:text-white/25 focus:outline-none" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="text-white/30 hover:text-white/60">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-indigo-500 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-500/20 transition-transform hover:scale-[1.01] active:scale-[0.99]"
            >
              {mode === "login" ? "Log in" : "Create account"} <ArrowRight size={15} />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] text-white/30">or continue with</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button onClick={onLogin} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] py-2.5 text-sm font-medium text-white/80 hover:bg-white/[0.06]">
              <span className="grid h-4 w-4 place-items-center rounded-full bg-white text-[10px] font-bold text-slate-900">G</span> Google
            </button>
            <button onClick={onLogin} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] py-2.5 text-sm font-medium text-white/80 hover:bg-white/[0.06]">
              <span className="grid h-4 w-4 place-items-center rounded-full bg-white text-[10px] font-bold text-slate-900"></span> Apple
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-white/40">
            {mode === "login" ? "New to Lumen?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="font-medium text-emerald-400 hover:text-emerald-300"
            >
              {mode === "login" ? "Create an account" : "Log in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  SIDEBAR + TOPBAR                                                    */
/* ================================================================== */

function Sidebar({ active, setActive, open, setOpen, onLogout }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed z-40 lg:z-0 top-0 left-0 h-full w-64 shrink-0 p-4 transition-transform duration-300 lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <Glass className="flex h-full flex-col p-5">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-indigo-500 shadow-lg shadow-emerald-500/20">
                <TrendingUp size={18} className="text-white" strokeWidth={2.5} />
              </div>
              <span className="font-[Sora] text-lg font-semibold tracking-tight text-white">Lumen</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/60 lg:hidden"><X size={20} /></button>
          </div>

          <nav className="flex flex-1 flex-col gap-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => { setActive(item.label); setOpen(false); }}
                  className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${isActive ? "bg-white/10 text-white shadow-inner shadow-white/5" : "text-white/50 hover:bg-white/5 hover:text-white/80"}`}
                >
                  <Icon size={17} strokeWidth={2} className={isActive ? "text-emerald-400" : ""} />
                  {item.label}
                  {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-emerald-400 to-indigo-500" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-white/85">Amara Osei</p>
              <p className="truncate text-[10px] text-white/40">amara@lumen.app</p>
            </div>
            <button onClick={onLogout} className="text-white/40 hover:text-rose-400" title="Log out">
              <LogOut size={15} />
            </button>
          </div>
        </Glass>
      </aside>
    </>
  );
}

function Topbar({ setOpen, title, subtitle }) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button onClick={() => setOpen(true)} className="text-white/70 lg:hidden"><Menu size={22} /></button>
        <div>
          <h1 className="font-[Sora] text-xl font-semibold text-white sm:text-2xl">{title}</h1>
          <p className="text-xs text-white/40 sm:text-sm">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Glass className="hidden items-center gap-2 px-3 py-2 sm:flex">
          <Search size={15} className="text-white/40" />
          <input placeholder="Search" className="w-32 bg-transparent text-xs text-white placeholder:text-white/30 focus:outline-none" />
        </Glass>
        <Glass className="grid h-10 w-10 place-items-center"><Bell size={16} className="text-white/60" /></Glass>
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-400 to-indigo-500" />
      </div>
    </div>
  );
}

/* ================================================================== */
/*  DASHBOARD PAGE                                                      */
/* ================================================================== */
function BalanceHero() {
  return (
    <Glass className="relative col-span-12 overflow-hidden p-6 lg:col-span-7">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-white/40">Total Balance</p>
          <p className="mt-2 font-[JetBrains_Mono] text-4xl font-semibold text-white sm:text-5xl">{money(SUMMARY.balance)}</p>
          <div className="mt-3 flex items-center gap-1.5 text-sm text-emerald-400">
            <ArrowUpRight size={15} /><span className="font-medium">+12.4%</span><span className="text-white/35">vs last month</span>
          </div>
        </div>
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full
