import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  Shield, 
  BrainCircuit, 
  Activity, 
  PiggyBank, 
  FileSpreadsheet, 
  Quote 
} from 'lucide-react';
import { motion } from 'framer-motion';

// Numerical Counter helper
const Counter: React.FC<{ value: number; suffix?: string; duration?: number }> = ({ value, suffix = '', duration = 2 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (end <= 0) return;
    if (start === end) return;

    const totalMiliseconds = duration * 1000;
    const incrementTime = Math.max(Math.floor(totalMiliseconds / end), 15);
    
    const timer = setInterval(() => {
      start += Math.ceil(end / (totalMiliseconds / incrementTime));
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count.toLocaleString()}{suffix}</span>;
};

export const Home: React.FC = () => {
  const features = [
    {
      icon: Activity,
      title: 'Expense Tracking',
      description: 'Log and monitor your daily cashflows with clean categorization, tags, and multi-currency formats.',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      icon: BrainCircuit,
      title: 'AI Spend Insights',
      description: 'Our heuristic AI engine flags spending spikes, highlights unused plans, and guides your budgets.',
      color: 'from-indigo-500 to-purple-500',
    },
    {
      icon: TrendingUp,
      title: 'Monthly Analytics',
      description: 'Visualize category distributions and trends with interactive, premium SVG Recharts displays.',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: Shield,
      title: 'Secure Client Ledger',
      description: 'Your financial information is locked on-device. Clean sessions and privacy-first local storage databases.',
      color: 'from-rose-500 to-pink-500',
    },
    {
      icon: PiggyBank,
      title: 'Savings Planning',
      description: 'Create individual piggybanks, track milestones, and trigger celebrations when goals are reached.',
      color: 'from-amber-500 to-orange-500',
    },
    {
      icon: FileSpreadsheet,
      title: 'Instant Exports',
      description: 'Export transaction statements to spreadsheets (CSV) or save customized invoices as PDF formats.',
      color: 'from-violet-500 to-fuchsia-500',
    },
  ];

  const testimonials = [
    {
      quote: "SmartSpend completely redesigned how I view my subscription costs. I ended up cutting ₹8,000/mo in unused tools. Highly recommended!",
      author: "Sarah Jenkins",
      role: "Product Designer, Linear",
      avatar: "SJ"
    },
    {
      quote: "The interface is simply gorgeous. Dark mode is slick, and the custom cursor interactions make logging expenses actually fun.",
      author: "Marcus Chen",
      role: "Lead Developer, Stripe",
      avatar: "MC"
    },
    {
      quote: "Zero setup, full privacy, and rich charts. I loaded my freelancing ledger, and the PDF generator makes tax season a absolute breeze.",
      author: "Elene Rostova",
      role: "Independent Journalist",
      avatar: "ER"
    },
    {
      quote: "I love the budget warnings. It triggers a notification whenever my dinner expenditures creep past 80% of my monthly target.",
      author: "David Vance",
      role: "Co-Founder, Outpost",
      avatar: "DV"
    }
  ];

  // Mouse hover glow handler for cards
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden pt-20">
      
      {/* Background Glow Blobs */}
      <div className="absolute top-[10%] left-[-10%] w-[350px] md:w-[500px] h-[350px] md:h-[500px] rounded-full bg-cyan-500/10 blur-[80px] md:blur-[120px] pointer-events-none animate-blob" />
      <div className="absolute top-[20%] right-[-15%] w-[350px] md:w-[600px] h-[350px] md:h-[600px] rounded-full bg-indigo-500/10 blur-[90px] md:blur-[150px] pointer-events-none animate-blob delay-500" />
      <div className="absolute bottom-[10%] left-[20%] w-[400px] h-[400px] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none animate-blob delay-1000" />

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-16 md:pt-28 pb-48 text-center z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center"
        >
          {/* AI Banner Pill */}
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/20 text-cyan-400 text-xs font-bold mb-6 hover:border-cyan-500/50 transition-all duration-300">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Next-Gen Intelligent Budgeting Engine</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold font-display leading-[1.1] tracking-tight max-w-5xl">
            Track Your Expenses <br />
            <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent text-glow-indigo">
              Smarter, Faster & Better
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-400 max-w-3xl leading-relaxed">
            Experience the future of personal finance. SmartSpend combines clean glassmorphism design, real-time Recharts analytics, and local privacy encryption to make budget tracking effortless.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
            <Link
              to="/signup"
              className="magnetic-target px-8 py-4 w-full sm:w-auto text-center rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 w-full sm:w-auto text-center rounded-2xl border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-bold text-sm bg-slate-900/40 backdrop-blur hover:bg-slate-800/40 transition-all duration-300"
            >
              Sign In to Account
            </Link>
          </div>
        </motion.div>

        {/* Hero Interactive Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="mt-20 max-w-5xl mx-auto rounded-2xl border border-slate-800/80 bg-slate-950/40 p-2 md:p-3 shadow-2xl backdrop-blur-md relative overflow-hidden group"
        >
          {/* Floating UI Elements */}
          <div className="absolute top-[10%] left-[-5%] w-40 h-40 bg-indigo-500/25 blur-[40px] pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="absolute bottom-[5%] right-[-5%] w-40 h-40 bg-cyan-500/25 blur-[40px] pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          {/* Inner Display Mockup */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-inner">
            <div className="border-b border-slate-800 px-4 py-3 bg-slate-950/50 flex items-center justify-between">
              {/* Window controls */}
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/70" />
                <span className="w-3 h-3 rounded-full bg-amber-500/70" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/70" />
              </div>
              <span className="text-xs text-slate-500 font-semibold">https://app.smartspend.com/dashboard</span>
              <div className="w-8" />
            </div>
            
            {/* Mock Dashboard Banner */}
            <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="p-4 rounded-xl border border-slate-800/40 bg-slate-950/30">
                <h4 className="text-xs font-semibold text-slate-500 uppercase">Total Spent This Month</h4>
                <p className="text-2xl font-bold text-slate-100 mt-1">₹98,450</p>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div className="bg-cyan-500 h-full rounded-full w-[65%]" />
                </div>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/40 bg-slate-950/30">
                <h4 className="text-xs font-semibold text-slate-500 uppercase">AI Suggestions</h4>
                <p className="text-sm font-medium text-cyan-400 mt-1.5">✓ Cooking home 2x/week saves ₹4,000</p>
                <p className="text-xs text-slate-400 mt-1">✓ Shopping budget at 85% of limit</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/40 bg-slate-950/30 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase">Financial Health</h4>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">88 / 100</p>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-emerald-400 flex items-center justify-center font-bold text-xs">
                  88%
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 pt-32 pb-24 z-10 relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-extrabold font-display">
            Engineered For Modern Budgets
          </h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto">
            Everything you need to analyze, structure, and optimize your cash flows, packed in a stunning design.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onMouseMove={handleMouseMove}
                className="glass-card p-6 md:p-8 flex flex-col text-left group/card"
              >
                {/* Glow Overlay */}
                <div className="glass-card-glow" />

                {/* Icon wrapper */}
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${feat.color} text-white flex items-center justify-center shadow-lg group-hover/card:scale-110 transition-transform duration-300 mb-6 z-10`}>
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="text-xl font-bold text-slate-200 mb-3 group-hover/card:text-cyan-400 transition-colors z-10">
                  {feat.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed z-10">
                  {feat.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Stats Milestones Section */}
      <section id="stats" className="max-w-7xl mx-auto px-6 py-20 z-10 relative">
        <div className="glass-panel rounded-3xl p-8 md:p-12 border-slate-200/10 relative overflow-hidden text-center">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-indigo-500/5 pointer-events-none" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center">
              <h3 className="text-5xl md:text-6xl font-extrabold font-display bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
                <Counter value={78000} suffix="+" />
              </h3>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mt-2">Active Users</p>
            </div>
            <div className="flex flex-col items-center">
              <h3 className="text-5xl md:text-6xl font-extrabold font-display bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
                <Counter value={2400000} suffix="+" />
              </h3>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mt-2">Transactions Logged</p>
            </div>
            <div className="flex flex-col items-center">
              <h3 className="text-5xl md:text-6xl font-extrabold font-display bg-gradient-to-r from-emerald-400 to-teal-500 bg-clip-text text-transparent">
                <Counter value={850000} suffix="+" />
              </h3>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mt-2">Money Saved (₹)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Auto Carousel */}
      <section id="testimonials" className="max-w-7xl mx-auto px-6 py-20 z-10 relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-extrabold font-display">
            Loved By Designers & Developers
          </h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto">
            See how individuals are keeping their monthly expenses lean and clean.
          </p>
        </div>

        {/* Drag Scroll Row */}
        <div className="flex gap-6 overflow-x-auto pb-8 scroll-smooth snap-x snap-mandatory scrollbar-none select-none">
          {testimonials.map((test) => (
            <div
              key={test.author}
              className="glass-card p-6 md:p-8 flex-shrink-0 w-80 md:w-96 snap-center flex flex-col justify-between"
            >
              <div>
                <Quote className="w-8 h-8 text-cyan-500/40 mb-4" />
                <p className="text-slate-300 italic text-sm md:text-base leading-relaxed">
                  "{test.quote}"
                </p>
              </div>
              <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-800/40">
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs text-cyan-400 border border-slate-700">
                  {test.avatar}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200">{test.author}</h4>
                  <p className="text-xs text-slate-500 font-semibold">{test.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900/60 bg-slate-950/20 backdrop-blur-md pt-16 pb-8 z-10 relative">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 text-left">
            <div className="flex items-center gap-2 text-xl font-bold font-display">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow shadow-cyan-500/20">
                <Activity className="w-4.5 h-4.5" />
              </div>
              <span className="bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
                SmartSpend
              </span>
            </div>
            <p className="mt-4 text-sm text-slate-500 max-w-sm leading-relaxed">
              Elevating daily bookkeeping with clean glassmorphic design and real-time AI spending analytics. Lock your budgets, save more, and thrive.
            </p>
          </div>

          <div className="text-left">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2.5 text-sm font-semibold">
              <button onClick={() => window.scrollTo(0, 0)} className="text-slate-500 hover:text-cyan-400 transition-colors text-left cursor-pointer">Landing Top</button>
              <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="text-slate-500 hover:text-cyan-400 transition-colors text-left cursor-pointer">Platform Features</button>
              <button onClick={() => document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' })} className="text-slate-500 hover:text-cyan-400 transition-colors text-left cursor-pointer">Milestones</button>
            </div>
          </div>

          <div className="text-left">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Privacy & Access</h4>
            <div className="flex flex-col gap-2.5 text-sm font-semibold text-slate-500">
              <span>Client-Side Local Storage Encrypted</span>
              <span>No Cloud Cookie Tracking</span>
              <span>100% Free Open-Source SaaS</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-slate-900 text-center text-xs text-slate-600">
          <p>&copy; {new Date().getFullYear()} SmartSpend. Made with ✦ premium glassmorphism principles.</p>
        </div>
      </footer>
    </div>
  );
};
