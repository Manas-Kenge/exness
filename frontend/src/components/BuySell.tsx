import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import type { SYMBOL } from "../utils/constants";
import { createTrade, findUserAmount } from "../api/trade";
import {
  calculatePnlCents,
  toDisplayPriceUSD,
  toInternalPrice,
} from "../utils/utils";

export default function BuySell({
  askPrice,
  bidPrice,
  symbol,
}: {
  askPrice: number;
  bidPrice: number;
  symbol: SYMBOL;
}) {
  const [orderType, setOrderType] = useState<"market" | "pending">("market");
  const [margin, setMargin] = useState<number>(100);
  const [leverage, setLeverage] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [tpEnabled, setTpEnabled] = useState<boolean>(false);
  const [slEnabled, setSlEnabled] = useState<boolean>(false);
  const [tpPrice, setTpPrice] = useState<string>("");
  const [slPrice, setSlPrice] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"buy" | "sell">("buy");
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [userBalance, setUserBalance] = useState<number>(0);

  useEffect(() => {
    const getUserBalance = async () => {
      try {
        const response = await findUserAmount();
        if (response && response.usd_balance) {
          setUserBalance(response.usd_balance);
        }
      } catch (err) {
        console.error("Error fetching user balance", err);
      }
    };

    getUserBalance();

    const balanceIntervalId = setInterval(getUserBalance, 10000);

    return () => {
      clearInterval(balanceIntervalId);
    };
  }, [symbol]);

  const estimatedTpPnlInCents = useMemo(() => {
    if (!tpEnabled || !tpPrice || Number(tpPrice) <= 0) return 0;

    // 1. Convert all inputs to the correct scaled-integer format
    const openPriceForCalc =
      activeTab === "buy"
        ? toInternalPrice(askPrice)
        : toInternalPrice(bidPrice);
    const closePriceForCalc = toInternalPrice(Number(tpPrice));
    const marginForCalc = margin * 100; // Convert dollar margin to cents

    // 2. Call the exact same robust function used everywhere else
    return calculatePnlCents({
      side: activeTab,
      openPrice: openPriceForCalc,
      closePrice: closePriceForCalc,
      marginCents: marginForCalc,
      leverage: leverage,
    });
  }, [tpEnabled, tpPrice, activeTab, askPrice, bidPrice, margin, leverage]);

  const estimatedSlPnlInCents = useMemo(() => {
    if (!slEnabled || !slPrice || Number(slPrice) <= 0) return 0;

    // 1. Convert all inputs to the correct scaled-integer format
    const openPriceForCalc =
      activeTab === "buy"
        ? toInternalPrice(askPrice)
        : toInternalPrice(bidPrice);
    const closePriceForCalc = toInternalPrice(Number(slPrice));
    const marginForCalc = margin * 100; // Convert dollar margin to cents

    // 2. Call the robust P&L function
    return calculatePnlCents({
      side: activeTab,
      openPrice: openPriceForCalc,
      closePrice: closePriceForCalc,
      marginCents: marginForCalc,
      leverage: leverage,
    });
  }, [slEnabled, slPrice, activeTab, askPrice, bidPrice, margin, leverage]);

  const handleSubmitTrade = async () => {
    if (margin <= 0) {
      setError("Margin must be greater than 0");
      setTimeout(() => setError(""), 3000);
      return;
    }

    if (margin > userBalance) {
      setError("Insufficient balance");
      setTimeout(() => setError(""), 3000);
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      const token = localStorage.getItem("token") || "";

      const response = await createTrade({
        symbol,
        activeTab,
        margin,
        leverage,
        tpEnabled,
        tpPrice,
        slEnabled,
        slPrice,
        token,
      });
      if (response && response.orderId) {
        setSuccess(`Order placed successfully!`);
        setTimeout(() => setSuccess(""), 3000);

        const balanceResponse = await findUserAmount();
        if (balanceResponse && balanceResponse.usd_balance !== undefined) {
          setUserBalance(balanceResponse.usd_balance);
        }
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to place order");
        setTimeout(() => setError(""), 3000);
      } else {
        setError("An unexpected error occurred");
        setTimeout(() => setError(""), 3000);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <aside
      className="theme-card flex h-full w-full flex-col rounded-[18px] text-neutral-50"
      aria-label="Trade ticket"
    >
      <div className="flex border-b border-white/8">
        <button
          onClick={() => setActiveTab("buy")}
          className={`flex-1 py-3 text-center font-medium text-sm transition ${
            activeTab === "buy"
              ? "text-[#158BF9] border-b-2 border-[#158BF9]"
              : "text-[#8d9ab0] hover:text-neutral-50"
          }`}
        >
          Buy
        </button>
        <button
          onClick={() => setActiveTab("sell")}
          className={`flex-1 py-3 text-center font-medium text-sm transition ${
            activeTab === "sell"
              ? "text-[#EB483F] border-b-2 border-[#EB483F]"
              : "text-[#8d9ab0] hover:text-neutral-50"
          }`}
        >
          Sell
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <header className="mb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-neutral-50">
              {activeTab === "buy" ? "Buy Order" : "Sell Order"}
            </h2>
            <div className="theme-pill rounded-full px-3 py-1 text-xs">
              <span className="text-[#8d9ab0]">Balance:</span>
              <span className="ml-1.5 font-medium text-green-400">
                ${toDisplayPriceUSD(userBalance)}
              </span>
            </div>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-3 mt-4" aria-label="Prices">
          <div className="theme-pill relative overflow-hidden rounded-xl p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm text-[#8d9ab0]">Sell Price</div>
              <div className="text-xs bg-[#EB483F]/20 text-[#EB483F] px-2 py-1 rounded">
                SELL
              </div>
            </div>
            <div className="mt-2 text-lg font-semibold text-[#EB483F] flex items-center">
              <span className="text-sm mr-1">$</span>
              {bidPrice}
            </div>
            <div className="absolute w-1 h-full bg-[#EB483F]/40 left-0 top-0"></div>
          </div>
          <div className="theme-pill relative overflow-hidden rounded-xl p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm text-[#8d9ab0]">Buy Price</div>
              <div className="text-xs bg-[#158BF9]/20 text-[#158BF9] px-2 py-1 rounded">
                BUY
              </div>
            </div>
            <div className="mt-2 text-lg font-semibold text-[#158BF9] flex items-center">
              <span className="text-sm mr-1">$</span>
              {askPrice}
            </div>
            <div className="absolute w-1 h-full bg-[#158BF9]/40 left-0 top-0"></div>
          </div>
        </section>

        <div className="theme-pill mt-4 rounded-xl p-3">
          <div className="flex items-center gap-1 mb-1.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#8d9ab0]"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span className="text-xs text-[#8d9ab0]">Order Type</span>
          </div>
          <nav
            className="inline-flex w-full rounded-xl border border-white/8 bg-[#171a22] p-0.5"
            role="tablist"
            aria-label="Order type"
          >
            <button
              role="tab"
              aria-selected={orderType === "market"}
              className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                orderType === "market"
                  ? "bg-[#ffc515] text-[#0f1218] shadow-sm"
                  : "text-white/70 hover:text-white"
              }`}
              onClick={() => setOrderType("market")}
            >
              Market
            </button>
            <button
              role="tab"
              aria-selected={orderType === "pending"}
              className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
                orderType === "pending"
                  ? "bg-[#ffc515] text-[#0f1218] shadow-sm"
                  : "text-white/70 hover:text-white"
              }`}
              onClick={() => setOrderType("pending")}
            >
              Limit
            </button>
          </nav>
        </div>

        <section className="theme-pill mt-4 rounded-xl p-3">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#8d9ab0]"
              >
                <line x1="12" y1="1" x2="12" y2="23"></line>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
              <label htmlFor="margin" className="text-xs text-[#8d9ab0]">
                Trading Margin
              </label>
            </div>
            <span className="rounded bg-[#171a22] px-1.5 py-0.5 text-[10px] text-[#8d9ab0]">
              ${margin} USD
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease margin"
              className="rounded-md border border-white/8 px-2 py-1 text-xs text-white/80 transition-colors hover:bg-[#252b37]"
              onClick={() => setMargin((prev) => Math.max(10, prev - 10))}
              disabled={isSubmitting}
            >
              −
            </button>
            <div className="w-full relative">
              <div className="absolute left-0 top-0 h-full px-2 flex items-center">
                <span className="text-xs text-[#8d9ab0]">$</span>
              </div>
              <input
                id="margin"
                name="margin"
                type="number"
                min={10}
                step={10}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                disabled={isSubmitting}
                className="w-full rounded-md border border-white/8 bg-[#171a22] pl-6 pr-2 py-1.5 text-xs outline-none transition-colors focus:border-[#ffc515]"
              />
            </div>
            <button
              type="button"
              aria-label="Increase margin"
              className="rounded-md border border-white/8 px-2 py-1 text-xs text-white/80 transition-colors hover:bg-[#252b37]"
              onClick={() => setMargin((prev) => prev + 10)}
              disabled={isSubmitting}
            >
              +
            </button>
          </div>

          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#2a2e38]">
            <div
              className="h-full bg-gradient-to-r from-[#ffc515]/40 to-[#ffc515]"
              style={{
                width: `${Math.min(100, (margin / userBalance) * 100)}%`,
              }}
            ></div>
          </div>
        </section>

        <section className="theme-pill mt-4 rounded-xl p-3">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#8d9ab0]"
              >
                <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"></path>
                <polygon points="12 15 17 21 7 21 12 15"></polygon>
              </svg>
              <label className="text-xs text-[#8d9ab0]">Leverage</label>
            </div>
            <div className="flex items-center">
              <div className="mr-1 rounded bg-[#171a22] px-1.5 py-0.5 text-xs text-[#8d9ab0]">
                <span className="text-white/70 font-medium">{leverage}x</span>
              </div>
              <div className="text-[10px] text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded">
                ${(margin * leverage).toLocaleString("en-US")}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {[1, 5, 10, 20, 100].map((lev) => (
              <button
                key={lev}
                type="button"
                className={`rounded-md border relative overflow-hidden ${
                  leverage === lev
                    ? "border-[#158BF9] bg-[#158BF9]/10 text-[#158BF9]"
                    : "border-white/8 text-white/70 hover:bg-[#252b37]"
                } px-1 py-1.5 text-xs transition-all`}
                onClick={() => setLeverage(lev)}
                disabled={isSubmitting}
              >
                {leverage === lev && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#158BF9]"></div>
                )}
                {lev}x
              </button>
            ))}
          </div>
        </section>

        <div className="mt-4 space-y-3">
          <div className="theme-pill rounded-xl p-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[#8d9ab0]"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                <label htmlFor="tp-toggle" className="text-xs text-[#8d9ab0]">
                  Take Profit
                </label>
                <span className="bg-green-500/10 text-green-400 text-[10px] px-1.5 py-0.5 rounded">
                  Recommended
                </span>
              </div>
              <div className="flex items-center">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="tp-toggle"
                    type="checkbox"
                    className="sr-only peer"
                    checked={tpEnabled}
                    onChange={(e) => setTpEnabled(e.target.checked)}
                  />
                  <div className="w-9 h-5 rounded-full bg-[#171a22] peer peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:border after:bg-white/30 after:content-[''] after:transition-all peer-checked:bg-[#158BF9]/30"></div>
                </label>
              </div>
            </div>

            <div className="relative">
              <div className="absolute left-0 top-0 h-full px-2 flex items-center">
                <span className="text-xs text-[#8d9ab0]">$</span>
              </div>
              <input
                id="tp-price"
                name="tp"
                type="number"
                step="0.01"
                placeholder="Target Price"
                disabled={!tpEnabled}
                value={tpPrice}
                onChange={(e) => setTpPrice(e.target.value)}
                className={`
                  w-full rounded-md border border-white/8 bg-[#171a22] pl-6 pr-2 py-1.5 text-xs outline-none 
                  ${
                    tpEnabled
                      ? "focus:border-[#158BF9] transition-colors"
                      : "opacity-50"
                  }
                `}
              />
            </div>

            {tpEnabled && (
              <div className="mt-1.5 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <div className="text-[10px] text-[#8d9ab0]">
                      Est. Profit:
                    </div>
                  </div>
                  <div
                    className={`text-[10px] px-1.5 py-0.5 rounded ${
                      estimatedTpPnlInCents > 0
                        ? "text-green-400 bg-green-500/10"
                        : "text-red-400 bg-red-500/10"
                    }`}
                  >
                    {estimatedTpPnlInCents >= 0 ? "+$" : "-$"}
                    {toDisplayPriceUSD(Math.abs(estimatedTpPnlInCents)).toFixed(
                      2
                    )}
                  </div>
                </div>
                <div className="text-[10px] text-[#8d9ab0]">
                  Target: ${tpPrice} | Current: $
                  {activeTab === "buy" ? askPrice : bidPrice}
                </div>
              </div>
            )}
          </div>

          <div className="theme-pill rounded-xl p-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[#8d9ab0]"
                >
                  <path d="M10 16l-6-6 6-6"></path>
                  <path d="M20 21v-7a4 4 0 0 0-4-4H5"></path>
                </svg>
                <label htmlFor="sl-toggle" className="text-xs text-[#8d9ab0]">
                  Stop Loss
                </label>
                <span className="bg-red-500/10 text-red-400 text-[10px] px-1.5 py-0.5 rounded">
                  Risk Protection
                </span>
              </div>
              <div className="flex items-center">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="sl-toggle"
                    type="checkbox"
                    className="sr-only peer"
                    checked={slEnabled}
                    onChange={(e) => setSlEnabled(e.target.checked)}
                  />
                  <div className="w-9 h-5 rounded-full bg-[#171a22] peer peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:border after:bg-white/30 after:content-[''] after:transition-all peer-checked:bg-[#EB483F]/30"></div>
                </label>
              </div>
            </div>

            <div className="relative">
              <div className="absolute left-0 top-0 h-full px-2 flex items-center">
                <span className="text-xs text-[#8d9ab0]">$</span>
              </div>
              <input
                id="sl-price"
                name="sl"
                type="number"
                step="0.01"
                placeholder="Stop Price"
                disabled={!slEnabled}
                value={slPrice}
                onChange={(e) => setSlPrice(e.target.value)}
                className={`
                  w-full rounded-md border border-white/8 bg-[#171a22] pl-6 pr-2 py-1.5 text-xs outline-none 
                  ${
                    slEnabled
                      ? "focus:border-[#EB483F] transition-colors"
                      : "opacity-50"
                  }
                `}
              />
            </div>

            {slEnabled && (
              <div className="mt-1.5 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <div className="text-[10px] text-[#8d9ab0]">Est. Loss:</div>
                  </div>
                  <div
                    className={`text-[10px] px-1.5 py-0.5 rounded ${
                      estimatedSlPnlInCents < 0
                        ? "text-red-400 bg-red-500/10"
                        : "text-green-400 bg-green-500/10"
                    }`}
                  >
                    {/* Always show loss as negative, but use abs for the number */}
                    {estimatedSlPnlInCents > 0 ? "+$" : "-$"}
                    {toDisplayPriceUSD(Math.abs(estimatedSlPnlInCents)).toFixed(
                      2
                    )}
                  </div>
                </div>
                <div className="text-[10px] text-[#8d9ab0]">
                  Stop: ${slPrice} | Current: $
                  {activeTab === "buy" ? askPrice : bidPrice}
                </div>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-2 rounded border border-red-500/30 bg-red-500/10 p-1 text-[10px] text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-2 rounded border border-green-500/30 bg-green-500/10 p-1 text-[10px] text-green-400">
            {success}
          </div>
        )}

        <button
          className={`mt-3 w-full rounded-md px-3 py-3 text-xs font-semibold transition-all flex items-center justify-center gap-2 relative overflow-hidden ${
            activeTab === "buy"
              ? "bg-gradient-to-r from-[#158BF9]/90 to-[#158BF9] hover:from-[#158BF9] hover:to-[#158BF9]/90 text-white"
              : "bg-gradient-to-r from-[#EB483F]/90 to-[#EB483F] hover:from-[#EB483F] hover:to-[#EB483F]/90 text-white"
          } ${isSubmitting ? "opacity-80 cursor-not-allowed" : ""}`}
          aria-label={
            activeTab === "buy" ? "Place buy order" : "Place sell order"
          }
          onClick={handleSubmitTrade}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span>Processing...</span>
            </>
          ) : (
            <>
              {activeTab === "buy" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14"></path>
                  <path d="M19 12l-7-7-7 7"></path>
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 19V5"></path>
                  <path d="M5 12l7 7 7-7"></path>
                </svg>
              )}
              <span>
                {activeTab === "buy" ? "Buy" : "Sell"}
              </span>
            </>
          )}
        </button>

      </div>
    </aside>
  );
}
