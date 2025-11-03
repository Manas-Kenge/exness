import { useEffect, useState } from "react";
import ChartComponent from "../components/Chart";
import { Channels, Duration } from "../utils/constants";
import type { SYMBOL } from "../utils/constants";
import AskBids from "../components/AskBidsTable";
import { findUserAmount } from "../api/trade";
import { useNavigate } from "react-router";
import OrdersPanel from "../components/OrdersPanel";
import BuySell from "../components/BuySell";
import { toDisplayPrice } from "../utils/utils";

export default function Trading() {
  const [duration, setDuration] = useState<Duration>(Duration.candles_1m);
  const [symbol, setSymbol] = useState<SYMBOL>(Channels.BTCUSDT);
  const [prices, setPrices] = useState({ askPrice: 0, bidPrice: 0 });
  const navigate = useNavigate();
  
  useEffect(() => {
    async function checkdata() {
      try {
        const data = await findUserAmount();
        if (!data.usd_balance) {
          localStorage.removeItem("token");
          navigate("/signin");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        navigate("/signin");
      }
    }

    checkdata();
  }, [navigate]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0f1218] text-[#f3f5f7]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,197,21,0.06),transparent_22%),linear-gradient(180deg,#0f1218_0%,#0f1218_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:44px_44px] opacity-35" />

      <div className="relative z-10 flex min-h-screen w-full flex-col px-3 py-3">
        <div className="theme-card mb-3 rounded-[18px] px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffc515] text-xs font-bold text-[#0f1218]">
                E
              </div>
              <span className="text-sm font-semibold text-white">Exness</span>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#ffc515]">
                Live Trading
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-green-500/10 px-2 py-1 text-xs text-green-400">
                Live
              </span>
            </div>
          </div>
        </div>

        <div className="grid flex-grow grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-2 order-2 md:order-1 overflow-auto h-full">
            <div className="theme-card h-full rounded-[18px] p-4">
              <h3 className="mb-4 flex items-center justify-between text-sm font-medium text-neutral-50">
                <span className="text-[#8d9ab0]">Market Data</span>
              </h3>
              <AskBids symbol={symbol} onSymbolChange={setSymbol} />
            </div>
          </div>

          <div className="col-span-12 order-1 flex flex-col md:flex-row overflow-hidden md:col-span-10">
            <div className="flex h-full w-full flex-col gap-3 pr-0 md:w-3/4 md:pr-3">
              <div className="flex h-[60%] min-h-[360px] flex-col">
                <ChartComponent
                  symbol={symbol}
                  duration={duration}
                  onDurationChange={setDuration}
                  onPriceUpdate={setPrices}
                />
              </div>

              <div className="h-[40%] min-h-[280px]">
                <OrdersPanel />
              </div>
            </div>

            <div className="h-full w-full md:w-1/4">
              <BuySell
                symbol={symbol}
                askPrice={toDisplayPrice(prices.askPrice)}
                bidPrice={toDisplayPrice(prices.bidPrice)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
