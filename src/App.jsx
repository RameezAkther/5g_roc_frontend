import { Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import NetworkGraph from "./components/NetworkGraph";
import NodeDashboard from "./components/NodeDashboard";
import ResourcesPanel from "./components/ResourcesPanel";
import Profile from "./pages/Profile";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import ChatPage from "./pages/ChatPage";

export default function App() {
  const [isAuth, setIsAuth] = useState(!!localStorage.getItem("token"));
  const [activeView, setActiveView] = useState("Home");
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex">
      <Sidebar
        active={activeView}
        onChange={setActiveView}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((p) => !p)}
        isAuth={isAuth}
      />

      <div
        className={`flex-1 p-6 transition-all duration-300 ${
          sidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        <Routes>
          {/* PUBLIC */}
          <Route path="/" element={<Home isAuth={isAuth} />} />
          <Route path="/login" element={<Login setIsAuth={setIsAuth} />} />
          <Route path="/register" element={<Register />} />

          {/* DASHBOARD (protected) */}
          <Route
            path="/dashboard"
            element={
              isAuth ? (
                <>
                  {activeView === "Home" && <Home isAuth={isAuth} />}

                  {activeView === "Graph View" && (
                    <>
                      {!selectedNode && (
                        <NetworkGraph
                          onSelectNode={(city, node) => {
                            setSelectedCity(city);
                            setSelectedNode(node);
                          }}
                        />
                      )}

                      {selectedCity && selectedNode && (
                        <NodeDashboard
                          city={selectedCity}
                          node={selectedNode}
                          onBack={() => setSelectedNode(null)}
                        />
                      )}
                    </>
                  )}

                  {activeView === "Chat" && isAuth && <ChatPage />}

                  {activeView === "Resources" && isAuth && <ResourcesPanel />}

                  {activeView === "Profile" && <Profile setIsAuth={setIsAuth} />}
                </>
              ) : (
                <Navigate to="/" />
              )
            }
          />

          {/* DEFAULT */}
          <Route path="*" element={<Navigate to="/" />} />
          
        </Routes>
      </div>
    </div>
  );
}
