import { Link } from "react-router-dom";

export default function Home({ isAuth = false }) {
  return (
    <div className="w-full h-screen bg-gradient-to-br from-cyan-50 to-white flex items-center">
      <div className="w-full px-10 md:px-24 grid grid-cols-1 md:grid-cols-2 items-center gap-14">
        
        {/* ✅ LEFT CONTENT */}
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-cyan-700 mb-6 leading-tight">
            5G Network Operations Center
          </h1>

          <p className="text-gray-600 text-lg mb-8 leading-relaxed">
            Visualize real-time 5G tower performance, detect anomalies with AI,
            and explore intelligent insights across multiple cities with
            explainable analytics.
          </p>

          {!isAuth ? (
            <div className="flex gap-5">
              <Link
                to="/login"
                className="px-7 py-3 rounded-lg bg-cyan-600 text-white hover:bg-cyan-700 transition"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="px-7 py-3 rounded-lg border border-cyan-600 text-cyan-600 hover:bg-cyan-50 transition"
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="text-gray-500 mt-4">
              Welcome back — Explore the dashboard using the sidebar.
            </div>
          )}
        </div>

        <div className="hidden md:block">
          <img
            src="/5g_illustration.jpg"
            alt="5G Dashboard"
            className="w-full max-w-xl mx-auto drop-shadow-xl"
          />
        </div>
      </div>
    </div>
  );
}
