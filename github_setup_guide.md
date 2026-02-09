# Trading Analyzer - GitHub Setup Guide

ให้เราเตรียมแอปของคุณขึ้น GitHub กันครับ

---

## 📁 Step 1: สร้าง Project Folder

```bash
mkdir trading-analyzer
cd trading-analyzer
```

---

## 📦 Step 2: สร้าง package.json

สร้างไฟล์ `package.json` ในโฟลเดอร์หลัก:

```json
{
  "name": "trading-analyzer",
  "version": "1.0.0",
  "description": "Cryptocurrency Trading Performance Analyzer with CSV upload support",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "recharts": "^2.10.0",
    "papaparse": "^5.4.1",
    "lucide-react": "^0.263.1",
    "tailwindcss": "^3.3.0"
  },
  "devDependencies": {
    "react-scripts": "5.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
```

---

## 🎨 Step 3: สร้าง src/App.jsx

สร้างโฟลเดอร์ `src` และไฟล์ `App.jsx` โดยใส่โค้ด React ที่ให้ไว้

```
src/
  ├── App.jsx (เอาโค้ด React ที่ชาร์ตมาใส่)
  ├── index.js
  └── index.css
```

---

## 🚀 Step 4: สร้าง .gitignore

```
# Dependencies
/node_modules
/.pnp
.pnp.js

# Testing
/coverage

# Build
/build
/dist

# Misc
.DS_Store
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

npm-debug.log*
yarn-debug.log*
yarn-error.log*
```

---

## 📖 Step 5: สร้าง README.md

```markdown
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
```

---

## 🔧 Step 6: สร้าง public/index.html

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta
      name="description"
      content="Trading Analyzer - Analyze your crypto trading performance"
    />
    <title>Trading Analyzer</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
```

---

## 📤 Step 7: Upload ไป GitHub

```bash
# Initialize Git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Trading Analyzer"

# Add remote (replace YOUR_USERNAME and REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/trading-analyzer.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## 🌐 Step 8: Deploy ขึ้น Vercel/Netlify (Optional)

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Netlify

1. ไปที่ https://app.netlify.com
2. Connect GitHub repository
3. Deploy!

---

## ❓ FAQ

**Q: มี Node.js ต้องไหม?**
A: ใช่ ดาวน์โหลดจาก https://nodejs.org/

**Q: ใช้ได้กับไฟล์ CSV ทั้งหมดไหม?**
A: ต้องมี column Time, Amount, Price, Realized PnL อย่างน้อย

**Q: ข้อมูลถูกเก็บไว้ที่ไหน?**
A: บน browser ของคุณเท่านั้น ไม่มีการส่งไปเซิร์ฟเวอร์

---

## 💡 Next Steps

- ✅ เก็บบน GitHub
- ✅ Deploy ขึ้น Vercel/Netlify
- ✅ Share link ให้เพื่อน ๆ ใช้
- ✅ เพิ่มฟีเจอร์: export PDF, strategy comparison, etc.

---

**ติดปัญหา?** ลองตรวจสอบ:
- Node.js version: `node -v` (ต้อง v14+)
- npm: `npm -v`
- Install dependencies: `npm install`
