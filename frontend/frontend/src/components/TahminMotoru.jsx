import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import "./TahminMotoru.css";

// ==================== CONFIG ====================
const API_URL = "http://localhost:8000";

const MODELS = [
  {
    id: "resnet50",
    name: "ResNet-50",
    desc: "Universal (Dengeli)",
    color: "#8b5cf6",
  },
  { id: "yolov8", name: "YOLOv8 Nano", desc: "Hızlı Tespit", color: "#3b82f6" },
  {
    id: "efficientnet",
    name: "EfficientNet-B7",
    desc: "Yüksek Hassasiyet",
    color: "#10b981",
  },
  {
    id: "mobilenet",
    name: "MobileNet-V3",
    desc: "Mobil Optimize",
    color: "#f59e0b",
  },
  {
    id: "vit",
    name: "Vision Transformer",
    desc: "Yeni Nesil AI",
    color: "#ec4899",
  },
];

const ZONE_COLORS = ["#10b981", "#3b82f6", "#f59e0b"];

// ==================== UI COMPONENTS ====================

const ErrorToast = ({ message, onClose }) => {
  if (!message) return null;
  return (
    <div className="error-toast" role="alert">
      <span className="error-icon">⚠️</span>
      <span className="error-message">{message}</span>
      <button className="error-close" onClick={onClose} aria-label="Kapat">
        ×
      </button>
    </div>
  );
};

const MetricCard = ({ value, label, color = "default", suffix = "" }) => {
  const colorClass = `metric-card--${color}`;
  return (
    <div className={`metric-card ${colorClass}`}>
      <div className="metric-card__value">
        {value}
        {suffix}
      </div>
      <div className="metric-card__label">{label}</div>
    </div>
  );
};

// ChartBox - SADECE data varsa chart render eder
const ChartBox = ({ title, children, hasData }) => {
  if (!hasData) {
    return (
      <div className="chart-box chart-box--empty">
        <small className="chart-box__title">{title}</small>
        <div className="loading-text">Veri Bekleniyor...</div>
      </div>
    );
  }

  return (
    <div className="chart-box">
      <small className="chart-box__title">{title}</small>
      {children}
    </div>
  );
};

// ==================== CUSTOM TOOLTIP ====================

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="custom-tooltip__label">{label || "Detaylar"}</p>
      {payload.map((entry, index) => (
        <div key={index} className="custom-tooltip__item">
          <span
            className="custom-tooltip__dot"
            style={{ backgroundColor: entry.color }}
          />
          <span className="custom-tooltip__name">{entry.name}:</span>
          <span className="custom-tooltip__value">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

// ==================== CHART COMPONENTS ====================

const PerformanceRadar = React.memo(({ data }) => {
  const chartData = useMemo(
    () => [
      { subject: "Precision", A: data?.precision ?? 0, fullMark: 100 },
      { subject: "Recall", A: data?.recall ?? 0, fullMark: 100 },
      { subject: "F1 Score", A: data?.f1 ?? 0, fullMark: 100 },
      { subject: "Accuracy", A: data?.accuracy ?? 0, fullMark: 100 },
      {
        subject: "Speed",
        A: Math.min(100, (1000 / Math.max(data?.latency ?? 1, 1)) * 15),
        fullMark: 100,
      },
    ],
    [data],
  );

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: "#64748b", fontSize: 10, fontWeight: "bold" }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 100]}
          tick={false}
          axisLine={false}
        />
        <Radar
          name="Model Skoru"
          dataKey="A"
          stroke="#8b5cf6"
          strokeWidth={3}
          fill="#8b5cf6"
          fillOpacity={0.4}
        />
        <Tooltip content={<CustomTooltip />} />
      </RadarChart>
    </ResponsiveContainer>
  );
});

