
import { useState } from "react";

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen flex bg-slate-50">

      {/* Left Section */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-blue-950 text-white flex-col justify-between p-14 overflow-hidden">

        <div className="absolute -top-32 -left-32 w-96 h-96 bg-orange-500 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full opacity-20 blur-3xl"></div>

        <div className="relative z-10">
          <h1 className="text-3xl font-bold tracking-tight">
            Tool<span className="text-orange-500">Share.</span>
          </h1>
        </div>

        <div className="relative z-10 max-w-lg">

          <h2 className="text-5xl font-bold leading-tight mb-6">
           Ghadi nkteb chi7aja
            <span className="text-orange-400"> et chi7aja okhra.</span>
          </h2>

          <p className="text-blue-200 text-lg leading-relaxed">
            Gérer les machines
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-sm text-blue-300">
          <div className="w-2 h-2 rounded-full bg-orange-400"></div>
        </div>
      </div>

      {/* Right Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">

        <div className="w-full max-w-md">

          <div className="lg:hidden mb-12">
            <h1 className="text-3xl font-bold text-blue-950">
              Tool<span className="text-orange-500">Share.</span>
            </h1>
          </div>

          <div className="mb-10">
            <p className="text-orange-500 font-semibold text-sm uppercase tracking-widest mb-3">
            
            </p>

            <h2 className="text-4xl font-bold text-slate-900 mb-3">
             
            </h2>

            <p className="text-slate-500">
              Enter your credentials to access your workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email address
              </label>

              <input
                type="email"
                placeholder="name@example.com"
                required
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-white outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-semibold text-slate-700">
                  Password
                </label>

                <a href="#" className="text-sm font-semibold text-blue-700 hover:text-orange-500">
                  Forgot password?
                </a>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-white outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-500 hover:text-blue-700"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="w-4 h-4 accent-blue-700"
              />
              <label htmlFor="remember" className="text-sm text-slate-600">
                Remember me
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-blue-950 text-white font-semibold hover:bg-orange-500 transition duration-300 shadow-lg shadow-blue-950/10"
            >
              Sign In →
            </button>

          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-slate-50 px-4 text-sm text-slate-400">
                Secure access
              </span>
            </div>
          </div>

          <p className="text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <a href="/register" className="font-bold text-blue-800 hover:text-orange-500">
              Create an account
            </a>
          </p>

          <p className="text-center text-xs text-slate-400 mt-12">
            © 2026 ToolShare. All rights reserved.
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
