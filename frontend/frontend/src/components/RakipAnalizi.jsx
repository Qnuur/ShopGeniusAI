import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import MatrixBackground from "./MatrixBackground";
import "./RakipAnalizi.css"; // CSS dosyasını birazdan oluşturacağız

const RakipAnalizi = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("fiyat");

  // Mock Veriler
  const fiyatData = [
    { name: "iPhone_15", Bizim: 48000, Rakip_A: 48500, Rakip_B: 47900 },
    { name: "Dyson_V15", Bizim: 22000, Rakip_A: 23000, Rakip_B: 21500 },
    { name: "Samsung_S24", Bizim: 39000, Rakip_A: 39500, Rakip_B: 38900 },
    { name: "PS5_Console", Bizim: 26000, Rakip_A: 27500, Rakip_B: 25800 },
  ];

  const trendData = [
    { time: "T-6", Bizim: 48000, Pazar: 48200 },
    { time: "T-5", Bizim: 48000, Pazar: 48100 },
    { time: "T-4", Bizim: 47500, Pazar: 47800 },
    { time: "T-3", Bizim: 47500, Pazar: 47600 },
    { time: "T-2", Bizim: 47500, Pazar: 47500 },
    { time: "T-1", Bizim: 49000, Pazar: 48800 },
    { time: "NOW", Bizim: 49000, Pazar: 49200 },
  ];

  return (
    <div className="hacker-theme-wrapper">
      <MatrixBackground />
      <div className="crt-overlay"></div> {/* Eski monitör efekti */}
      <div className="terminal-container">
        {/* --- HEADER --- */}
        <header className="terminal-header">
          <div className="header-left">
            {/* ⭐ GERİ BUTONU ⭐ */}
            <button
              className="hack-btn back-btn"
              onClick={() => navigate("/anasayfa")}
            >
              [ &lt; SYSTEM_EXIT ]
            </button>
            <h1 className="glitch-text" data-text="RAKİP_İSTİHBARAT_V2">
              RAKİP_İSTİHBARAT_V2.exe
            </h1>
          </div>
          <div className="header-right">
            <div className="status-indicator">
              <span className="blink-dot"></span>
              <span>BAĞLANTI: GÜVENLİ (SSL/TLS)</span>
            </div>
          </div>
        </header>

        {/* --- MAIN GRID --- */}
        <div className="terminal-grid">
          {/* SOL PANEL: LOGLAR */}
          <aside className="terminal-card side-panel">
            <div className="card-top-bar">
              <span className="icon">📂</span> HEDEF_LİSTESİ
            </div>
            <div className="console-logs">
              <div className="log-entry active">
                <span className="time">[14:02:01]</span>
                <span className="cmd">PING target: Trendyol...</span>
                <span className="res success">SUCCESS (12ms)</span>
              </div>
              <div className="log-entry active">
                <span className="time">[14:02:05]</span>
                <span className="cmd">PING target: Amazon_TR...</span>
                <span className="res success">SUCCESS (24ms)</span>
              </div>
              <div className="log-entry warning">
                <span className="time">[14:03:10]</span>
                <span className="cmd">PING target: Hepsiburada...</span>
                <span className="res error">TIMEOUT</span>
              </div>
            </div>

            <div className="big-stat-box">
              <span className="label">FİYAT_AVANTAJI</span>
              <span className="value blink">%12.4</span>
            </div>
          </aside>

          {/* SAĞ PANEL: GRAFİKLER */}
          <section className="terminal-card main-panel">
            <div className="card-top-bar">
              <span className="icon">📊</span> VERİ_GÖRSELLEŞTİRME
            </div>

            <div className="tabs-area">
              <button
                className={`hack-tab ${activeTab === "fiyat" ? "active" : ""}`}
                onClick={() => setActiveTab("fiyat")}
              >
                /EXECUTE_FIYAT_KARSILASTIRMA
              </button>
              <button
                className={`hack-tab ${activeTab === "trend" ? "active" : ""}`}
                onClick={() => setActiveTab("trend")}
              >
                /EXECUTE_TREND_ANALIZI
              </button>
            </div>

            <div className="chart-display">
              <ResponsiveContainer width="100%" height="100%">
                {activeTab === "fiyat" ? (
                  <BarChart data={fiyatData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#003300"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#0F0", fontFamily: "monospace" }}
                      axisLine={{ stroke: "#0F0" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#0F0", fontFamily: "monospace" }}
                      axisLine={{ stroke: "#0F0" }}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(0, 255, 0, 0.1)" }}
                      contentStyle={{
                        backgroundColor: "#000",
                        border: "1px solid #0F0",
                        color: "#0F0",
                        fontFamily: "monospace",
                      }}
                    />
                    <Legend
                      wrapperStyle={{
                        fontFamily: "monospace",
                        paddingTop: "10px",
                      }}
                    />
                    <Bar
                      dataKey="Bizim"
                      fill="#0F0"
                      name="[LOCALHOST]"
                      radius={[2, 2, 0, 0]}
                      barSize={20}
                    />
                    <Bar
                      dataKey="Rakip_A"
                      fill="#005500"
                      name="[REMOTE_A]"
                      radius={[2, 2, 0, 0]}
                      barSize={20}
                    />
                    <Bar
                      dataKey="Rakip_B"
                      fill="#003300"
                      name="[REMOTE_B]"
                      radius={[2, 2, 0, 0]}
                      barSize={20}
                    />
                  </BarChart>
                ) : (
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient
                        id="matrixGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="5%" stopColor="#0F0" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0F0" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#003300"
                    />
                    <XAxis
                      dataKey="time"
                      tick={{ fill: "#0F0", fontFamily: "monospace" }}
                      axisLine={{ stroke: "#0F0" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#0F0", fontFamily: "monospace" }}
                      axisLine={{ stroke: "#0F0" }}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#000",
                        border: "1px solid #0F0",
                        color: "#0F0",
                        fontFamily: "monospace",
                      }}
                    />
                    <Legend
                      wrapperStyle={{
                        fontFamily: "monospace",
                        paddingTop: "10px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="Bizim"
                      stroke="#0F0"
                      fillOpacity={1}
                      fill="url(#matrixGrad)"
                      strokeWidth={2}
                      name="[BIZIM_VERI]"
                    />
                    <Area
                      type="monotone"
                      dataKey="Pazar"
                      stroke="#005500"
                      fill="transparent"
                      strokeDasharray="5 5"
                      strokeWidth={2}
                      name="[PAZAR_ORT]"
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default RakipAnalizi;
