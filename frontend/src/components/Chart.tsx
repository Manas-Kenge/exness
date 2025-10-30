import {
  createChart,
  ColorType,
  CandlestickSeries,
  type IChartApi,
  type CandlestickData,
  type CandlestickSeriesOptions,
  type CandlestickStyleOptions,
  type DeepPartial,
  type ISeriesApi,
  type SeriesOptionsCommon,
  type Time,
  type WhitespaceData,
} from "lightweight-charts";
import { useEffect, useRef, useState } from "react";
import type { SYMBOL } from "../utils/constants";
import { Duration, assetIcons } from "../utils/constants";
import { Signalingmanager } from "../utils/subscription_manager";
import {
  getChartData,
  processRealupdate,
  resetLastCandle,
  type RealtimeUpdate,
} from "../utils/chart_agg_ws_api";
import type { Trade } from "./AskBidsTable";

export default function ChartComponent({
  duration,
  symbol,
  onDurationChange,
  onPriceUpdate,
}: {
  duration: Duration;
  symbol: SYMBOL;
  onDurationChange?: (d: Duration) => void;
  onPriceUpdate?: (prices: { bidPrice: number; askPrice: number }) => void;
}) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [tooltip, setTooltip] = useState<string | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState<boolean>(false);
  const tooltipTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    Signalingmanager.getInstance();
  }, [symbol]);

  useEffect(() => {
    if (tooltip) {
      setTooltipVisible(true);
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
      }
      tooltipTimeoutRef.current = window.setTimeout(() => {
        setTooltipVisible(false);
        setTooltip(null);
      }, 1500);
    }
    return () => {
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
      }
    };
  }, [tooltip]);

  useEffect(() => {
    if (!chartContainerRef.current || !symbol) return;

    let candlestickSeries: ISeriesApi<
      "Candlestick",
      Time,
      CandlestickData<Time> | WhitespaceData<Time>,
      CandlestickSeriesOptions,
      DeepPartial<CandlestickStyleOptions & SeriesOptionsCommon>
    > | null = null;
    let chart: IChartApi | null = null;
    let unwatch: (() => void) | null = null;

    const initChart = async () => {
      chart = createChart(chartContainerRef.current!, {
        layout: {
          background: {
            type: ColorType.Solid,
            color: "#171a22",
          },
          textColor: "#f3f5f7",
        },
        grid: {
          vertLines: { color: "rgba(255,255,255,0.06)" },
          horzLines: { color: "rgba(255,255,255,0.06)" },
        },
        rightPriceScale: {
          borderColor: "rgba(255,255,255,0.08)",
        },
        width: chartContainerRef.current!.clientWidth,
        height: chartContainerRef.current!.clientHeight,
        timeScale: {
          borderColor: "rgba(255,255,255,0.08)",
          timeVisible: true,
          secondsVisible: false,
        },
      });

      candlestickSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#22c55e",
        downColor: "#EB483F",
        borderVisible: false,
        wickUpColor: "#22c55e",
        wickDownColor: "#EB483F",
      });

      const tickWrapper = (trade: Trade) => {
        if (trade.symbol !== symbol) return;

        const tick: RealtimeUpdate = {
          symbol: trade.symbol,
          bidPrice: trade.bidPrice,
          askPrice: trade.askPrice,
          time: Math.floor(Date.now() / 1000),
        };

        const candle = processRealupdate(tick, duration);

        const prices = {
          bidPrice: trade.bidPrice || 0,
          askPrice: trade.askPrice || 0,
        };
        if (onPriceUpdate && prices.bidPrice > 0 && prices.askPrice > 0) {
          onPriceUpdate(prices);
        }

        if (candle && candlestickSeries) {
          candlestickSeries.update(candle);
        }
      };

      const rawData = await getChartData(symbol, duration);
      candlestickSeries.setData(rawData);
      chart.timeScale().fitContent();

      const signalingManager = Signalingmanager.getInstance();
      unwatch = signalingManager.watch(symbol, tickWrapper);

      chartRef.current = chart;
    };

    const handleResize = () => {
      if (chartContainerRef.current && chart) {
        const parent = chartContainerRef.current;
        chart.applyOptions({
          width: parent.clientWidth,
          height: parent.clientHeight,
        });
        chart.timeScale().fitContent();
      }
    };

    initChart();

    setTimeout(handleResize, 100);

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);

      if (unwatch) {
        unwatch();
        unwatch = null;
      }

      resetLastCandle(symbol, duration);

      if (chart) {
        chart.remove();
        chart = null;
      }

      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
      }

      candlestickSeries = null;
    };
  }, [duration, symbol, onPriceUpdate]);

  return (
    <div className="relative h-full w-full text-neutral-50">
      {tooltipVisible && tooltip && (
        <div className="absolute left-1/2 top-4 z-50 -translate-x-1/2 rounded-full border border-white/10 bg-[#171a22]/95 px-4 py-2 text-sm text-[#f3f5f7] shadow-lg transition-opacity">
          {tooltip}
        </div>
      )}
      <div className="theme-card flex h-full w-full flex-col overflow-hidden rounded-[18px]">
        <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src={assetIcons[symbol]}
              alt={symbol}
              className="h-7 w-7 rounded-full"
            />
            <div>
              <h2 className="text-sm font-semibold text-neutral-50">{symbol}/USDT</h2>
              <div className="text-xs text-[#8d9ab0]">
                {duration === Duration.candles_1m && "1 Minute"}
                {duration === Duration.candles_1d && "Daily"}
                {duration === Duration.candles_1w && "Weekly"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onDurationChange && (
              <div className="theme-pill flex rounded-lg p-0.5">
                {(
                  [
                    [Duration.candles_1m, "1m"],
                    [Duration.candles_1d, "1d"],
                    [Duration.candles_1w, "1w"],
                  ] as const
                ).map(([d, label]) => (
                  <button
                    key={d}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                      duration === d
                        ? "bg-[#ffc515] text-[#0f1218]"
                        : "text-[#8d9ab0] hover:text-white"
                    }`}
                    onClick={() => onDurationChange(d)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <div className="theme-pill flex items-center rounded-xl">
              <button
                className="rounded-l-xl p-2 text-[#8d9ab0] transition-colors hover:bg-white/[0.03] hover:text-neutral-50"
                onClick={() => {
                  if (chartRef.current) {
                    const logicalRange = chartRef.current
                      .timeScale()
                      .getVisibleLogicalRange();
                    if (logicalRange !== null) {
                      const newRange = {
                        from:
                          logicalRange.from +
                          (logicalRange.to - logicalRange.from) * 0.2,
                        to:
                          logicalRange.to -
                          (logicalRange.to - logicalRange.from) * 0.2,
                      };
                      chartRef.current
                        .timeScale()
                        .setVisibleLogicalRange(newRange);
                      setTooltip("Zoomed in");
                    }
                  }
                }}
                title="Zoom In"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  <line x1="11" y1="8" x2="11" y2="14"></line>
                  <line x1="8" y1="11" x2="14" y2="11"></line>
                </svg>
              </button>
              <div className="h-8 w-[1px] bg-white/8"></div>
              <button
                className="p-2 text-[#8d9ab0] transition-colors hover:bg-white/[0.03] hover:text-neutral-50"
                onClick={() => {
                  if (chartRef.current) {
                    const logicalRange = chartRef.current
                      .timeScale()
                      .getVisibleLogicalRange();
                    if (logicalRange !== null) {
                      const rangeSize = logicalRange.to - logicalRange.from;
                      const newRange = {
                        from: logicalRange.from - rangeSize * 0.2,
                        to: logicalRange.to + rangeSize * 0.2,
                      };
                      chartRef.current
                        .timeScale()
                        .setVisibleLogicalRange(newRange);
                      setTooltip("Zoomed out");
                    }
                  }
                }}
                title="Zoom Out"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  <line x1="8" y1="11" x2="14" y2="11"></line>
                </svg>
              </button>
              <div className="h-8 w-[1px] bg-white/8"></div>
              <button
                className="rounded-r-xl p-2 text-[#8d9ab0] transition-colors hover:bg-white/[0.03] hover:text-neutral-50"
                onClick={() => {
                  if (chartRef.current) {
                    chartRef.current.timeScale().fitContent();
                    setTooltip("Reset zoom");
                  }
                }}
                title="Reset Zoom"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </button>
            </div>
            <button className="theme-pill rounded-xl p-2 text-[#8d9ab0] transition-colors hover:bg-[#252b37] hover:text-neutral-50">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>
        <div className="flex-grow bg-[#171a22]">
          <div ref={chartContainerRef} className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
