import {
    LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart,
    ScatterChart, Scatter, PieChart, Pie, Cell
} from 'recharts';
import { useState, useMemo, useEffect } from 'react';
import Papa from 'papaparse';
import { Upload, X, TrendingUp, TrendingDown, Activity, DollarSign, Percent, ArrowUpRight, ChevronRight, LayoutDashboard, Database, BarChart3, PieChart as PieChartIcon } from 'lucide-react';

const COLORS = {
    primary: '#6366f1',
    success: '#10b981',
    danger: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',
    slate: '#94a3b8'
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass-card p-4 rounded-xl shadow-2xl border border-white/20 text-sm">
                <p className="font-bold text-white mb-2">{label}</p>
                {payload.map((entry, index) => (
                    <div key={index} className="flex justify-between gap-8 items-center py-1">
                        <span style={{ color: entry.color }} className="flex items-center gap-2 font-medium">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                            {entry.name}
                        </span>
                        <span className="text-white font-mono">{typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export default function TradingAnalyzer() {
    const [data, setData] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState(null);
    const [view, setView] = useState('overview');
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        setIsLoaded(true);
    }, []);

    const handleFile = (file) => {
        if (!file) return;

        if (!file.name.includes('.csv')) {
            setError('❌ Please upload a CSV file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const csv = event.target.result;
                Papa.parse(csv, {
                    header: true,
                    dynamicTyping: false,
                    skipEmptyLines: true,
                    complete: (results) => {
                        const convertedData = results.data.map(row => ({
                            ...row,
                            Amount: parseFloat(row.Amount) || 0,
                            Price: parseFloat(row.Price) || 0,
                            Fee: parseFloat(row.Fee) || 0,
                            Total: parseFloat(row.Total) || 0,
                            'Realized PnL': row['Realized PnL'] ? parseFloat(row['Realized PnL']) : null,
                            'Closed Size (Realized PnL)': parseFloat(row['Closed Size (Realized PnL)']) || 0
                        }));
                        setData(convertedData);
                        setFileName(file.name);
                        setError(null);
                    },
                    error: (err) => {
                        setError(`❌ Parse Error: ${err.message}`);
                    }
                });
            } catch (err) {
                setError(`❌ Error: ${err.message}`);
            }
        };
        reader.readAsText(file);
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const stats = useMemo(() => {
        if (!data || data.length === 0) return null;

        const trades = data.filter(t => t.Time && t.Amount);
        const closedTrades = trades.filter(t => t['Realized PnL'] !== null && t['Realized PnL'] !== '');

        const wins = closedTrades.filter(t => parseFloat(t['Realized PnL']) > 0).length;
        const losses = closedTrades.filter(t => parseFloat(t['Realized PnL']) < 0).length;
        const breakevens = closedTrades.filter(t => parseFloat(t['Realized PnL']) === 0).length;

        const totalPnL = closedTrades.reduce((sum, t) => sum + (parseFloat(t['Realized PnL']) || 0), 0);
        const totalFees = trades.reduce((sum, t) => sum + (parseFloat(t.Fee) || 0), 0);

        const longTrades = trades.filter(t => t.Direction === 'Long').length;
        const shortTrades = trades.filter(t => t.Direction === 'Short').length;
        const closeLongTrades = trades.filter(t => t.Direction === 'Close Long').length;
        const closeShortTrades = trades.filter(t => t.Direction === 'Close Short').length;

        const avgWin = wins > 0 ? closedTrades.filter(t => parseFloat(t['Realized PnL']) > 0).reduce((sum, t) => sum + parseFloat(t['Realized PnL']), 0) / wins : 0;
        const avgLoss = losses > 0 ? Math.abs(closedTrades.filter(t => parseFloat(t['Realized PnL']) < 0).reduce((sum, t) => sum + parseFloat(t['Realized PnL']), 0) / losses) : 0;

        const profitFactor = avgLoss > 0 ? avgWin / avgLoss : (wins > 0 ? 999 : 0);

        const prices = trades.map(t => parseFloat(t.Price)).filter(p => p);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;

        return {
            totalTrades: trades.length,
            closedTrades: closedTrades.length,
            openTrades: trades.length - closedTrades.length,
            wins,
            losses,
            breakevens,
            winRate: ((wins / closedTrades.length) * 100).toFixed(1),
            lossRate: ((losses / closedTrades.length) * 100).toFixed(1),
            totalPnL: parseFloat(totalPnL.toFixed(2)),
            totalFees: parseFloat(totalFees.toFixed(2)),
            netPnL: parseFloat((totalPnL - totalFees).toFixed(2)),
            avgWin: parseFloat(avgWin.toFixed(4)),
            avgLoss: parseFloat(avgLoss.toFixed(4)),
            profitFactor: parseFloat(profitFactor.toFixed(2)),
            longTrades,
            shortTrades,
            closeLongTrades,
            closeShortTrades,
            minPrice: parseFloat(minPrice.toFixed(2)),
            maxPrice: parseFloat(maxPrice.toFixed(2)),
            avgPrice: parseFloat(avgPrice.toFixed(2)),
            priceRange: parseFloat((maxPrice - minPrice).toFixed(2))
        };
    }, [data]);

    const chartData = useMemo(() => {
        if (!data || data.length === 0) return [];

        const filtered = data
            .filter(t => t.Time && t.Amount)
            .sort((a, b) => new Date(a.Time) - new Date(b.Time));

        let cumulativePnL = 0;
        const processed = filtered.map((t) => {
            const pnl = parseFloat(t['Realized PnL']) || 0;
            cumulativePnL += pnl;
            const dateObj = new Date(t.Time);

            return {
                time: dateObj.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }),
                fullTime: t.Time,
                price: parseFloat(t.Price),
                pnl: parseFloat(pnl.toFixed(4)),
                cumulativePnL: parseFloat(cumulativePnL.toFixed(2)),
                direction: t.Direction,
                amount: parseFloat(t.Amount),
                fee: parseFloat(t.Fee),
            };
        });

        return processed;
    }, [data]);

    const directionData = useMemo(() => {
        if (!stats) return [];
        return [
            { name: 'Longs', value: stats.longTrades + stats.closeLongTrades, color: COLORS.primary },
            { name: 'Shorts', value: stats.shortTrades + stats.closeShortTrades, color: COLORS.danger }
        ];
    }, [stats]);

    if (!data) {
        return (
            <div className="relative w-full min-h-screen p-6 flex items-center justify-center overflow-hidden">
                <div className="glow-bg" style={{ top: '20%', left: '25%' }} />
                <div className="glow-bg" style={{ bottom: '10%', right: '15%', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, transparent 70%)' }} />

                <div className={`max-w-2xl w-full transition-all duration-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-blue-400 text-sm font-medium mb-6 backdrop-blur-md">
                            <Activity className="w-4 h-4 animate-pulse" /> Performance Intelligence
                        </div>
                        <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
                            Analyze Every <span className="text-gradient">Trade.</span>
                        </h1>
                        <p className="text-slate-400 text-xl max-w-lg mx-auto font-light leading-relaxed">
                            Precision analytics for modern traders. Upload your CSV and unlock deep performance insights in seconds.
                        </p>
                    </div>

                    <div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        className={`group relative glass-card rounded-3xl p-16 text-center transition-all duration-500 cursor-pointer overflow-hidden ${dragActive
                            ? 'border-blue-500/50 bg-blue-500/5 ring-4 ring-blue-500/10 scale-[1.02]'
                            : 'hover:border-white/20 hover:bg-white/5'
                            }`}
                    >
                        {/* Background mesh effect */}
                        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />

                        <input
                            type="file"
                            accept=".csv"
                            onChange={(e) => handleFile(e.target.files[0])}
                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                        />

                        <div className="relative z-0 flex flex-col items-center">
                            <div className={`w-24 h-24 rounded-2xl flex items-center justify-center mb-8 bg-gradient-to-br from-blue-500/20 to-emerald-500/20 border border-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}>
                                <Upload className="w-10 h-10 text-white" />
                            </div>
                            <p className="text-white font-bold text-2xl mb-3 tracking-tight">Drop your CSV data here</p>
                            <p className="text-slate-400 text-lg mb-8 font-light italic">or browse your system files</p>

                            <div className="flex gap-4 items-center">
                                <div className="h-[1px] w-8 bg-white/10" />
                                <span className="text-slate-500 text-sm uppercase tracking-widest font-bold">Details</span>
                                <div className="h-[1px] w-8 bg-white/10" />
                            </div>

                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                {['Time', 'Market', 'Direction', 'Amount', 'Price', 'PnL'].map(tag => (
                                    <span key={tag} className="px-3 py-1 bg-white/5 border border-white/5 rounded-full text-xs text-slate-400">{tag}</span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="mt-8 glass-card border-red-500/50 bg-red-500/5 text-red-300 p-4 rounded-2xl text-center animate-shake">
                            {error}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-[#0a0a0f] text-white p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
                                <Activity className="w-6 h-6 text-blue-400" />
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight">Trading Dashboard</h1>
                        </div>
                        <p className="text-slate-500 flex items-center gap-2 text-sm font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Analyzing: <span className="text-slate-300 italic">{fileName}</span>
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={() => {
                                setData(null);
                                setFileName(null);
                                setError(null);
                                setView('overview');
                            }}
                            className="glass-button flex items-center gap-2 bg-white/5 px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-white/10"
                        >
                            <X className="w-4 h-4" /> Reset
                        </button>
                        <button
                            onClick={() => window.print()}
                            className="glass-button flex items-center gap-2 bg-blue-600/20 text-blue-400 px-6 py-2.5 rounded-xl font-semibold text-sm border-blue-500/30 hover:bg-blue-600/30"
                        >
                            Export PDF
                        </button>
                    </div>
                </div>

                {stats && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {/* Performance Bento Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
                            <div className="glass-card md:col-span-2 p-6 rounded-2xl premium-gradient relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <DollarSign className="w-16 h-16 rotate-12" />
                                </div>
                                <p className="text-sm text-slate-400 font-semibold mb-2 flex items-center gap-2 italic">
                                    Total Realized Profit/Loss
                                </p>
                                <div className="flex items-end gap-3">
                                    <h3 className={`text-5xl font-bold tracking-tighter ${stats.totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {stats.totalPnL >= 0 ? '+' : ''}{stats.totalPnL.toLocaleString()}
                                    </h3>
                                    <span className="text-slate-500 pb-1.5 font-bold">USD</span>
                                </div>
                                <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                    <div className={`px-2 py-0.5 rounded ${stats.netPnL >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                        Net: ${stats.netPnL.toLocaleString()}
                                    </div>
                                    <span className="text-slate-600">after fees: ${stats.totalFees}</span>
                                </div>
                            </div>

                            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:border-blue-500/30 transition-colors">
                                <div className="flex justify-between items-start">
                                    <p className="text-sm text-slate-400 font-semibold">Win Rate</p>
                                    <Percent className="w-4 h-4 text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold mt-2 text-white">{stats.winRate}%</h3>
                                    <div className="w-full bg-white/5 h-1.5 rounded-full mt-3 overflow-hidden">
                                        <div className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" style={{ width: `${stats.winRate}%` }} />
                                    </div>
                                </div>
                            </div>

                            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:border-warning/30 transition-colors">
                                <div className="flex justify-between items-start">
                                    <p className="text-sm text-slate-400 font-semibold">Profit Factor</p>
                                    <TrendingUp className="w-4 h-4 text-amber-500" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold mt-2 text-white">{stats.profitFactor}</h3>
                                    <p className="text-xs text-slate-500 font-bold mt-2 uppercase tracking-widest">{stats.profitFactor > 1.5 ? '⭐ Healthy' : '⚖️ Balanced'}</p>
                                </div>
                            </div>

                            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:border-info/30 transition-colors">
                                <div className="flex justify-between items-start">
                                    <p className="text-sm text-slate-400 font-semibold">Market Range</p>
                                    <BarChart3 className="w-4 h-4 text-cyan-400" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold mt-2 text-white">${stats.priceRange.toLocaleString()}</h3>
                                    <p className="text-[10px] text-slate-500 mt-2 uppercase font-bold tracking-tight">Lo: ${stats.minPrice} | Hi: ${stats.maxPrice}</p>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Dots */}
                        <div className="flex gap-2 mb-8 bg-white/5 p-1.5 rounded-2xl w-fit backdrop-blur-md border border-white/10">
                            {[
                                { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
                                { id: 'pnl', icon: Activity, label: 'Equity' },
                                { id: 'price', icon: TrendingUp, label: 'Market' },
                                { id: 'distribution', icon: PieChartIcon, label: 'Analysis' }
                            ].map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => setView(t.id)}
                                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${view === t.id
                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                                        : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                                >
                                    <t.icon className="w-4 h-4" /> {t.label}
                                </button>
                            ))}
                        </div>

                        {/* Content Area */}
                        <div className="space-y-6">
                            {view === 'overview' && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-1 glass-card p-8 rounded-3xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl -mr-16 -mt-16" />
                                        <h2 className="text-xl font-bold mb-8 flex items-center justify-between">
                                            Win/Loss Ratio
                                            <span className="text-[10px] px-2 py-0.5 bg-white/5 rounded-full font-mono text-slate-500 uppercase">Trade Outcomes</span>
                                        </h2>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <PieChart>
                                                <Pie
                                                    data={[
                                                        { name: 'Wins', value: stats.wins },
                                                        { name: 'Losses', value: stats.losses },
                                                        { name: 'Break-even', value: stats.breakevens }
                                                    ]}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={100}
                                                    paddingAngle={8}
                                                    dataKey="value"
                                                >
                                                    <Cell fill={COLORS.success} stroke="none" />
                                                    <Cell fill={COLORS.danger} stroke="none" />
                                                    <Cell fill={COLORS.slate} stroke="none" opacity={0.3} />
                                                </Pie>
                                                <Tooltip content={<CustomTooltip />} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="mt-4 grid grid-cols-3 gap-2">
                                            <div className="bg-white/5 p-3 rounded-2xl text-center">
                                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Wins</p>
                                                <p className="text-xl font-bold text-emerald-400">{stats.wins}</p>
                                            </div>
                                            <div className="bg-white/5 p-3 rounded-2xl text-center">
                                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Losses</p>
                                                <p className="text-xl font-bold text-red-400">{stats.losses}</p>
                                            </div>
                                            <div className="bg-white/5 p-3 rounded-2xl text-center">
                                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Neutral</p>
                                                <p className="text-xl font-bold text-slate-400">{stats.breakevens}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="lg:col-span-2 glass-card p-8 rounded-3xl">
                                        <h2 className="text-xl font-bold mb-8 flex items-center justify-between text-white/90">
                                            Market Exposure
                                            <TrendingUp className="w-5 h-5 text-slate-500" />
                                        </h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full min-h-[300px]">
                                            <div className="relative flex flex-col items-center justify-center">
                                                <ResponsiveContainer width="100%" height={240}>
                                                    <PieChart>
                                                        <Pie
                                                            data={directionData}
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius={0}
                                                            outerRadius={90}
                                                            dataKey="value"
                                                        >
                                                            {directionData.map((entry, idx) => (
                                                                <Cell key={idx} fill={entry.color} stroke="none" />
                                                            ))}
                                                        </Pie>
                                                        <Tooltip content={<CustomTooltip />} />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                                <div className="flex gap-6 mt-4">
                                                    {directionData.map(d => (
                                                        <div key={d.name} className="flex items-center gap-2">
                                                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">{d.name}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="flex flex-col justify-center space-y-4">
                                                <div className="p-5 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                                                    <h4 className="text-blue-400 font-bold mb-1 italic">Bias Analysis</h4>
                                                    <p className="text-sm text-slate-300 leading-relaxed font-light">
                                                        Your trading style is <span className="font-bold text-white">{stats.longTrades > stats.shortTrades ? 'LONG-focused' : 'SHORT-focused'}</span>.
                                                        You execute {Math.max(stats.longTrades, stats.shortTrades)} primary positions in this direction.
                                                    </p>
                                                </div>
                                                <div className="p-5 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                                                    <h4 className="text-emerald-400 font-bold mb-1 italic">Efficiency</h4>
                                                    <p className="text-sm text-slate-300 leading-relaxed font-light">
                                                        Average winning trade returns <span className="font-bold text-emerald-400">${stats.avgWin}</span>,
                                                        while average loss is <span className="font-bold text-red-400">${stats.avgLoss}</span>.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {view === 'pnl' && chartData.length > 0 && (
                                <div className="glass-card p-8 rounded-3xl animate-in fade-in duration-500 border-emerald-500/10">
                                    <div className="flex justify-between items-center mb-10">
                                        <h2 className="text-2xl font-bold">Equity Curve</h2>
                                        <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-500">
                                            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" /> Cumulative Profit</div>
                                        </div>
                                    </div>
                                    <ResponsiveContainer width="100%" height={450}>
                                        <AreaChart data={chartData}>
                                            <defs>
                                                <linearGradient id="colorPnL" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor={stats.netPnL >= 0 ? COLORS.success : COLORS.danger} stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor={stats.netPnL >= 0 ? COLORS.success : COLORS.danger} stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                            <XAxis
                                                dataKey="time"
                                                stroke="#475569"
                                                fontSize={10}
                                                tickMargin={15}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <YAxis
                                                stroke="#475569"
                                                fontSize={10}
                                                axisLine={false}
                                                tickLine={false}
                                                tickFormatter={(val) => `$${val.toLocaleString()}`}
                                            />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Area
                                                type="monotone"
                                                dataKey="cumulativePnL"
                                                name="Equity"
                                                stroke={stats.netPnL >= 0 ? COLORS.success : COLORS.danger}
                                                strokeWidth={3}
                                                strokeLinecap="round"
                                                fillOpacity={1}
                                                fill="url(#colorPnL)"
                                                activeDot={{ r: 6, fill: '#fff', strokeWidth: 0 }}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {view === 'price' && chartData.length > 0 && (
                                <div className="glass-card p-8 rounded-3xl animate-in fade-in duration-500">
                                    <h2 className="text-2xl font-bold mb-10 text-white leading-none">Price & Execution</h2>
                                    <ResponsiveContainer width="100%" height={450}>
                                        <ComposedChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                            <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                                            <YAxis yAxisId="left" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v.toLocaleString()}`} />
                                            <YAxis yAxisId="right" orientation="right" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Legend verticalAlign="top" height={36} />
                                            <Line
                                                yAxisId="left"
                                                type="monotone"
                                                dataKey="price"
                                                stroke={COLORS.info}
                                                strokeWidth={3}
                                                name="Asset Price"
                                                dot={false}
                                            />
                                            <Bar
                                                yAxisId="right"
                                                dataKey="pnl"
                                                fill={COLORS.success}
                                                radius={[4, 4, 0, 0]}
                                                name="P&L Momentum"
                                                opacity={0.6}
                                            >
                                                {chartData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? COLORS.success : COLORS.danger} />
                                                ))}
                                            </Bar>
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {view === 'distribution' && chartData.length > 0 && (
                                <div className="glass-card p-8 rounded-3xl animate-in fade-in duration-500">
                                    <h2 className="text-2xl font-bold mb-10 text-white">Risk Distribution</h2>
                                    <ResponsiveContainer width="100%" height={450}>
                                        <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                            <XAxis dataKey="price" type="number" stroke="#475569" fontSize={10} name="Entry Price" axisLine={false} tickLine={false} />
                                            <YAxis type="number" stroke="#475569" fontSize={10} name="Net P&L" axisLine={false} tickLine={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Scatter
                                                data={chartData.filter(d => d.pnl !== 0)}
                                                fill={COLORS.primary}
                                                name="Closed Trades"
                                            >
                                                {chartData.filter(d => d.pnl !== 0).map((d, idx) => (
                                                    <Cell key={idx} fill={d.pnl > 0 ? COLORS.success : COLORS.danger} opacity={0.6} />
                                                ))}
                                            </Scatter>
                                        </ScatterChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>

                        {/* Summary Footer */}
                        <div className="mt-8 glass-card p-8 rounded-3xl premium-gradient relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl -mr-32 -mt-32" />
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                <div className="space-y-4">
                                    <h5 className="text-blue-400 font-bold uppercase tracking-widest text-[10px] italic">Strategic IQ</h5>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <ChevronRight className="w-4 h-4 text-blue-500" />
                                            <span className="text-sm font-light leading-snug">
                                                {stats.winRate > 60 ? 'High probability execution detected.' : 'Optimize entry triggers for better win rate.'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <ChevronRight className="w-4 h-4 text-blue-500" />
                                            <span className="text-sm font-light leading-snug">
                                                Fee drag accounts for {((stats.totalFees / stats.totalPnL) * 100).toFixed(1)}% of gross profit.
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h5 className="text-emerald-400 font-bold uppercase tracking-widest text-[10px] italic">Risk Profile</h5>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <ChevronRight className="w-4 h-4 text-emerald-500" />
                                            <span className="text-sm font-light">Profit factor of {stats.profitFactor} shows {stats.profitFactor > 2 ? 'superior' : 'stable'} edge.</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <ChevronRight className="w-4 h-4 text-emerald-500" />
                                            <span className="text-sm font-light">Avg win covers {(stats.avgWin / stats.avgLoss).toFixed(1)}x average loss.</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="lg:col-span-2 flex flex-col justify-center items-end text-right">
                                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-[0.2em] mb-1 leading-none">Final Sentiment</p>
                                    <h2 className={`text-4xl font-bold tracking-tighter mb-2 ${stats.netPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {stats.netPnL >= 0 ? 'Consistent Growth' : 'Risk Management Required'}
                                    </h2>
                                    <p className="text-slate-500 text-xs font-medium">Generated on {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <footer className="mt-20 py-8 border-t border-white/5 text-center">
                <p className="text-slate-600 text-sm font-medium tracking-wide">
                    Trading Performance Intelligence &copy; 2026 &bull; Precision Analytics v1.0
                </p>
            </footer>
        </div>
    );
}