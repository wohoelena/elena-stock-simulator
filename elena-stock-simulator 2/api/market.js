const SYMBOLS = [
  ["SPY", "S&P 500 ETF"],
  ["QQQ", "Nasdaq 100 ETF"],
  ["DIA", "Dow 30 ETF"],
  ["IWM", "Russell 2000 ETF"],
  ["%5EVIX", "VIX"],
];

async function fetchQuote(symbol, name) {
  const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=5d&interval=1d`, {
    headers: { "User-Agent": "PolicyAlphaResearch/1.0" },
  });
  if (!response.ok) throw new Error(`Market data failed for ${symbol}`);
  const data = await response.json();
  const result = data.chart?.result?.[0];
  const quote = result?.indicators?.quote?.[0];
  const closes = (quote?.close || []).filter((value) => typeof value === "number");
  const last = closes[closes.length - 1];
  const prev = closes[closes.length - 2] || last;
  const changePct = prev ? ((last - prev) / prev) * 100 : 0;
  return {
    symbol: decodeURIComponent(symbol),
    name,
    price: Number(last?.toFixed?.(2) || 0),
    changePct: Number(changePct.toFixed(2)),
  };
}

function classifyMood(quotes) {
  const spy = quotes.find((quote) => quote.symbol === "SPY")?.changePct || 0;
  const qqq = quotes.find((quote) => quote.symbol === "QQQ")?.changePct || 0;
  const vix = quotes.find((quote) => quote.symbol === "^VIX")?.changePct || 0;
  const riskScore = (spy + qqq) / 2 - Math.max(0, vix) * 0.12;
  if (riskScore > 0.7) return "Risk-on / growth supportive";
  if (riskScore < -0.7) return "Risk-off / capital preservation";
  return "Mixed / selective risk-taking";
}

export default async function handler(req, res) {
  try {
    const quotes = await Promise.all(SYMBOLS.map(([symbol, name]) => fetchQuote(symbol, name)));
    const context = {
      asOf: new Date().toISOString(),
      source: "Yahoo Finance public chart endpoint",
      mood: classifyMood(quotes),
      quotes,
      note: "Live market context is used only as background for the simulated training report.",
    };
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=900");
    res.status(200).json(context);
  } catch (error) {
    res.status(200).json({
      asOf: new Date().toISOString(),
      source: "Fallback",
      mood: "Unavailable / use simulation context only",
      quotes: [],
      note: error.message,
    });
  }
}
