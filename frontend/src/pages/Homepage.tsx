import {
  BarChart3,
  Globe,
  Play,
  Shield,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { assetIcons } from "../utils/constants";

const stats = [
  { value: "500+", label: "Tradable Assets" },
  { value: "24/7", label: "Always-On Markets" },
  { value: "0.1s", label: "Instant Execution" },
  { value: "$1M+", label: "Volume Processed" },
  { value: "99.9%", label: "Platform Uptime" },
];

const platforms = ["MT4", "MT5", "TradingView", "WebTerminal", "Mobile App"];

const chartBars = [38, 56, 44, 62, 50, 74, 66, 82, 71, 89, 77, 95, 84, 101, 90, 98, 106, 91, 103, 97];

const advantages = [
  {
    icon: Zap,
    title: "Blazing Speed",
    copy:
      "Sub-second trade execution powered by cutting-edge infrastructure.",
  },
  {
    icon: Shield,
    title: "Ironclad Security",
    copy:
      "Multi-layer encryption and cold storage protect every transaction.",
  },
  {
    icon: BarChart3,
    title: "Pro-Grade Tools",
    copy:
      "Charts, indicators, and AI-driven signals to sharpen your edge.",
  },
  {
    icon: Globe,
    title: "Borderless Trading",
    copy:
      "Connect to global markets around the clock, from any device.",
  },
];

export default function Homepage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#0f1218] text-[#f3f5f7]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,199,0,0.08),transparent_22%),radial-gradient(circle_at_58%_24%,rgba(255,199,0,0.05),transparent_18%),linear-gradient(180deg,#0f1218_0%,#0f1218_100%)]" />

      <div className="relative z-10">
        <header className="border-b border-white/6">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-3.5 sm:px-8 lg:px-10">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffc515] text-xs font-bold text-[#0f1218]">
                E
              </div>
              <span className="text-[0.98rem] font-semibold tracking-tight text-white">
                Exness
              </span>
            </Link>

            <nav className="hidden items-center gap-9 text-[0.96rem] text-[#91a0b6] md:flex">
              <Link to="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <Link to="/trading" className="transition-colors hover:text-white">
                Trading
              </Link>
              <Link to="/signin" className="transition-colors hover:text-white">
                Login
              </Link>
            </nav>

            <button
              type="button"
              className="rounded-xl bg-[#ffc515] px-4 py-2 text-[0.92rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#ffcf37]"
            >
              DEMO
            </button>
          </div>
        </header>

        <main>
          <section className="border-b border-white/6">
            <div className="mx-auto grid max-w-[1280px] gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.03fr_0.97fr] lg:px-10 lg:py-16">
              <div className="max-w-[560px]">
                <p className="text-[0.84rem] font-semibold uppercase tracking-[0.18em] text-[#ffc515]">
                  The Future of Digital Trading
                </p>

                <h1 className="mt-6 text-5xl font-semibold leading-[0.9] tracking-[-0.04em] text-white sm:text-6xl lg:text-[4.8rem]">
                  Smarter
                  <br />
                  Markets
                </h1>

                <p className="mt-7 max-w-[580px] text-[1rem] leading-8 text-[#8d9ab0]">
                  Unlock the power of modern trading with Exness. Access live
                  market intelligence, deep portfolio analytics, and seamless
                  execution all within a single, unified interface.
                </p>

                <div className="mt-8 flex flex-wrap gap-3.5">
                  <Link
                    to="/trading"
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#ffc515] px-7 py-3.5 text-base font-semibold text-[#0f1218] transition-colors hover:bg-[#ffcf37]"
                  >
                    Get Started
                    <span aria-hidden="true">→</span>
                  </Link>

                  <button
                    type="button"
                    className="inline-flex items-center gap-3 rounded-2xl border border-[#2a3342] bg-transparent px-7 py-3.5 text-base font-semibold text-white transition-colors hover:border-[#374252] hover:bg-white/[0.02]"
                  >
                    <Play className="h-4 w-4 text-[#aab4c3]" fill="currentColor" />
                    Watch Demo
                  </button>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-3 text-base">
                  <span className="font-semibold text-white">Verified Platform</span>
                  <div className="flex items-center gap-2 text-[#ffc515]">
                    {[...Array(5)].map((_, index) => (
                      <span key={index} className="h-3 w-3 rounded-full bg-[#ffc515]" />
                    ))}
                  </div>
                  <span className="text-[#8d9ab0]">Enterprise-grade security</span>
                </div>
              </div>

              <div className="flex items-start justify-center lg:justify-end">
                <div className="w-full max-w-[540px] rounded-[22px] border border-white/7 bg-[#171a22] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.26)]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ffc515] text-xs font-bold text-[#12151c]">
                        FX
                      </div>
                      <span className="text-[1.02rem] font-semibold text-white">
                        Portfolio Snapshot
                      </span>
                    </div>

                    <div className="text-right">
                      <div className="text-[1.9rem] font-semibold tracking-tight text-white">
                        $12,450
                      </div>
                      <div className="mt-1 text-[0.95rem] font-semibold text-[#ffc515]">
                        +2.4% today
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                    <div className="rounded-[16px] bg-[#20242e] p-4">
                      <div className="flex items-center gap-3 text-[#8f99a9]">
                        <img
                          src={assetIcons.ETH}
                          alt="ETH"
                          className="h-6 w-6 rounded-full"
                        />
                        <span className="text-[0.92rem]">ETH/USD</span>
                      </div>
                      <div className="mt-3 text-[1.7rem] font-semibold tracking-tight text-white">
                        1.0875
                      </div>
                      <div className="mt-1 text-[0.9rem] font-semibold text-[#ffc515]">
                        +0.12%
                      </div>
                    </div>

                    <div className="rounded-[16px] bg-[#20242e] p-4">
                      <div className="flex items-center gap-3 text-[#8f99a9]">
                        <img
                          src={assetIcons.BTC}
                          alt="BTC"
                          className="h-6 w-6 rounded-full"
                        />
                        <span className="text-[0.92rem]">BTC/USD</span>
                      </div>
                      <div className="mt-3 text-[1.7rem] font-semibold tracking-tight text-white">
                        1.2654
                      </div>
                      <div className="mt-1 text-[0.9rem] font-semibold text-[#eb6a59]">
                        -0.08%
                      </div>
                    </div>

                    <div className="rounded-[16px] bg-[#20242e] p-4 sm:col-span-2">
                      <div className="flex items-center gap-3 text-[#8f99a9]">
                        <img
                          src={assetIcons.SOL}
                          alt="SOL"
                          className="h-6 w-6 rounded-full"
                        />
                        <span className="text-[0.92rem]">SOL/USD</span>
                      </div>
                      <div className="mt-3 text-[1.7rem] font-semibold tracking-tight text-white">
                        $2,045
                      </div>
                      <div className="mt-1 text-[0.9rem] font-semibold text-[#ffc515]">
                        +0.34%
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/trading"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-[#ffc515] px-6 py-3.5 text-[1.05rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#ffcf37]"
                  >
                    Place a Trade
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section className="border-b border-white/6">
            <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10">
              <div className="grid gap-8 text-center sm:grid-cols-2 xl:grid-cols-5">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <div className="text-[3rem] font-semibold tracking-[-0.04em] text-white">
                      {stat.value}
                    </div>
                    <div className="mt-2 text-[1rem] text-[#7e899c]">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <div className="mx-auto max-w-[1280px] px-5 py-12 text-center sm:px-8 lg:px-10">
              <p className="text-[1rem] text-[#8694aa]">
                Integrated with industry-leading platforms
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-5 text-[1.6rem] font-medium text-[#556173]">
                {platforms.map((platform) => (
                  <span key={platform}>{platform}</span>
                ))}
              </div>
            </div>
          </section>

          <section className="px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
            <div className="mx-auto max-w-[1280px]">
              <div className="mx-auto max-w-[760px] text-center">
                <h2 className="text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-5xl">
                  Built to Power Millions
                  <br />
                  of Trades Every Day
                </h2>
              </div>

              <div className="mt-12 grid gap-5 xl:grid-cols-2">
                <div className="rounded-[22px] border border-white/7 bg-[#171a22] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.24)]">
                  <h3 className="text-[1.7rem] font-semibold text-white">
                    Live Market Intelligence
                  </h3>
                  <p className="mt-4 max-w-[620px] text-[1rem] leading-8 text-[#7f8ea4]">
                    Get instant access to streaming price data, interactive charts,
                    and global market feeds everything you need to act fast and
                    trade smart.
                  </p>

                  <div className="mt-6 rounded-[18px] bg-[#20242e] p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 text-[#e6ebf1]">
                        <span className="h-3 w-3 rounded-full bg-[#4a84ff]" />
                        <span className="text-[0.98rem]">EUR/USD Live Chart</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[1.6rem] font-semibold tracking-tight text-[#ffc515]">
                          1.0875
                        </span>
                        <span className="text-[0.88rem] font-semibold text-[#ffc515]">
                          +0.12%
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 flex h-[132px] items-end gap-1.5 rounded-xl bg-[linear-gradient(180deg,rgba(255,197,21,0.03),rgba(255,197,21,0.01))] px-3.5 pb-3.5 pt-5">
                      {chartBars.map((height, index) => (
                        <div
                          key={index}
                          className="flex-1 rounded-t-[4px] bg-[#7a6a28]"
                          style={{ height }}
                        />
                      ))}
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
                      <div>
                        <div className="text-[0.9rem] text-[#7f8ea4]">Spread</div>
                        <div className="mt-1 text-[1.45rem] font-semibold tracking-tight text-white">
                          0.6 pips
                        </div>
                      </div>
                      <div>
                        <div className="text-[0.9rem] text-[#7f8ea4]">Volume</div>
                        <div className="mt-1 text-[1.45rem] font-semibold tracking-tight text-white">
                          1.2M
                        </div>
                      </div>
                      <div>
                        <div className="text-[0.9rem] text-[#7f8ea4]">High</div>
                        <div className="mt-1 text-[1.45rem] font-semibold tracking-tight text-white">
                          1.0892
                        </div>
                      </div>
                      <div>
                        <div className="text-[0.9rem] text-[#7f8ea4]">Low</div>
                        <div className="mt-1 text-[1.45rem] font-semibold tracking-tight text-white">
                          1.0843
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[22px] border border-white/7 bg-[#171a22] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.24)]">
                  <h3 className="text-[1.7rem] font-semibold text-white">
                    Deep Performance Insights
                  </h3>
                  <p className="mt-4 max-w-[620px] text-[1rem] leading-8 text-[#7f8ea4]">
                    Measure every trade with precision. Dive into win rates,
                    returns, and portfolio trends with tools designed for serious
                    traders.
                  </p>

                  <div className="mt-6 space-y-3.5">
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div className="rounded-[16px] bg-[#20242e] p-4">
                        <div className="text-[0.9rem] text-[#7f8ea4]">Win Rate</div>
                        <div className="mt-2 text-[1.9rem] font-semibold tracking-tight text-white">
                          74%
                        </div>
                      </div>

                      <div className="rounded-[16px] bg-[#20242e] p-4">
                        <div className="text-[0.9rem] text-[#7f8ea4]">Avg Return</div>
                        <div className="mt-2 text-[1.9rem] font-semibold tracking-tight text-[#ffc515]">
                          +18%
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[16px] bg-[#20242e] p-4">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[0.9rem] text-[#7f8ea4]">
                          Portfolio Growth
                        </span>
                        <span className="text-[1.08rem] font-semibold text-[#ffc515]">
                          +24.7%
                        </span>
                      </div>

                      <div className="mt-4 h-3.5 rounded-full bg-[#2a2e38]">
                        <div className="h-full w-4/5 rounded-full bg-[#ffc515]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="border-b border-white/6 px-5 py-20 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-[1280px]">
              <div className="mx-auto max-w-[760px] text-center">
                <h2 className="text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">
                  The Exness Advantage
                </h2>
                <p className="mx-auto mt-5 max-w-[760px] text-[1rem] leading-8 text-[#7f8ea4]">
                  We built Exness from the ground up for traders who demand speed,
                  transparency, and reliability no compromises.
                </p>
              </div>

              <div className="mt-12 grid gap-5 xl:grid-cols-4">
                {advantages.map((item) => {
                  const Icon = item.icon;

                  return (
                    <article
                      key={item.title}
                      className="rounded-[22px] border border-white/7 bg-[#171a22] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2f2a1a] text-[#ffc515]">
                        <Icon className="h-5 w-5" />
                      </div>

                      <h3 className="mt-6 text-[1.6rem] font-semibold tracking-tight text-white">
                        {item.title}
                      </h3>

                      <p className="mt-4 text-[0.98rem] leading-8 text-[#7f8ea4]">
                        {item.copy}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        <footer className="px-5 py-6 sm:px-8 lg:px-10">
          <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-5 text-[0.94rem] text-[#7f8ea4] lg:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffc515] text-xs font-bold text-[#0f1218]">
                E
              </div>
              <span className="font-semibold text-white">Exness</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-8">
              <a href="#" className="transition-colors hover:text-white">
                Terms
              </a>
              <a href="#" className="transition-colors hover:text-white">
                Privacy
              </a>
              <a href="#" className="transition-colors hover:text-white">
                Support
              </a>
            </div>

            <div className="text-center lg:text-right">
              © 2026 Exness. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
