# Aurum · Market

Data behind the Market drawer on [useaurum.dev](https://useaurum.dev/market).

Every ~15 minutes a GitHub Action reads the last 24 hours of Uniswap v3 and v4 swaps on Robinhood Chain (chain 4663) from the public RPC and publishes `pools.json` to GitHub Pages. The Pools tab loads that file so it opens straight away. If the file is missing or older than 45 minutes, the site reads the chain itself in your browser.

What `pools.json` holds, per pool: pair, Uniswap version, fee, price, depth within ±2% of the price, 24-hour volume, fees and swap count, and the last trade.

Pools are left out when they have no USDG or ETH side, are not from the official Uniswap v3 factory, charge a fee above 10%, have less than $1,000 near the price, or show an ETH price more than 5% away from the main WETH/USDG pool.

Depth is an estimate from the active liquidity at the last trade, assuming it holds within 2% of the price. Fees are each swap's volume times the pool fee. Not advice.

All times are UTC. No keys or secrets are used.
