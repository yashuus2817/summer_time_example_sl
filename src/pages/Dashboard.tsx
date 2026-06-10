import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../context/ExpenseContext';
import { generateAIInsights } from '../utils/aiEngine';
import { exportToCSV, exportToPDF } from '../utils/export';
import { useToast } from '../components/Toast';
import { Sidebar } from '../components/Sidebar';
import confetti from 'canvas-confetti';
import { 
  Plus, 
  Trash2, 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  PieChart as PieIcon, 
  Sparkles, 
  Calendar as CalIcon,
  Bell, 
  ArrowDownWideNarrow, 
  Search, 
  Filter, 
  FileDown, 
  AlertCircle,
  Smile,
  X,
  PlusCircle,
  Activity
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  Legend 
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { 
    expenses, 
    budgets, 
    reminders, 
    addExpense, 
    deleteExpense, 
    updateBudget, 
    addReminder, 
    deleteReminder 
  } = useExpenses();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Modal control states
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);

  // Form states
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);

  const [remTitle, setRemTitle] = useState('');
  const [remAmount, setRemAmount] = useState('');
  const [remCategory, setRemCategory] = useState('Bills');
  const [remDueDate, setRemDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [remFrequency, setRemFrequency] = useState<'monthly' | 'weekly' | 'yearly'>('monthly');

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      showToast('You must be signed in to access the dashboard.', 'warning');
      navigate('/login');
    }
  }, [user, authLoading, navigate, showToast]);

  // Simulate loader state
  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => setLoading(false), 900);
      return () => clearTimeout(timer);
    }
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin" />
          <p className="text-sm font-semibold text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Generate AI Insights dynamically
  const aiResult = generateAIInsights(expenses, budgets);

  // Summaries
  const totalIncome = expenses
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalExpense = expenses
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0);

  const remainingBudget = Object.values(budgets || {}).reduce((sum, b) => sum + b, 0) - totalExpense;
  const netSavings = totalIncome - totalExpense;

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Food': return '#06b6d4'; // Cyan
      case 'Travel': return '#6366f1'; // Indigo
      case 'Shopping': return '#f43f5e'; // Rose
      case 'Bills': return '#e5e7eb'; // Gray
      case 'Entertainment': return '#f59e0b'; // Amber
      default: return '#8b5cf6'; // Purple
    }
  };

  // Add Expense form handler
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      showToast('Please enter a valid amount.', 'warning');
      return;
    }
    if (!description.trim()) {
      showToast('Please enter a transaction description.', 'warning');
      return;
    }

    addExpense({
      amount: Number(amount),
      category: type === 'income' ? 'Income' : category,
      type,
      description: description.trim(),
      date,
      isRecurring,
    });

    showToast(`Successfully added ₹${Number(amount).toFixed(2)} transaction.`, 'success');
    
    // Budget limit check celebration or warnings
    if (type === 'expense') {
      const catSpent = expenses
        .filter(exp => exp.category === category && exp.type === 'expense')
        .reduce((sum, exp) => sum + exp.amount, 0) + Number(amount);
      const catLimit = budgets[category];
      if (catLimit && catSpent >= catLimit) {
        showToast(`Warning: You have exceeded your ${category} budget!`, 'error');
      } else if (catLimit && catSpent >= catLimit * 0.8) {
        showToast(`Warning: You have utilized 80% of your ${category} budget limit.`, 'warning');
      }
    } else {
      // Income added celebration
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 }
      });
    }

    // Reset Form
    setAmount('');
    setDescription('');
    setIsRecurring(false);
    setIsExpenseModalOpen(false);
  };

  // Add Reminder form handler
  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) {
      showToast('Please enter a bill reminder title.', 'warning');
      return;
    }
    if (!remAmount || isNaN(Number(remAmount)) || Number(remAmount) <= 0) {
      showToast('Please enter a valid bill amount.', 'warning');
      return;
    }

    addReminder({
      title: remTitle.trim(),
      amount: Number(remAmount),
      category: remCategory,
      dueDate: remDueDate,
      frequency: remFrequency,
    });

    showToast(`Reminder set for ${remTitle}.`, 'success');
    setRemTitle('');
    setRemAmount('');
    setIsReminderModalOpen(false);
  };

  // Chart Formatting Data
  // 1. Category Distribution for Pie Chart
  const pieData = Object.keys(budgets || {}).map((cat) => {
    const spent = expenses
      .filter((e) => e.category === cat && e.type === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);
    return { name: cat, value: spent };
  }).filter(item => item.value > 0);

  // 2. Cumulative Area Chart
  const areaData = [...expenses]
    .reverse()
    .reduce((acc: { date: string; Income: number; Expense: number }[], current) => {
      const dateKey = new Date(current.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const existing = acc.find(item => item.date === dateKey);
      
      const inc = current.type === 'income' ? current.amount : 0;
      const exp = current.type === 'expense' ? current.amount : 0;

      if (existing) {
        existing.Income += inc;
        existing.Expense += exp;
      } else {
        acc.push({ date: dateKey, Income: inc, Expense: exp });
      }
      return acc;
    }, []);

  // Filter Transactions
  const filteredExpenses = expenses.filter((exp) => {
    const matchesSearch = 
      exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = 
      filterType === 'all' || exp.type === filterType;
      
    const matchesCategory = 
      filterCategory === 'all' || exp.category === filterCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row bg-grid-dots text-slate-100 antialiased">
      {/* Custom Collapsible Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Panel Frame */}
      <main className="flex-grow min-h-screen p-4 md:p-8 pt-20 md:pt-8 flex flex-col overflow-y-auto">
        
        {/* Animated Skeleton Loading State */}
        {loading ? (
          <div className="animate-pulse flex flex-col gap-6 w-full max-w-7xl mx-auto">
            <div className="flex justify-between items-center h-12 bg-slate-900/60 rounded-xl mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div className="h-28 bg-slate-900/60 rounded-2xl" />
              <div className="h-28 bg-slate-900/60 rounded-2xl" />
              <div className="h-28 bg-slate-900/60 rounded-2xl" />
              <div className="h-28 bg-slate-900/60 rounded-2xl" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-96 bg-slate-900/60 rounded-2xl" />
              <div className="h-96 bg-slate-900/60 rounded-2xl" />
            </div>
          </div>
        ) : (
          <div className="w-full max-w-7xl mx-auto flex flex-col gap-6">
            
            {/* Top Greeting Header */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900/60 pb-5">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold font-display">
                  Welcome back, <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">{user.name}</span>!
                </h1>
                <p className="text-xs md:text-sm text-slate-400 mt-1">Here is a smart overview of your client ledger cashflows.</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setIsExpenseModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/10 flex items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Transaction
                </button>
              </div>
            </header>

            {/* TAB OVERVIEW */}
            {activeTab === 'overview' && (
              <>
                {/* 4 Summary Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Total Income */}
                  <div className="glass-card p-5 text-left relative overflow-hidden group">
                    <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Income</span>
                    <h3 className="text-2xl font-extrabold font-display text-emerald-400 mt-1.5">
                      +₹{totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2">Historical deposits loaded</p>
                  </div>

                  {/* Total Expense */}
                  <div className="glass-card p-5 text-left relative overflow-hidden group">
                    <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                      <ArrowDownRight className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Expenses</span>
                    <h3 className="text-2xl font-extrabold font-display text-rose-400 mt-1.5">
                      -₹{totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2">Charged this month</p>
                  </div>

                  {/* Net Savings */}
                  <div className="glass-card p-5 text-left relative overflow-hidden group">
                    <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Net Savings</span>
                    <h3 className={`text-2xl font-extrabold font-display mt-1.5 ${netSavings >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
                      {netSavings >= 0 ? '+' : ''}₹{netSavings.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2">Combined net balance</p>
                  </div>

                  {/* Remaining Budget */}
                  <div className="glass-card p-5 text-left relative overflow-hidden group">
                    <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                      <Activity className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Budget Safety Pool</span>
                    <h3 className="text-2xl font-extrabold font-display mt-1.5 text-slate-100">
                      ₹{remainingBudget.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${remainingBudget >= 0 ? 'bg-cyan-500' : 'bg-rose-500'}`} 
                        style={{ 
                          width: `${Object.values(budgets || {}).reduce((a, b) => a + b, 0) > 0 
                            ? Math.min(100, Math.max(0, (remainingBudget / Object.values(budgets || {}).reduce((a, b) => a + b, 0)) * 100))
                            : 0}%` 
                        }} 
                      />
                    </div>
                  </div>
                </div>

                {/* Primary Chart Area & AI insights grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Recharts Cumulative Flow */}
                  <div className="glass-card p-5 lg:col-span-2 flex flex-col text-left">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <Activity className="w-4.5 h-4.5 text-cyan-400" /> Income vs Expenses Over Time
                    </h3>
                    <div className="w-full h-80">
                      {areaData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={areaData}>
                            <defs>
                              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b/30" />
                            <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                            <ChartTooltip 
                              contentStyle={{ 
                                backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                                border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: '12px',
                                color: '#f8fafc'
                              }} 
                            />
                            <Area type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                            <Area type="monotone" dataKey="Expense" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 text-sm">
                          No transaction records to display. Add some first.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* AI Spending Insights Panel */}
                  <div className="glass-card p-5 flex flex-col text-left justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-4.5 h-4.5 text-indigo-400 animate-pulse" /> AI Spending Analyst
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-cyan-950/20 text-cyan-400 text-xs font-bold font-display">
                          Health: {aiResult.score}%
                        </span>
                      </h3>
                      
                      {/* Insights List */}
                      <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
                        {aiResult.insights.map((ins) => (
                          <div
                            key={ins.id}
                            className={`p-3 rounded-xl border flex gap-2.5 text-xs leading-relaxed ${
                              ins.type === 'warning'
                                ? 'border-rose-500/20 bg-rose-500/5 text-rose-300'
                                : ins.type === 'insight'
                                ? 'border-cyan-500/20 bg-cyan-500/5 text-cyan-300'
                                : 'border-emerald-500/20 bg-emerald-500/5 text-emerald-300'
                            }`}
                          >
                            <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                            <div>
                              <h4 className="font-bold mb-0.5">{ins.title}</h4>
                              <p className="opacity-90">{ins.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-slate-800/60 pt-4 mt-4 text-center">
                      <p className="text-[11px] text-slate-500 italic flex items-center justify-center gap-1">
                        <Smile className="w-3.5 h-3.5 text-cyan-500" /> Heuristic model analysis updated just now.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sub row with Category breakdown pie chart */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Category Pie Chart */}
                  <div className="glass-card p-5 text-left flex flex-col">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <PieIcon className="w-4.5 h-4.5 text-rose-400" /> Category Expenditures
                    </h3>
                    <div className="w-full h-60 flex items-center justify-center">
                      {pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {pieData.map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={getCategoryColor(entry.name)} />
                              ))}
                            </Pie>
                            <ChartTooltip 
                              contentStyle={{ 
                                backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                                border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: '12px',
                                color: '#f8fafc'
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-slate-500 text-sm">No expenses charged this month.</div>
                      )}
                    </div>
                    {/* Color legends */}
                    <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center mt-2 text-xs font-semibold">
                      {Object.keys(budgets).map(cat => (
                        <div key={cat} className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor(cat) }} />
                          <span className="text-slate-400">{cat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Upcoming Bill Reminders Quick-list */}
                  <div className="glass-card p-5 lg:col-span-2 text-left flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                        <Bell className="w-4.5 h-4.5 text-amber-400" /> Subscription Renewal Reminders
                      </h3>
                      
                      <div className="flex flex-col gap-2.5">
                        {reminders.slice(0, 3).map(rem => (
                          <div key={rem.id} className="p-3.5 rounded-xl border border-slate-800/40 bg-slate-900/10 flex items-center justify-between hover:border-slate-800 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs">
                                {rem.category[0]}
                              </div>
                              <div>
                                <h4 className="text-xs font-bold text-slate-200">{rem.title}</h4>
                                <p className="text-[10px] text-slate-500 mt-0.5">Due date: {new Date(rem.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} &bull; {rem.frequency}</p>
                              </div>
                            </div>
                            <span className="text-xs font-extrabold text-slate-300">₹{rem.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                          </div>
                        ))}
                        {reminders.length === 0 && (
                          <div className="text-slate-500 text-sm py-4 text-center">No active reminders configured.</div>
                        )}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setActiveTab('reminders')}
                      className="mt-4 w-full text-center text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
                    >
                      Configure Budgets & Reminders →
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* TAB TRANSACTIONS */}
            {activeTab === 'expenses' && (
              <div className="glass-card p-5 text-left flex flex-col gap-5">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900/60 pb-4">
                  <div>
                    <h3 className="text-md font-bold text-slate-300 flex items-center gap-1.5">
                      <ArrowDownWideNarrow className="w-4.5 h-4.5 text-cyan-400" /> Transaction Ledger Statements
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">Search, filter, and export transaction histories.</p>
                  </div>
                  
                  {/* Export buttons */}
                  <div className="flex gap-2 w-full md:w-auto">
                    <button
                      onClick={() => exportToCSV(expenses)}
                      className="px-3.5 py-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/40 text-slate-300 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" /> CSV Spreadsheet
                    </button>
                    <button
                      onClick={() => exportToPDF(expenses)}
                      className="px-3.5 py-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/40 text-slate-300 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" /> PDF Invoice Document
                    </button>
                  </div>
                </div>

                {/* Filters Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  {/* Search input */}
                  <div className="md:col-span-2 relative">
                    <Search className="absolute left-3.5 top-3 text-slate-500 w-[16px] h-[16px]" />
                    <input
                      type="text"
                      placeholder="Search transactions (e.g. Starbucks)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="glass-input pl-10 pr-4 py-2.5 w-full text-xs outline-none"
                    />
                  </div>

                  {/* Filter Type */}
                  <div className="relative">
                    <Filter className="absolute left-3.5 top-3 text-slate-500 w-[16px] h-[16px]" />
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="glass-input pl-10 pr-4 py-2.5 w-full text-xs outline-none appearance-none cursor-pointer"
                    >
                      <option value="all">All Cashflow Types</option>
                      <option value="income">Income Deposits</option>
                      <option value="expense">Expense Debits</option>
                    </select>
                  </div>

                  {/* Filter Category */}
                  <div className="relative">
                    <Filter className="absolute left-3.5 top-3 text-slate-500 w-[16px] h-[16px]" />
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="glass-input pl-10 pr-4 py-2.5 w-full text-xs outline-none appearance-none cursor-pointer"
                    >
                      <option value="all">All Categories</option>
                      <option value="Food">Food</option>
                      <option value="Travel">Travel</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Bills">Bills</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Salary">Salary</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>
                </div>

                {/* Ledger Table */}
                <div className="overflow-x-auto rounded-2xl border border-slate-800/40">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900/40 border-b border-slate-850">
                        <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                        <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Description</th>
                        <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Category</th>
                        <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                        <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Amount</th>
                        <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredExpenses.map((exp) => (
                        <tr key={exp.id} className="border-b border-slate-900/60 hover:bg-slate-900/10 transition-colors">
                          <td className="p-4 text-xs text-slate-400 font-medium">
                            {new Date(exp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="p-4 text-xs font-bold text-slate-200">
                            {exp.description}
                          </td>
                          <td className="p-4 text-xs">
                            <span 
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold" 
                              style={{ 
                                backgroundColor: exp.category === 'Income' || exp.category === 'Salary' || exp.category === 'Freelance' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                                color: exp.category === 'Income' || exp.category === 'Salary' || exp.category === 'Freelance' ? '#10b981' : '#6366f1'
                              }}
                            >
                              {exp.category}
                            </span>
                          </td>
                          <td className="p-4 text-xs font-bold">
                            <span className={exp.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}>
                              {exp.type.toUpperCase()}
                            </span>
                          </td>
                          <td className={`p-4 text-xs font-extrabold text-right ${exp.type === 'income' ? 'text-emerald-400' : 'text-slate-100'}`}>
                            {exp.type === 'income' ? '+' : '-'}₹{exp.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => {
                                deleteExpense(exp.id);
                                showToast('Transaction removed.', 'info');
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 transition-colors cursor-pointer"
                              title="Delete transaction"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredExpenses.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">
                            No transactions match the search filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB ANALYTICS */}
            {activeTab === 'analytics' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Monthly Bar comparisons */}
                <div className="glass-card p-5 lg:col-span-2 text-left flex flex-col">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                    <Activity className="w-4.5 h-4.5 text-cyan-400" /> Monthly Comparative Cashflow
                  </h3>
                  <div className="w-full h-80">
                    {areaData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={areaData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b/30" />
                          <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                          <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                          <ChartTooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                              border: '1px solid rgba(255,255,255,0.08)',
                              borderRadius: '12px',
                              color: '#f8fafc'
                            }} 
                          />
                          <Legend wrapperStyle={{ fontSize: '11px' }} />
                          <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                        No transactions registered to compare.
                      </div>
                    )}
                  </div>
                </div>

                {/* Analytical breakdown suggestions card */}
                <div className="glass-card p-5 text-left flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <Sparkles className="w-4.5 h-4.5 text-indigo-400" /> Optimization Analytics
                    </h3>

                    <div className="flex flex-col gap-4 mt-2">
                      <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/40">
                        <h4 className="text-xs font-semibold text-slate-400 uppercase">Monthly Savings Margin</h4>
                        <div className="flex items-baseline gap-2 mt-1.5">
                          <p className="text-2xl font-bold text-cyan-400">{aiResult.summary.savingsRate}%</p>
                          <span className="text-[10px] text-slate-500">Savings Rate</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-2">
                          {aiResult.summary.savingsRate > 20 
                            ? 'Excellent savings rate! You are satisfying the 50/30/20 budget framework.'
                            : 'Consider trimming non-essential Shopping or Entertainment budgets to lift your margin above 15%.'}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/40">
                        <h4 className="text-xs font-semibold text-slate-400 uppercase">Highest Expense Impact</h4>
                        <div className="flex items-baseline gap-2 mt-1.5">
                          <p className="text-2xl font-bold text-rose-400">{aiResult.summary.topCategory}</p>
                          <span className="text-[10px] text-slate-500">Highest Category</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-2">
                          Spent a cumulative ₹{expenses.filter(e => e.category === aiResult.summary.topCategory && e.type === 'expense').reduce((sum, e) => sum + e.amount, 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })} on this category.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CALENDAR */}
            {activeTab === 'calendar' && (
              <div className="glass-card p-5 text-left flex flex-col gap-4">
                <div>
                  <h3 className="text-md font-bold text-slate-300 flex items-center gap-1.5">
                    <CalIcon className="w-4.5 h-4.5 text-cyan-400" /> Calendar Ledger Grid
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Track and view daily debit/credit records visually.</p>
                </div>

                {/* Calendar Grid wrapper */}
                <div className="grid grid-cols-7 gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-900">
                  {/* Days headers */}
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-[10px] font-bold text-slate-500 uppercase py-1 border-b border-slate-900">
                      {day}
                    </div>
                  ))}

                  {/* Render 31 simulated block calendar items (current month representation) */}
                  {Array.from({ length: 31 }, (_, i) => {
                    const dayNum = i + 1;
                    const dateString = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                    const dayExpenses = expenses.filter(e => e.date === dateString);

                    const dayTotalExpense = dayExpenses
                      .filter(e => e.type === 'expense')
                      .reduce((sum, e) => sum + e.amount, 0);

                    const dayTotalIncome = dayExpenses
                      .filter(e => e.type === 'income')
                      .reduce((sum, e) => sum + e.amount, 0);

                    return (
                      <div key={i} className="min-h-16 md:min-h-20 p-1.5 rounded-xl border border-slate-900/60 bg-slate-900/5 text-slate-400 flex flex-col justify-between hover:border-slate-800 transition-colors">
                        <span className="text-[10px] font-bold text-slate-600">{dayNum}</span>
                        
                        <div className="flex flex-col gap-0.5 mt-1">
                          {dayTotalIncome > 0 && (
                            <span className="text-[9px] font-extrabold text-emerald-400 bg-emerald-950/20 px-1 rounded truncate">
                              +₹{dayTotalIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                            </span>
                          )}
                          {dayTotalExpense > 0 && (
                            <span className="text-[9px] font-extrabold text-rose-400 bg-rose-950/20 px-1 rounded truncate">
                              -₹{dayTotalExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB REMINDERS */}
            {activeTab === 'reminders' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Budgets Limit Editor */}
                <div className="glass-card p-5 text-left flex flex-col gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Category Budget Limits</h3>
                    <p className="text-xs text-slate-500">Adjust safety limits for active spending alarms.</p>
                  </div>

                  <div className="flex flex-col gap-4.5 mt-2">
                    {Object.keys(budgets).map((cat) => (
                      <div key={cat} className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center text-xs font-bold">
                          <span className="text-slate-300">{cat}</span>
                          <span className="text-cyan-400">₹{budgets[cat].toLocaleString('en-IN')} / mo</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100000"
                          step="1000"
                          value={budgets[cat]}
                          onChange={(e) => {
                            updateBudget(cat, Number(e.target.value));
                          }}
                          className="w-full accent-cyan-500 bg-slate-850 h-1.5 rounded-lg cursor-pointer appearance-none"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      confetti({
                        particleCount: 50,
                        angle: 60,
                        spread: 55,
                        origin: { x: 0 }
                      });
                      showToast('Budgets thresholds saved!', 'success');
                    }}
                    className="mt-4 py-2 w-full text-center rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
                  >
                    Lock Targets
                  </button>
                </div>

                {/* Subscriptions checklists */}
                <div className="glass-card p-5 text-left flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Subscription Renewals</h3>
                      <p className="text-xs text-slate-500">Active recurring bills checkpoints.</p>
                    </div>
                    <button
                      onClick={() => setIsReminderModalOpen(true)}
                      className="p-1 rounded-lg hover:bg-slate-800/40 text-cyan-400 hover:text-cyan-300 transition-all flex items-center gap-1 text-xs font-bold"
                    >
                      <PlusCircle className="w-4 h-4" /> Add
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5 max-h-[320px] overflow-y-auto pr-1">
                    {reminders.map(rem => (
                      <div key={rem.id} className="p-3.5 rounded-xl border border-slate-800/40 bg-slate-900/10 flex items-center justify-between hover:border-slate-800 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs">
                            {rem.category[0]}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">{rem.title}</h4>
                            <p className="text-[10px] text-slate-500 mt-0.5">Due date: {new Date(rem.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} &bull; {rem.frequency}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-extrabold text-slate-300">₹{rem.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                          <button
                            onClick={() => {
                              deleteReminder(rem.id);
                              showToast('Bill reminder deleted.', 'info');
                            }}
                            className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {reminders.length === 0 && (
                      <div className="text-slate-500 text-sm py-4 text-center">No active reminders configured.</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal 1: Add Expense / Income Modal */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsExpenseModalOpen(false)} />
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border-slate-200/10 z-50 relative text-left">
            <button
              onClick={() => setIsExpenseModalOpen(false)}
              className="absolute right-4 top-4 p-1 rounded-lg text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-200 mb-4">Add Cashflow Transaction</h3>

            <form onSubmit={handleAddExpense} className="flex flex-col gap-4">
              
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`py-1.5 text-center text-xs font-bold rounded-lg transition-all ${type === 'expense' ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Expense Debit
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`py-1.5 text-center text-xs font-bold rounded-lg transition-all ${type === 'income' ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Income Deposit
                </button>
              </div>

              {/* Amount */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="glass-input px-4 py-2.5 text-sm outline-none"
                  required
                />
              </div>

              {/* Category selector (Expenses only) */}
              {type === 'expense' && (
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="glass-input px-4 py-2.5 text-sm outline-none cursor-pointer appearance-none"
                  >
                    <option value="Food">Food</option>
                    <option value="Travel">Travel</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Bills">Bills</option>
                    <option value="Entertainment">Entertainment</option>
                  </select>
                </div>
              )}

              {/* Description */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Starbucks Cappuccino"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="glass-input px-4 py-2.5 text-sm outline-none"
                  required
                />
              </div>

              {/* Date */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="glass-input px-4 py-2.5 text-sm outline-none cursor-pointer"
                  required
                />
              </div>

              {/* Recurring switcher */}
              <div className="flex items-center gap-2 select-none ml-0.5">
                <input
                  type="checkbox"
                  id="recurring"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="accent-cyan-500 h-4 w-4"
                />
                <label htmlFor="recurring" className="text-xs font-semibold text-slate-400 cursor-pointer">
                  This is a recurring subscription renewal
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="mt-2 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-500/10"
              >
                Log Transaction
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add Reminder Modal */}
      {isReminderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsReminderModalOpen(false)} />
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border-slate-200/10 z-50 relative text-left">
            <button
              onClick={() => setIsReminderModalOpen(false)}
              className="absolute right-4 top-4 p-1 rounded-lg text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-200 mb-4">Add Subscription Reminder</h3>

            <form onSubmit={handleAddReminder} className="flex flex-col gap-4">
              {/* Title */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Service Title</label>
                <input
                  type="text"
                  placeholder="e.g. Adobe Premium Suite"
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  className="glass-input px-4 py-2.5 text-sm outline-none"
                  required
                />
              </div>

              {/* Amount */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Renewal Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={remAmount}
                  onChange={(e) => setRemAmount(e.target.value)}
                  className="glass-input px-4 py-2.5 text-sm outline-none"
                  required
                />
              </div>

              {/* Category */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Category</label>
                <select
                  value={remCategory}
                  onChange={(e) => setRemCategory(e.target.value)}
                  className="glass-input px-4 py-2.5 text-sm outline-none cursor-pointer appearance-none"
                >
                  <option value="Bills">Bills</option>
                  <option value="Food">Food</option>
                  <option value="Travel">Travel</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Entertainment">Entertainment</option>
                </select>
              </div>

              {/* Due Date */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Next Renewal Date</label>
                <input
                  type="date"
                  value={remDueDate}
                  onChange={(e) => setRemDueDate(e.target.value)}
                  className="glass-input px-4 py-2.5 text-sm outline-none cursor-pointer"
                  required
                />
              </div>

              {/* Frequency */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 ml-0.5">Billing Cycle</label>
                <select
                  value={remFrequency}
                  onChange={(e) => setRemFrequency(e.target.value as 'monthly' | 'weekly' | 'yearly')}
                  className="glass-input px-4 py-2.5 text-sm outline-none cursor-pointer appearance-none"
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="mt-2 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-500/10"
              >
                Create Active Reminder
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
