import React, { useState, useEffect, useRef } from "react";
import axios from "axios"; // 
import "./Anasayfa.css";
import TahminMotoru from "./TahminMotoru"; 
import { useNavigate } from "react-router-dom";


const Anasayfa = () => {
  
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [insights] = useState([
    {
      id: 1,
      text: "Yeni trend: Minimalist ürün görselleri",
      type: "trend",
      time: "2 dk önce",
    },
    {
      id: 2,
      text: "3 üründe stok kritik seviyede",
      type: "warning",
      time: "5 dk önce",
    },
    {
      id: 3,
      text: "Hafta sonu kampanyası önerisi",
      type: "info",
      time: "12 dk önce",
    },
  ]);
  const [chatMessages, setChatMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const terminalRef = useRef(null);
  const fileInputRef = useRef(null);

  // Mouse tracking for parallax
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // BACKEND BAĞLANTISI: Gerçek Verileri Çek
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        // 1. Python Backend'den verileri iste
        const response = await axios.get("http://127.0.0.1:8000/dashboard");

        // 2. Gelen sayısal verileri (KPI) güncelle
        if (response.data.kpi_data) {
          setKpiData(response.data.kpi_data);
        }

        // 3. Gelen sistem loglarını terminale yaz
        if (response.data.system_logs) {
          const backendLogs = response.data.system_logs.map((text, i) => ({
            id: Date.now() + i,
            text: text,
            timestamp: new Date().toLocaleTimeString("tr-TR"),
          }));
          setTerminalLogs(backendLogs);
        }
      } catch (error) {
        console.error("Dashboard verisi çekilemedi:", error);
        // Hata durumunda terminale kırmızı uyarı düş
        setTerminalLogs((prev) => [
          ...prev,
          {
            id: Date.now(),
            text: "❌ Backend bağlantı hatası! Sunucu açık mı?",
            timestamp: new Date().toLocaleTimeString("tr-TR"),
          },
        ]);
      }
    };

    fetchDashboard();
  }, []);
  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLogs]);

const handleImageUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  // 1. Log Başlat
  addLog(`📂 Dosya Seçildi: ${file.name}`);

  // Resim Önizleme
  const reader = new FileReader();
  reader.onload = (event) => setUploadedImage(event.target.result);
  reader.readAsDataURL(file);

  setIsAnalyzing(true);
  setAnalysisResult(null);

  // 2. Analiz Logları (Model İsmini Güncelledik)
  addLog("⚡ Görüntü taranıyor...");
  addLog("🧠 ResNet-50 Sinir Ağı başlatıldı...");
  addLog("⏳ Nesne tespiti yapılıyor (Min. 3sn)...");

  const formData = new FormData();
  formData.append("file", file);

  try {
    const [res, _] = await Promise.all([
      // Gerçek Backend İsteği
      axios.post("http://127.0.0.1:8000/analyze-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
      // Lazer animasyonu için 3 saniye bekleme
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);

    // --- BURASI KRİTİK: Backend verisini zenginleştiriyoruz ---
    // Backend sadece kategori ve güven veriyor.
    // Arayüzün dolması için Fiyat ve Trendi burada türetiyoruz.
    const confidence = res.data.confidence;
    const enhancedResult = {
      ...res.data,
      // Güven skoruna göre dinamik fiyat tahmini (Örn: %90 güven -> ₺1350)
      priceEstimate: `₺${Math.floor(confidence * 15 + 100)}`,
      // Güven skoruna göre trend puanı (Örn: %90 -> 9/10)
      trendScore: Math.min(Math.ceil(confidence / 10), 10),
      competitorCount: Math.floor(Math.random() * 10) + 2, // 2-12 arası rakip
    };

    setAnalysisResult(enhancedResult);

    addLog("✅ Analiz tamamlandı.");
    addLog(`🧠 Tespit: ${res.data.category}`);
    addLog(`📊 Güven Skoru: %${res.data.confidence}`);
  } catch (err) {
    console.error("Hata:", err);
    addLog("❌ HATA: Analiz başarısız oldu.");
    alert("Sunucu hatası veya bağlantı yok.");
  } finally {
    setIsAnalyzing(false);
  }
};

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const message = e.target.message.value;
    if (message.trim()) {
      setChatMessages((prev) => [...prev, { type: "user", text: message }]);
      e.target.message.value = "";
      setIsTyping(true);

      setTimeout(() => {
        setIsTyping(false);
        const responses = [
          "Derin öğrenme modelime göre, bu ürün kategorisinde %23 büyüme potansiyeli var.",
          "Görsel analiz sonucu: Ürününüzün renk uyumu mükemmel, ancak aydınlatma iyileştirilebilir.",
          "LSTM tahminlerime göre önümüzdeki hafta satışlarınızda artış bekleniyor.",
          "Rakip analizi tamamlandı. Fiyatınız pazar ortalamasının altında, avantajlısınız.",
        ];
        setChatMessages((prev) => [
          ...prev,
          {
            type: "ai",
            text: responses[Math.floor(Math.random() * responses.length)],
          },
        ]);
      }, 2000);
    }
  };

  // ❌ SİL: const kpiData = [ { label: "Günlük Satış"... } ... ];

  // ✅ EKLE:
  const [kpiData, setKpiData] = useState([]); // Başlangıçta boş, Python'dan dolacak

  const menuItems = [
    { id: "dashboard", icon: "🏠", label: "Komuta Merkezi" },
    { id: "products", icon: "📦", label: "Ürün Analizi" },
    { id: "vision", icon: "👁️", label: "Görsel AI" },
    { id: "forecast", icon: "🔮", label: "Tahmin Motoru" },
    { id: "competitors", icon: "🕵️", label: "Rakip İstihbarat" },
    { id: "customers", icon: "❤️", label: "Müşteri Nabzı" },
    { id: "content", icon: "✨", label: "İçerik Atölyesi" },
    { id: "settings", icon: "⚙️", label: "Sistem" },
  ];

  const quickActions = [
    { icon: "📸", label: "Görsel Analiz", desc: "Fotoğraf yükle & analiz et" },
    { icon: "🎯", label: "Fiyat Optimize", desc: "AI fiyat önerisi" },
    { icon: "📝", label: "Açıklama Yaz", desc: "Otomatik içerik" },
    { icon: "🔍", label: "SEO Analiz", desc: "Anahtar kelime öneri" },
  ];
  // Helper: Terminale Log Ekleme
  const addLog = (text) => {
    setTerminalLogs((prev) => [
      ...prev,
      {
        id: Date.now(),
        text,
        timestamp: new Date().toLocaleTimeString("tr-TR"),
      },
    ]);
  };

  return (
    <div className="ai-command-center">
      {/* Dynamic Background */}
      <div className="dynamic-bg">
        <div
          className="gradient-orb orb-1"
          style={{
            transform: `translate(${mousePosition.x * 0.02}px, ${mousePosition.y * 0.02}px)`,
          }}
        ></div>
        <div
          className="gradient-orb orb-2"
          style={{
            transform: `translate(${-mousePosition.x * 0.015}px, ${-mousePosition.y * 0.015}px)`,
          }}
        ></div>
        <div
          className="gradient-orb orb-3"
          style={{
            transform: `translate(${mousePosition.x * 0.01}px, ${-mousePosition.y * 0.01}px)`,
          }}
        ></div>
        <div className="grid-overlay"></div>
      </div>

      {/* Floating Menu Button */}
      <button
        className={`menu-toggle ${menuOpen ? "active" : ""}`}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span className="menu-line"></span>
        <span className="menu-line"></span>
        <span className="menu-line"></span>
      </button>

      {/* Slide Menu */}
      <nav className={`slide-menu ${menuOpen ? "open" : ""}`}>
        <div className="menu-header">
          <div className="menu-logo">
            <div className="logo-pulse"></div>
            <span>ShopGenius AI</span>
          </div>
          <p className="menu-subtitle">Derin Öğrenme Kontrol Merkezi</p>
        </div>

        <div className="menu-items">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`menu-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => {
                // 1. TAHMİN MOTORU YÖNLENDİRMESİ
                if (item.id === "forecast") {
                  navigate("/analiz"); // App.jsx'te '/analiz' tanımlamıştık
                }
                // ⭐ 2. RAKİP ANALİZİ YÖNLENDİRMESİ (YENİ EKLENEN KISIM)
                else if (item.id === "competitors") {
                  navigate("/rakip-analizi");
                }
                // 3. DİĞERLERİ (Henüz sayfası olmayanlar)
                else {
                  setActiveTab(item.id);
                }
                setMenuOpen(false);
              }}
            >
              <span className="item-icon">{item.icon}</span>
              <span className="item-label">{item.label}</span>
              {activeTab === item.id && (
                <div className="active-indicator"></div>
              )}
            </button>
          ))}
        </div>

        <div className="menu-footer">
          <div className="system-status">
            <span className="status-dot online"></span>
            <span>Tüm sistemler aktif</span>
          </div>
          <div className="version">v2.4.0 Deep Learning</div>
        </div>
      </nav>

      {/* Overlay */}
      {menuOpen && (
        <div className="menu-overlay" onClick={() => setMenuOpen(false)}></div>
      )}

      {/* Main Header */}
      <header className="main-header">
        <div className="header-content">
          <div className="page-title">
            <h1>Komuta Merkezi</h1>
            <span className="breadcrumb">AI Dashboard / Genel Bakış</span>
          </div>

          <div className="header-actions">
            <div className="search-box">
              <input type="text" placeholder="AI'ya soru sor..." />
              <button className="search-btn">→</button>
            </div>

            <div className="user-profile">
              <div className="profile-info">
                <span className="profile-name">Ahmet Yılmaz</span>
                <span className="profile-store">TechStore Pro</span>
              </div>
              <div className="profile-avatar">AY</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === "forecast" && (
          <TahminMotoru onBack={() => setActiveTab("dashboard")} />
        )}
        {/* Welcome Section */}
        <section className="section welcome-section">
          <div className="welcome-card">
            <div className="welcome-text">
              <h2>Merhaba Ahmet! 🤖</h2>
              <p>
                Bugün için derin öğrenme modellerim 847 veri noktası analiz
                etti. İşte öne çıkanlar:
              </p>
            </div>
            <div className="welcome-stats">
              <div className="stat-pill">
                <span className="pill-icon">📈</span>
                <span>
                  Satış tahmini: <strong>+15%</strong>
                </span>
              </div>
              <div className="stat-pill warning">
                <span className="pill-icon">⚠️</span>
                <span>3 ürün stok riski</span>
              </div>
              <div className="stat-pill success">
                <span className="pill-icon">🎯</span>
                <span>Trend: Akıllı saatler</span>
              </div>
            </div>
          </div>
        </section>

        {/* KPI Grid */}
        <section className="section kpi-section">
          <div className="section-header">
            <h3>Canlı Metrikler</h3>
            <span className="live-badge">
              <span className="pulse"></span>
              Gerçek Zamanlı
            </span>
          </div>
          <div className="kpi-grid">
            {kpiData.map((kpi, index) => (
              <div
                key={index}
                className="kpi-card"
                style={{ "--accent-color": kpi.color }}
              >
                <div className="kpi-shine"></div>
                <div
                  className="kpi-icon-wrapper"
                  style={{
                    background: `linear-gradient(135deg, ${kpi.color}20, ${kpi.color}40)`,
                  }}
                >
                  <span className="kpi-icon">{kpi.icon}</span>
                </div>
                <div className="kpi-details">
                  <span className="kpi-label">{kpi.label}</span>
                  <span className="kpi-value" style={{ color: kpi.color }}>
                    {kpi.value}
                  </span>
                  <span className="kpi-change">{kpi.change}</span>
                </div>
                <div className="kpi-chart">
                  <svg viewBox="0 0 100 30" className="sparkline">
                    <path
                      d={`M0,${30 - Math.random() * 20} Q25,${30 - Math.random() * 20} 50,${30 - Math.random() * 20} T100,${30 - Math.random() * 20}`}
                      fill="none"
                      stroke={kpi.color}
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Two Column Layout */}
        <div className="two-column">
          {/* Left: Neural Terminal & Image Analysis */}
          <div className="column-left">
            {/* Image Upload & Analysis */}
            <section className="section vision-section">
              <div className="section-header">
                <h3>👁️ Görsel AI Analizi</h3>
                {/* BURAYI GÜNCELLE: */}
                <span className="model-tag">ResNet-50 (ImageNet)</span>
              </div>

              <div className="upload-area">
                {!uploadedImage ? (
                  <div
                    className="upload-placeholder"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="upload-icon">📸</div>
                    <p>Ürün fotoğrafı yükleyin</p>
                    <span>veya sürükleyip bırakın</span>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      hidden
                    />
                  </div>
                ) : (
                  <div className="analysis-result">
                    <div className="uploaded-image">
                      <img src={uploadedImage} alt="Analyzed" />
                      {isAnalyzing && (
                        <div className="analyzing-overlay">
                          <div className="analysis-spinner">
                            <div className="spinner-ring"></div>
                            <div className="spinner-ring"></div>
                            <div className="spinner-ring"></div>
                          </div>
                          <p>Derin öğrenme analizi yapılıyor...</p>
                        </div>
                      )}
                    </div>

                    {analysisResult && (
                      <div className="result-panel">
                        <div className="result-header">
                          <span className="confidence-badge">
                            Güven: %{analysisResult.confidence}
                          </span>
                          <span className="category-tag">
                            {analysisResult.category}
                          </span>
                        </div>

                        <div className="result-features">
                          {analysisResult.features.map((feature, idx) => (
                            <span key={idx} className="feature-tag">
                              ✓ {feature}
                            </span>
                          ))}
                        </div>

                        <div className="result-metrics">
                          <div className="metric">
                            <span className="metric-label">Fiyat Tahmini</span>
                            <span className="metric-value">
                              {analysisResult.priceEstimate}
                            </span>
                          </div>
                          <div className="metric">
                            <span className="metric-label">Trend Skoru</span>
                            <span className="metric-value">
                              {analysisResult.trendScore}/10
                            </span>
                          </div>
                          <div className="metric">
                            <span className="metric-label">Rakip Sayısı</span>
                            <span className="metric-value">
                              {analysisResult.competitorCount}
                            </span>
                          </div>
                        </div>

                        <div className="ai-recommendation">
                          <span className="rec-icon">💡</span>
                          <p>{analysisResult.recommendation}</p>
                        </div>

                        <button
                          className="reset-btn"
                          onClick={() => {
                            setUploadedImage(null);
                            setAnalysisResult(null);
                          }}
                        >
                          Yeni Analiz
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Neural Terminal */}
            <section className="section terminal-section">
              <div className="section-header">
                <h3>⚡ Neural Terminal</h3>
                <div className="terminal-tabs">
                  <span className="tab active">Logs</span>
                  <span className="tab">Metrics</span>
                  <span className="tab">Weights</span>
                </div>
              </div>
              <div className="terminal-window" ref={terminalRef}>
                {terminalLogs.map((log) => (
                  <div key={log.id} className="log-entry">
                    <span className="log-time">{log.timestamp}</span>
                    <span className="log-text">{log.text}</span>
                  </div>
                ))}
                <div className="terminal-cursor">▊</div>
              </div>
            </section>
          </div>

          {/* Right: Quick Actions & Insights */}
          <div className="column-right">
            {/* Quick Actions */}
            <section className="section actions-section">
              <div className="section-header">
                <h3>🚀 Hızlı AI Aksiyonları</h3>
              </div>
              <div className="actions-list">
                {quickActions.map((action, index) => (
                  <button key={index} className="action-card">
                    <div className="action-icon-box">{action.icon}</div>
                    <div className="action-info">
                      <span className="action-title">{action.label}</span>
                      <span className="action-desc">{action.desc}</span>
                    </div>
                    <div className="action-arrow">→</div>
                  </button>
                ))}
              </div>
            </section>

            {/* AI Insights Feed */}
            <section className="section insights-section">
              <div className="section-header">
                <h3>💡 AI Insights</h3>
                <button className="refresh-btn">↻</button>
              </div>
              <div className="insights-list">
                {insights.map((insight) => (
                  <div
                    key={insight.id}
                    className={`insight-item ${insight.type}`}
                  >
                    <div className="insight-icon">
                      {insight.type === "trend" && "📈"}
                      {insight.type === "warning" && "⚠️"}
                      {insight.type === "info" && "💡"}
                    </div>
                    <div className="insight-content">
                      <p>{insight.text}</p>
                      <span className="insight-time">{insight.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Deep Learning Stats */}
            <section className="section dl-stats-section">
              <div className="section-header">
                <h3>🧠 Model Performansı</h3>
              </div>
              <div className="dl-metrics">
                <div className="dl-metric">
                  <div
                    className="metric-circle"
                    style={{ "--progress": "94.7" }}
                  >
                    <svg viewBox="0 0 36 36">
                      <path
                        className="circle-bg"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="circle-progress"
                        strokeDasharray="94.7, 100"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="metric-value">94.7%</div>
                  </div>
                  <span className="metric-label">Doğruluk</span>
                </div>

                <div className="dl-metric">
                  <div
                    className="metric-circle"
                    style={{ "--progress": "2.3" }}
                  >
                    <svg viewBox="0 0 36 36">
                      <path
                        className="circle-bg"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="circle-progress loss"
                        strokeDasharray="97.7, 100"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="metric-value">0.023</div>
                  </div>
                  <span className="metric-label">Loss</span>
                </div>

                <div className="dl-metric">
                  <div className="metric-circle" style={{ "--progress": "85" }}>
                    <svg viewBox="0 0 36 36">
                      <path
                        className="circle-bg"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="circle-progress f1"
                        strokeDasharray="85, 100"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="metric-value">0.85</div>
                  </div>
                  <span className="metric-label">F1 Score</span>
                </div>
              </div>
            </section>
          </div>
        </div>
        {/* Cross-Sell Panel */}
        <section className="panel cross-sell-panel">
          <div className="panel-header">
            <span className="panel-icon">🔗</span>
            <h3>Cross-Sell Önerileri</h3>
          </div>
          <div className="cross-sell-content">
            <div className="embedding-viz">
              <div className="node central-node">🎯</div>
              <div className="node orbit-node node-1">📱</div>
              <div className="node orbit-node node-2">🎧</div>
              <div className="node orbit-node node-3">⌚</div>
              <div className="connection conn-1"></div>
              <div className="connection conn-2"></div>
              <div className="connection conn-3"></div>
            </div>
            <div className="recommendation-list">
              <div className="rec-item">
                <span className="rec-product">Telefon Kılıfı</span>
                <span className="rec-score">%85 eşleşme</span>
              </div>
              <div className="rec-item">
                <span className="rec-product">Ekran Koruyucu</span>
                <span className="rec-score">%78 eşleşme</span>
              </div>
              <div className="rec-item">
                <span className="rec-product">Şarj Aleti</span>
                <span className="rec-score">%72 eşleşme</span>
              </div>
            </div>
          </div>
        </section>

        {/* Forecast Section */}
        <section className="section forecast-section">
          <div className="section-header">
            <h3>🔮 Satış Tahmini</h3>
            <div className="forecast-legend">
              <span>
                <span className="dot actual"></span>Gerçek
              </span>
              <span>
                <span className="dot predicted"></span>AI Tahmini
              </span>
            </div>
          </div>
          <div className="forecast-chart">
            <div className="chart-y-axis">
              <span>80k</span>
              <span>60k</span>
              <span>40k</span>
              <span>20k</span>
              <span>0</span>
            </div>
            <div className="chart-bars">
              {[
                { day: "Pzt", actual: 45, predicted: 48 },
                { day: "Sal", actual: 52, predicted: 55 },
                { day: "Çar", actual: 48, predicted: 50 },
                { day: "Per", actual: 61, predicted: 58 },
                { day: "Cum", actual: 68, predicted: 72 },
                { day: "Cmt", actual: null, predicted: 75 },
                { day: "Paz", actual: null, predicted: 71 },
              ].map((d, i) => (
                <div key={i} className="chart-bar-group">
                  <div className="bar-stack">
                    {d.actual && (
                      <div
                        className="bar actual"
                        style={{ height: `${d.actual}%` }}
                      >
                        <div className="bar-tooltip">₦{d.actual}k</div>
                      </div>
                    )}
                    <div
                      className={`bar predicted ${!d.actual ? "future" : ""}`}
                      style={{ height: `${d.predicted}%` }}
                    >
                      <div className="bar-tooltip">₦{d.predicted}k</div>
                    </div>
                  </div>
                  <span className="bar-label">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* AI Chat Widget - Bottom Right */}
      <div className={`chat-widget-container ${chatOpen ? "open" : ""}`}>
        <button className="chat-fab" onClick={() => setChatOpen(!chatOpen)}>
          {chatOpen ? "✕" : "🤖"}
          {!chatOpen && <span className="fab-badge">1</span>}
        </button>

        {chatOpen && (
          <div className="chat-panel">
            <div className="chat-header">
              <div className="chat-ai-info">
                <div className="ai-avatar">🧠</div>
                <div>
                  <h4>ShopGenius AI</h4>
                  <span className="ai-status">
                    <span className="status-pulse"></span>
                    Çevrimiçi - GPT-4 Turbo
                  </span>
                </div>
              </div>
              <button
                className="minimize-btn"
                onClick={() => setChatOpen(false)}
              >
                −
              </button>
            </div>

            <div className="chat-messages">
              {chatMessages.length === 0 && (
                <div className="chat-suggestions">
                  <p>Merhaba! Size nasıl yardımcı olabilirim?</p>
                  <div className="suggestion-chips">
                    <button
                      onClick={() => {
                        setChatMessages([
                          { type: "user", text: "Satışlarımı analiz et" },
                        ]);
                        setIsTyping(true);
                        setTimeout(() => {
                          setIsTyping(false);
                          setChatMessages((prev) => [
                            ...prev,
                            {
                              type: "ai",
                              text: "Son 30 günde satışlarınız %12 arttı. En çok satan kategori: Elektronik. Öneri: Stok seviyelerini %20 artırın.",
                            },
                          ]);
                        }, 1500);
                      }}
                    >
                      📊 Satış analizi
                    </button>
                    <button>Fiyat önerisi</button>
                    <button>Trend tahmini</button>
                  </div>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`message ${msg.type}`}>
                  <div className="message-content">{msg.text}</div>
                </div>
              ))}
              {isTyping && (
                <div className="message ai typing">
                  <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleChatSubmit} className="chat-input-area">
              <input
                type="text"
                name="message"
                placeholder="Mesajınızı yazın..."
                autoComplete="off"
              />
              <button type="submit">➤</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};;;;

export default Anasayfa;
