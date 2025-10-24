import { useNavigate } from "react-router-dom";
import { submitsignin } from "../api/trade";
import { useEffect, useState } from "react";

export default function Signin() {
  const [error, setError] = useState("");
  const [submitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "auto";
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, [navigate]);

  const handlesubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSubmitted(true);
    setIsLoading(true);
    e.preventDefault();
    const formdata = new FormData(e.currentTarget);
    const email = formdata.get("mail");
    const pass = formdata.get("pass");

    if (!email || !pass) {
      setIsLoading(false);
      setIsSubmitted(false);
      return;
    }

    const data = await submitsignin(email as string, pass as string);

    if (data.token) {
      localStorage.setItem("token", data.token);
      navigate("/trading");
      setIsSubmitted(false);
      setIsLoading(false);
    } else {
      setIsSubmitted(false);
      setIsLoading(false);
      setError(data.message);
    }
  };

  const handleclick = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userID");
    navigate("/signup");
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0f1218] text-[#f3f5f7]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,197,21,0.08),transparent_22%),radial-gradient(circle_at_82%_18%,rgba(255,197,21,0.04),transparent_18%),linear-gradient(180deg,#0f1218_0%,#0f1218_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:44px_44px] opacity-35" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[470px] rounded-[26px] theme-card p-8 sm:p-10">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ffc515] text-lg font-bold text-[#0f1218]">
              E
            </div>
            <h1 className="mt-5 text-[2.2rem] font-semibold tracking-[-0.04em] text-white">
              Sign in
            </h1>
            <p className="mt-3 text-[0.98rem] leading-8 text-[#8d9ab0]">
              Sign in to return to the Exness trading desk and continue where you
              left off.
            </p>
          </div>

          <div className="mt-8">
            <form onSubmit={handlesubmit} className="space-y-4">
              <div className="relative">
                <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8d9ab0]">
                  @
                </div>
                <input
                  type="email"
                  name="mail"
                  placeholder="Email address"
                  className="theme-input w-full rounded-2xl py-3.5 pl-11 pr-4 text-[0.98rem] transition-colors"
                />
              </div>

              <div className="relative">
                <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8d9ab0]">
                  🔒
                </div>
                <input
                  type="password"
                  name="pass"
                  placeholder="Password"
                  className="theme-input w-full rounded-2xl py-3.5 pl-11 pr-4 text-[0.98rem] transition-colors"
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-center text-sm text-red-400">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitted}
                className="flex w-full items-center justify-center rounded-2xl bg-[#ffc515] px-6 py-3.5 text-[1rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#ffcf37] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <div className="flex items-center gap-3">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#0f1218]/20 border-b-[#0f1218]" />
                    Signing in...
                  </div>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-[#8d9ab0]">
                Need a new account?{" "}
                <button
                  onClick={handleclick}
                  className="font-medium text-white transition-colors hover:text-[#ffc515]"
                >
                  Sign up
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