const SalesForecastChart = React.memo(({ history = [], forecast = [] }) => {
  const data = useMemo(() => {
    const result = [];
    history.forEach((val, i) =>
      result.push({ name: `Gün-${history.length - i}`, Satış: val }),
    );
    forecast.forEach((val, i) =>
      result.push({ name: `Tahmin-${i + 1}`, Tahmin: val }),
    );
    return result;
  }, [history, forecast]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
      >
        <defs>
          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#f1f5f9"
        />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#94a3b8" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }}
        />
        <Area
          type="monotone"
          dataKey="Satış"
          stroke="#10b981"
          strokeWidth={3}
          fill="url(#colorSales)"
          animationDuration={1500}
        />
        <Area
          type="monotone"
          dataKey="Tahmin"
          stroke="#f59e0b"
          strokeWidth={3}
          strokeDasharray="5 5"
          fill="url(#colorForecast)"
          animationDuration={1500}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
});

const ZoneDistributionChart = React.memo(({ zones = {} }) => {
  const data = useMemo(
    () =>
      [
        {
          name: "Zone A (Hızlı)",
          value: zones["A (Hızlı)"] ?? zones["A"] ?? 0,
        },
        { name: "Zone B (Orta)", value: zones["B (Orta)"] ?? zones["B"] ?? 0 },
        {
          name: "Zone C (Yavaş)",
          value: zones["C (Yavaş)"] ?? zones["C"] ?? 0,
        },
      ].filter((d) => d.value > 0),
    [zones],
  );

  if (data.length === 0)
    return <div className="chart-empty">Bölge verisi bulunamadı</div>;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={40}
          outerRadius={70}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={ZONE_COLORS[index % ZONE_COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          layout="vertical"
          verticalAlign="middle"
          align="right"
          wrapperStyle={{ fontSize: "10px" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
});

const PriceComparisonChart = React.memo(({ price = 0 }) => {
  const data = useMemo(() => {
    const seed = price * 0.618033;
    const pseudoRandom = seed - Math.floor(seed);
    const factor = 1 + (pseudoRandom * 0.4 - 0.2);
    return [
      { name: "Bizim Fiyat", Fiyat: price, isOurPrice: true },
      {
        name: "Piyasa Ort.",
        Fiyat: Math.round(price * factor),
        isOurPrice: false,
      },
    ];
  }, [price]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 20, right: 30, left: -20, bottom: 5 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#f1f5f9"
        />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10, fill: "#64748b" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#64748b" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc" }} />
        <Bar dataKey="Fiyat" radius={[4, 4, 0, 0]} barSize={40}>
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.isOurPrice ? "#10b981" : "#94a3b8"}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
});

// ==================== MAIN COMPONENT ====================

const TahminMotoru = ({ onBack }) => {
  const navigate = useNavigate();

  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeModel, setActiveModel] = useState("resnet50");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [liveSensors, setLiveSensors] = useState({ temp: 22.0, hum: 50.0 });

  // Cleanup object URL
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Live sensors simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveSensors((p) => ({
        temp: +(p.temp + (Math.random() - 0.5)).toFixed(1),
        hum: +(p.hum + (Math.random() * 2 - 1)).toFixed(1),
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleImageChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        setError("Lütfen geçerli bir görsel dosyası seçin");
        return;
      }

      if (preview) URL.revokeObjectURL(preview);

      setSelectedImage(file);
      setPreview(URL.createObjectURL(file));
      setData(null);
      setError(null);
    },
    [preview],
  );

  const handleAnalyze = useCallback(async () => {
    if (!selectedImage) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", selectedImage);
    formData.append("model_type", activeModel);

    try {
      const res = await axios.post(`${API_URL}/analyze-image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 30000,
      });
      setData(res.data);
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Sunucu bağlantı hatası";
      setError(message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedImage, activeModel]);

  const handleBack = useCallback(() => {
    onBack ? onBack() : navigate("/anasayfa");
  }, [onBack, navigate]);

  const clearError = useCallback(() => setError(null), []);

  return (
    <div className="command-center">
      <ErrorToast message={error} onClose={clearError} />

      {/* Header */}
      <div className="top-bar">
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <button className="back-btn" onClick={handleBack}>
            ← Geri Dön
          </button>
          <div className="page-title">
            <h2>
              🛍️ ShopGenius AI
              <span className="page-title__subtitle">
                Enterprise Analiz Paneli
              </span>
            </h2>
          </div>
        </div>
        <div className="status-badge">
          <span className="pulse-dot" /> Sistem Aktif • v4.0 Ultimate
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Sol Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="pro-card">
            <div className="card-header">
              <span className="card-title">Model Seçimi</span>
            </div>
            <div className="model-list">
              {MODELS.map((m) => (
                <div
                  key={m.id}
                  className={`list-item ${activeModel === m.id ? "active" : ""}`}
                  onClick={() => setActiveModel(m.id)}
                  style={{ "--model-color": m.color }}
                >
                  <div style={{ fontWeight: "600" }}>{m.name}</div>
                  <div style={{ fontSize: "11px", color: "#94a3b8" }}>
                    {m.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pro-card">
            <div className="card-header">
              <span className="card-title">Görsel Yükle</span>
            </div>
            <div className={`scanner-area ${loading ? "scanning" : ""}`}>
              {preview ? (
                <>
                  <img
                    src={preview}
                    alt="Yüklenen ürün görseli"
                    className="preview-img"
                  />
                  {loading && <div className="scan-line" />}
                </>
              ) : (
                <div className="scanner-placeholder">
                  <span style={{ fontSize: "40px", display: "block" }}>📷</span>
                  <p>Görsel Seçiniz</p>
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
              <label
                className="pro-btn btn-outline"
                style={{ flex: 1, justifyContent: "center" }}
              >
                Seç
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageChange}
                />
              </label>
              <button
                className="pro-btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleAnalyze}
                disabled={loading || !selectedImage}
              >
                {loading ? "Analiz Ediliyor..." : "Başlat"}
              </button>
            </div>
          </div>
        </div>

        {/* Orta Panel */}
        <div className="pro-card" style={{ height: "100%" }}>
          <div
            className="card-header"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span className="card-title">AI Performans Metrikleri</span>
            {data && (
              <span className="model-badge">
                Model: {data.model_info?.name}
              </span>
            )}
          </div>

          {/* Metrikler - Optional chaining ile güvenli erişim */}
          <div
            className="metrics-grid"
            style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: "15px" }}
          >
            <MetricCard
              value={data?.metrics?.accuracy ?? 0}
              label="Accuracy"
              suffix="%"
            />
            <MetricCard
              value={data?.metrics?.f1 ?? 0}
              label="F1 Score"
              color="success"
            />
            <MetricCard
              value={data?.metrics?.precision ?? 0}
              label="Precision"
            />
            <MetricCard value={data?.metrics?.recall ?? 0} label="Recall" />
            <MetricCard
              value={data?.model_info?.latency ?? 0}
              label="Latency"
              suffix="ms"
            />
            <MetricCard
              value={data?.metrics?.mape ?? 0}
              label="MAPE"
              color="warning"
              suffix="%"
            />
          </div>

          {/* Grafikler - SADECE data varsa chart render edilir */}
          <div className="charts-grid">
            <ChartBox title="PERFORMANS RADARI" hasData={!!data}>
              {data && (
                <PerformanceRadar
                  data={{ ...data.metrics, latency: data.model_info?.latency }}
                />
              )}
            </ChartBox>

            <ChartBox title="STOK/SATIŞ TAHMİNİ" hasData={!!data}>
              {data && (
                <SalesForecastChart
                  history={data.charts?.history}
                  forecast={data.charts?.forecast}
                />
              )}
            </ChartBox>

            <ChartBox title="BÖLGE DAĞILIMI" hasData={!!data}>
              {data && <ZoneDistributionChart zones={data.warehouse?.zones} />}
            </ChartBox>

            <ChartBox title="FİYAT ANALİZİ" hasData={!!data}>
              {data && <PriceComparisonChart price={data.product?.price} />}
            </ChartBox>
          </div>

          {data && (
            <div className="product-result">
              <h1 style={{ margin: 0, color: "#1e293b", fontSize: "24px" }}>
                {data.product?.label}
              </h1>
              <span style={{ fontSize: "12px", color: "#64748b" }}>
                Tespit Edilen Nesne Sınıfı
              </span>
            </div>
          )}
        </div>

        {/* Sağ Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="pro-card">
            <div className="card-header">
              <span className="card-title">Depo Ortamı</span>
            </div>
            <div className="sensor-row">
              <div className="sensor-box sensor-box--temp">
                <span style={{ fontSize: "24px" }}>🌡️</span>
                <div>
                  <div style={{ fontWeight: "bold", fontSize: "18px" }}>
                    {liveSensors.temp}°C
                  </div>
                  <div style={{ fontSize: "11px", opacity: 0.8 }}>Sıcaklık</div>
                </div>
              </div>
              <div className="sensor-box sensor-box--hum">
                <span style={{ fontSize: "24px" }}>💧</span>
                <div>
                  <div style={{ fontWeight: "bold", fontSize: "18px" }}>
                    {liveSensors.hum}%
                  </div>
                  <div style={{ fontSize: "11px", opacity: 0.8 }}>Nem</div>
                </div>
              </div>
            </div>
          </div>

          <div className="pro-card" style={{ flex: 1 }}>
            <div className="card-header">
              <span className="card-title">Sistem Logları</span>
            </div>
            <div className="log-list">
              {data?.suggestions?.length ? (
                data.suggestions.map((s, i) => (
                  <div
                    key={i}
                    className="log-item"
                    style={{
                      borderLeft: `3px solid ${s.type === "critical" ? "#ef4444" : s.type === "warning" ? "#f59e0b" : "#10b981"}`,
                    }}
                  >
                    <div style={{ fontWeight: "600", fontSize: "12px" }}>
                      {s.msg}
                    </div>
                    <div style={{ fontSize: "10px", color: "#94a3b8" }}>
                      Etki: {s.impact}
                    </div>
                  </div>
                ))
              ) : (
                <div className="log-empty">Beklemede...</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Özet Kartı - Optional chaining ile güvenli erişim */}
      {data && (
        <div className="summary-section">
          <div className="summary-left">
            <img
              src={preview}
              alt={`Analiz: ${data.product?.label}`}
              className="summary-thumb"
            />
          </div>
          <div className="summary-content">
            <div className="summary-title">
              ✅ Analiz Tamamlandı: {data.product?.label}
            </div>
            <div className="summary-text">
              Yapay zeka motoru <strong>{data.model_info?.name}</strong> görseli
              işledi.
              <strong> {data.metrics?.f1} F1 Score</strong> ve
              <strong> %{data.metrics?.accuracy} Doğruluk</strong> ile tespit
              yapıldı. Ürün veritabanında{" "}
              <strong>{data.warehouse?.stock} adet</strong> stokla kayıtlı.
            </div>
            <div className="summary-badges">
              <span className="s-badge">🎯 F1: {data.metrics?.f1}</span>
              <span className="s-badge">
                🔎 Precision: {data.metrics?.precision}
              </span>
              <span className="s-badge">⚡ Recall: {data.metrics?.recall}</span>
            </div>
          </div>
          <div className="summary-actions">
            <button className="pro-btn btn-primary">Raporu Kaydet</button>
            <button className="pro-btn btn-outline">Kapat</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TahminMotoru;
