# 📊 Trading Analyzer

A powerful web application for analyzing cryptocurrency trading performance with support for CSV data uploads.

## Features

✨ **Upload & Analyze**
- Drag & drop CSV file upload
- Automatic date sorting
- Real-time statistics calculation

📈 **Comprehensive Analytics**
- Win/Loss ratio visualization
- Long/Short trade distribution
- Cumulative P&L tracking
- Price movement analysis
- Scatter plot distribution

💰 **Key Metrics**
- Total & Net Profit/Loss
- Win Rate & Profit Factor
- Average Win/Loss
- Trade statistics
- Risk/Reward analysis

## Installation

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Build for Production

```bash
npm run build
```

## CSV File Format

Your CSV should have these columns:
- Time (ISO timestamp)
- Market (trading pair)
- Direction (Long/Short/Close Long/Close Short)
- Amount (position size)
- Price (entry/exit price)
- Fee (trading fee)
- Total (total value)
- Realized PnL (profit/loss)
- Closed Size (position size closed)
- Order ID

Example:
```
Time,Market,Direction,Margin Type,Amount,Price,Fee,Total,Realized PnL,Closed Size (Realized PnL),Order ID
2026-02-09T06:08:15.000Z,BTCUSDT0,Long,cross,0.0035,70729,0.0247,247.57,,,0x389a
```

## Usage

1. **Open the App** - Go to http://localhost:3000
2. **Upload CSV** - Drag & drop your trading data file
3. **View Analytics** - Switch between different chart views
4. **Export Analysis** - Screenshots or save the page

## Chart Views

- **📈 Overview** - Win/Loss and Long/Short pie charts
- **💰 P&L Cumulative** - Profit/loss progression over time
- **📊 Price Movement** - BTC price vs individual trade results
- **📉 Distribution** - Price vs P&L scatter plot

## Technologies Used

- React 18
- Recharts (charting library)
- Tailwind CSS (styling)
- Papa Parse (CSV parsing)
- Lucide React (icons)

## License

MIT

## Author

Created for cryptocurrency traders and investors to analyze trading performance.

---

Made with ❤️ for traders