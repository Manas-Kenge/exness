import { useEffect, useState } from "react";
import { assetIcons, type SYMBOL } from "../utils/constants";
import { toDisplayPrice } from "../utils/utils";
import { subscribePrices, type LivePrices } from "../utils/price_store";

export interface Trade {
  bidPrice: number;
  askPrice: number;
  symbol: SYMBOL;
}

export default function AskBids({ symbol, onSymbolChange }: { symbol?: SYMBOL; onSymbolChange?: (s: SYMBOL) => void }) {
  const [bid_asks, setBidsAsks] = useState({
    SOL: {
      bid: 0,
      ask: 0,
      symbol: "SOL" as SYMBOL,
    },
    ETH: {
      bid: 0,
      ask: 0,
      symbol: "ETH" as SYMBOL,
    },
    BTC: {
      bid: 0,
      ask: 0,
      symbol: "BTC" as SYMBOL,
    },
  });

  useEffect(() => {
    const unsubscribe = subscribePrices((prices: LivePrices) => {
      setBidsAsks({
        BTC: { bid: toDisplayPrice(prices.BTC.bid), ask: toDisplayPrice(prices.BTC.ask), symbol: "BTC" },
        ETH: { bid: toDisplayPrice(prices.ETH.bid), ask: toDisplayPrice(prices.ETH.ask), symbol: "ETH" },
        SOL: { bid: toDisplayPrice(prices.SOL.bid), ask: toDisplayPrice(prices.SOL.ask), symbol: "SOL" },
      });
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="w-full">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/8 text-xs text-[#8d9ab0]">
            <th className="py-3 text-left font-medium">Symbol</th>
            <th className="py-3 text-right font-medium">Bid</th>
            <th className="py-3 text-right font-medium">Ask</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/6">
          {Object.values(bid_asks).map((item) => (
            <tr
              key={item.symbol}
              className={`transition-colors hover:bg-[#20242e] ${
                onSymbolChange ? "cursor-pointer" : ""
              } ${symbol === item.symbol ? "bg-[#158BF9]/5 border-l-2 border-l-[#158BF9]" : ""}`}
              onClick={() => onSymbolChange?.(item.symbol)}
            >
              <th className="py-4 text-left font-medium text-neutral-50">
                <div className="flex items-center">
                  <img
                    src={assetIcons[item.symbol as keyof typeof assetIcons]}
                    alt={item.symbol}
                    className="h-6 w-6 rounded-full inline-block mr-3"
                  />
                  <div>
                    <div className="text-sm font-semibold">{item.symbol}</div>
                    <div className="text-xs text-[#8d9ab0]">USDT</div>
                  </div>
                </div>
              </th>
              <td className="py-4 text-right font-mono text-green-400 font-semibold">
                {item.bid}
              </td>
              <td className="py-4 text-right font-mono text-[#EB483F] font-semibold">
                {item.ask}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
