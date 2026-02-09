import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, ScatterChart, Scatter, PieChart, Pie, Cell } from 'recharts';
import { useState, useMemo } from 'react';
import Papa from 'papaparse';
import { Upload, X } from 'lucide-react';

export default function TradingAnalyzer() {
    const [data, setData] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState(null);
    const [view, setView] = useState('overview');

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
                time: dateObj.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }),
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
            { name: 'Long', value: stats.longTrades + stats.closeLongTrades, color: '#3b82f6' },
            { name: 'Short', value: stats.shortTrades + stats.closeShortTrades, color: '#ef4444' }
        ];
    }, [stats]);

    if (!data) {
        return (
            <div className="w-full min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6 flex items-center justify-center">
                <div className="max-w-md w-full">
                    <h1 className="text-3xl font-bold text-white mb-8 text-center">📊 Trading Analyzer</h1>

                    <div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        className={`relative border-2 border-dashed rounded-lg p-12 text-center transition cursor-pointer ${dragActive
                                ? 'border-blue-400 bg-blue-500/10'
                                : 'border-slate-500 bg-slate-700/30 hover:border-slate-400'
                            }`}
                    >
                        <input
                            type="file"
                            accept=".csv"
                            onChange={(e) => handleFile(e.target.files[0])}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />

                        <Upload className="w-12 h-12 mx-auto mb-4 text-blue-400" />
                        <p className="text-white font-semibold text-lg mb-2">Upload CSV File</p>
                        <p className="text-slate-300 text-sm mb-4">Drag & drop your trading CSV here or click to browse</p>

                        <div className="text-xs text-slate-400 bg-slate-800 p-3 rounded mt-4">
                            <p className="font-semibold mb-2">✓ Supported format:</p>
                            <p>Time, Market, Direction, Amount, Price, Fee, Realized PnL, etc.</p>
                        </div>
                    </div>

                    {error && (
                        <div className="mt-4 bg-red-500/10 border border-red-500 text-red-300 p-3 rounded text-sm">
                            {error}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-4xl font-bold">📊 Trading Analysis</h1>
                    <p className="text-slate-400 text-sm mt-1">File: {fileName}</p>
                </div>
                <button
                    onClick={() => {
                        setData(null);
                        setFileName(null);
                        setError(null);
                        setView('overview');
                    }}
                    className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded transition"
                >
                    <Upload className="w-4 h-4" /> Upload New
                </button>
            </div>

            {stats && (
                <>
                    {/* Main Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                        <div className="bg-slate-700 p-4 rounded-lg">
                            <p className="text-xs text-slate-300">Total P&L</p>
                            <p className={`text-2xl font-bold ${stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                ${stats.totalPnL}
                            </p>
                        </div>
                        <div className="bg-slate-700 p-4 rounded-lg">
                            <p className="text-xs text-slate-300">Net P&L</p>
                            <p className={`text-2xl font-bold ${stats.netPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                ${stats.netPnL}
                            </p>
                        </div>
                        <div className="bg-slate-700 p-4 rounded-lg">
                            <p className="text-xs text-slate-300">Win Rate</p>
                            <p className="text-2xl font-bold text-cyan-400">{stats.winRate}%</p>
                        </div>
                        <div className="bg-slate-700 p-4 rounded-lg">
                            <p className="text-xs text-slate-300">Profit Factor</p>
                            <p className="text-2xl font-bold text-yellow-400">{stats.profitFactor}</p>
                        </div>
                        <div className="bg-slate-700 p-4 rounded-lg">
                            <p className="text-xs text-slate-300">Total Fees</p>
                            <p className="text-2xl font-bold text-orange-400">${stats.totalFees}</p>
                        </div>
                    </div>

                    {/* Secondary Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
                        <div className="bg-slate-700 p-3 rounded text-center">
                            <p className="text-xs text-slate-300">Closed</p>
                            <p className="text-lg font-bold">{stats.closedTrades}</p>
                        </div>
                        <div className="bg-slate-700 p-3 rounded text-center">
                            <p className="text-xs text-slate-300">Wins</p>
                            <p className="text-lg font-bold text-green-400">{stats.wins}</p>
                        </div>
                        <div className="bg-slate-700 p-3 rounded text-center">
                            <p className="text-xs text-slate-300">Losses</p>
                            <p className="text-lg font-bold text-red-400">{stats.losses}</p>
                        </div>
                        <div className="bg-slate-700 p-3 rounded text-center">
                            <p className="text-xs text-slate-300">Avg Win</p>
                            <p className="text-lg font-bold text-green-400">${stats.avgWin}</p>
                        </div>
                        <div className="bg-slate-700 p-3 rounded text-center">
                            <p className="text-xs text-slate-300">Avg Loss</p>
                            <p className="text-lg font-bold text-red-400">${stats.avgLoss}</p>
                        </div>
                        <div className="bg-slate-700 p-3 rounded text-center">
                            <p className="text-xs text-slate-300">Price Range</p>
                            <p className="text-lg font-bold">${stats.priceRange}</p>
                        </div>
                    </div>

                    {/* View Selector */}
                    <div className="flex gap-2 mb-6 flex-wrap">
                        {['overview', 'pnl', 'price', 'distribution'].map(v => (
                            <button
                                key={v}
                                onClick={() => setView(v)}
                                className={`px-4 py-2 rounded text-sm font-medium transition ${view === v ? 'bg-blue-600' : 'bg-slate-700 hover:bg-slate-600'}`}
                            >
                                {v === 'overview' && '📈 Overview'}
                                {v === 'pnl' && '💰 P&L Cumulative'}
                                {v === 'price' && '📊 Price Movement'}
                                {v === 'distribution' && '📉 Distribution'}
                            </button>
                        ))}
                    </div>

                    {/* Charts */}
                    {view === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                            <div className="bg-slate-700 p-4 rounded-lg">
                                <h2 className="text-lg font-semibold mb-4">Win/Loss Distribution</h2>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={[
                                                { name: 'Wins', value: stats.wins, fill: '#10b981' },
                                                { name: 'Losses', value: stats.losses, fill: '#ef4444' },
                                                { name: 'Break-even', value: stats.breakevens, fill: '#6b7280' }
                                            ]}
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label
                                        >
                                            <Cell fill="#10b981" />
                                            <Cell fill="#ef4444" />
                                            <Cell fill="#6b7280" />
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="bg-slate-700 p-4 rounded-lg">
                                <h2 className="text-lg font-semibold mb-4">Long vs Short Trades</h2>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={directionData}
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label
                                        >
                                            {directionData.map((entry, idx) => (
                                                <Cell key={idx} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {view === 'pnl' && chartData.length > 0 && (
                        <div className="bg-slate-700 p-4 rounded-lg mb-6">
                            <h2 className="text-lg font-semibold mb-4">Cumulative P&L Over Time</h2>
                            <ResponsiveContainer width="100%" height={400}>
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorPnL" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={stats.netPnL >= 0 ? '#10b981' : '#ef4444'} stopOpacity={0.8} />
                                            <stop offset="95%" stopColor={stats.netPnL >= 0 ? '#10b981' : '#ef4444'} stopOpacity={0.1} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                    <XAxis dataKey="time" stroke="#94a3b8" style={{ fontSize: 12 }} />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                                        formatter={(value) => `$${value.toFixed(2)}`}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="cumulativePnL"
                                        stroke={stats.netPnL >= 0 ? '#10b981' : '#ef4444'}
                                        fillOpacity={1}
                                        fill="url(#colorPnL)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {view === 'price' && chartData.length > 0 && (
                        <div className="bg-slate-700 p-4 rounded-lg mb-6">
                            <h2 className="text-lg font-semibold mb-4">Price Movement & Trades</h2>
                            <ResponsiveContainer width="100%" height={400}>
                                <ComposedChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                    <XAxis dataKey="time" stroke="#94a3b8" style={{ fontSize: 12 }} />
                                    <YAxis yAxisId="left" stroke="#94a3b8" />
                                    <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                                    />
                                    <Legend />
                                    <Line
                                        yAxisId="left"
                                        type="monotone"
                                        dataKey="price"
                                        stroke="#3b82f6"
                                        strokeWidth={2}
                                        name="BTC Price (USD)"
                                        dot={false}
                                    />
                                    <Bar
                                        yAxisId="right"
                                        dataKey="pnl"
                                        fill="#10b981"
                                        opacity={0.5}
                                        name="Trade P&L"
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {view === 'distribution' && chartData.length > 0 && (
                        <div className="bg-slate-700 p-4 rounded-lg mb-6">
                            <h2 className="text-lg font-semibold mb-4">Trade Scatter - Price vs P&L</h2>
                            <ResponsiveContainer width="100%" height={400}>
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                                    <XAxis dataKey="price" type="number" stroke="#94a3b8" name="Price (USD)" />
                                    <YAxis type="number" stroke="#94a3b8" name="P&L ($)" />
                                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                    <Scatter
                                        data={chartData.filter(d => d.pnl !== 0)}
                                        fill="#8884d8"
                                        name="Trades"
                                    >
                                        {chartData.filter(d => d.pnl !== 0).map((d, idx) => (
                                            <Cell key={idx} fill={d.pnl > 0 ? '#10b981' : '#ef4444'} />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {/* Insights */}
                    <div className="bg-slate-700 p-4 rounded-lg">
                        <h2 className="text-lg font-semibold mb-4">📈 Key Insights</h2>
                        <div className="space-y-2 text-sm text-slate-300">
                            <p>• <span className="text-white">Strategy Type:</span> {stats.longTrades > stats.shortTrades ? 'Predominantly LONG-biased' : 'Predominantly SHORT-biased'} ({stats.longTrades + stats.closeLongTrades} Longs vs {stats.shortTrades + stats.closeShortTrades} Shorts)</p>
                            <p>• <span className="text-white">Overall Performance:</span> {stats.netPnL >= 0 ? '✅ NET PROFITABLE' : '❌ NET LOSS'} with ${stats.netPnL} (before fees: ${stats.totalPnL})</p>
                            <p>• <span className="text-white">Win Rate Quality:</span> {stats.winRate}% win rate with profit factor of {stats.profitFactor} (Ideal: 1.5+)</p>
                            <p>• <span className="text-white">Risk/Reward Ratio:</span> ${stats.avgWin} avg win vs ${stats.avgLoss} avg loss = {stats.profitFactor}:1 ratio</p>
                            <p>• <span className="text-white">Fee Impact:</span> Trading fees cost ${stats.totalFees} ({((stats.totalFees / stats.totalPnL) * 100).toFixed(1)}% of gross P&L)</p>
                            <p>• <span className="text-white">Market Range:</span> Traded between ${stats.minPrice} - ${stats.maxPrice} (${stats.priceRange} range)</p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}