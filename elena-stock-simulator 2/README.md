# Elena Stock Simulator

A Vercel-ready intern trading training simulator.

## What it does

- Runs a 20-day simulated stock trading session.
- Supports long and short trading mechanics.
- Pulls live market context through `/api/market`.
- Generates an intern trading evaluation report through `/api/report` using DeepSeek.
- Falls back to a local rule-based report if the AI API is unavailable, so the training flow does not break.

## Deployment

1. Deploy this folder to Vercel.
2. Add an environment variable:

```text
DEEPSEEK_API_KEY=your_deepseek_api_key
```

3. Redeploy.

## Important

This simulator is for education and intern training only. It is not financial advice and does not use real money.
