import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();

  // Form verilerini tutan state
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    storeName: "",
  });

  // Hata veya başarı mesajlarını tutan state
  const [status, setStatus] = useState({ type: "", message: "" });

  // Input değişimlerini yakalayan fonksiyon
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Form gönderildiğinde (Kayıt Ol butonu) çalışan fonksiyon
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "loading", message: "Hesabınız oluşturuluyor..." });

    try {
      // Backend (FastAPI) endpoint'ine istek atıyoruz
      const response = await axios.post("http://127.0.0.1:8000/register", {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        storeName: formData.storeName,
      });

      if (response.status === 200 || response.status === 201) {
        setStatus({
          type: "success",
          message: "✅ Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...",
        });

        // DEĞİŞİKLİK BURADA: Direkt Anasayfa yerine LOGIN sayfasına yönlendiriyoruz
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (error) {
      // Backend'den gelen hata mesajını yakala
      const errorMsg =
        error.response?.data?.detail || "Kayıt sırasında bir hata oluştu.";
      setStatus({ type: "error", message: `❌ ${errorMsg}` });
    }
  };

  return (
    <div className="register-page">
      {/* Arka Plan Efektleri */}
      <div className="bg-glow bg-glow-1"></div>
      <div className="bg-glow bg-glow-2"></div>
      <div className="bg-grid"></div>

      {/* Hareketli Çizgiler */}
      <div className="animated-line line-1"></div>
      <div className="animated-line line-2"></div>

      <header className="register-header">
        <div className="logo">
          <div className="logo-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
                fill="url(#brain-gradient)"
              />
              <defs>
                <linearGradient
                  id="brain-gradient"
                  x1="2"
                  y1="2"
                  x2="22"
                  y2="22"
                >
                  <stop offset="0%" stopColor="#00d4ff" />
                  <stop offset="100%" stopColor="#0099ff" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="logo-text">ShopGenius AI</span>
        </div>
      </header>

      <div className="register-container">
        {/* Sol Taraf - Görsel ve İstatistikler */}
        <div className="visual-section">
          <div className="stats-grid top-stats">
            <div className="stat-card stat-kpi-left">
              <div className="stat-header">
                <span className="stat-label">KPI</span>
                <span className="stat-arrow up">↑</span>
              </div>
              <div className="stat-value">+35%</div>
              <div className="stat-sublabel">Satış Artışı</div>
            </div>

            <div className="stat-card stat-chart">
              <div className="stat-header">
                <span className="stat-label">Analiz</span>
              </div>
              <div className="chart-container">
                <div className="chart-bar" style={{ height: "40%" }}></div>
                <div className="chart-bar" style={{ height: "70%" }}></div>
                <div
                  className="chart-bar active"
                  style={{ height: "90%" }}
                ></div>
              </div>
            </div>
          </div>

          <div className="brain-center">
            <div className="brain-wrapper">
              <div className="brain-image-container">
                <img
                  src="https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=500"
                  alt="AI Brain"
                  className="brain-image"
                />
                <div className="brain-ring ring-1"></div>
              </div>
              <div className="brain-glow"></div>
            </div>
          </div>

          <div className="hero-content">
            <h1>ShopGenius AI ile satışlarınızı otomatik büyütün</h1>
            <p className="hero-subtitle">
              ✓ AI ile içerik üretin ve pazarınızı domine edin.
            </p>
          </div>
        </div>

        {/* Sağ Taraf - Kayıt Formu */}
        <div className="form-section">
          <div className="form-card">
            <h2 className="form-title">Kayıt Ol</h2>

            <form onSubmit={handleSubmit} className="register-form">
              <div className="form-group">
                <input
                  type="text"
                  name="fullName"
                  placeholder="Ad Soyad"
                  className="form-input"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  className="form-input"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <input
                  type="password"
                  name="password"
                  placeholder="Şifre"
                  className="form-input"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group store-group">
                  <input
                    type="text"
                    name="storeName"
                    placeholder="Mağaza Adı"
                    className="form-input"
                    onChange={handleChange}
                  />
                </div>
                <div className="live-badge">
                  <div className="live-indicator">
                    <span className="live-dot"></span>
                    <span className="live-text">LIVE AI</span>
                  </div>
                </div>
              </div>

              <div className="form-links">
                <Link to="/forgot-password">Şifremi Unuttum?</Link>
              </div>

              <button
                type="submit"
                className="submit-btn"
                disabled={status.type === "loading"}
              >
                <span>
                  {status.type === "loading"
                    ? "Hesabınız Oluşturuluyor..."
                    : "AI İle Satışa Başla"}
                </span>
                <span className="rocket-icon">🚀</span>
              </button>
            </form>

            {/* API Yanıt Mesajı */}
            {status.message && (
              <div className={`status-message ${status.type}`}>
                {status.message}
              </div>
            )}

            <div className="divider">
              <span>veya</span>
            </div>

            <button
              type="button"
              className="login-btn"
              onClick={() => navigate("/login")}
            >
              Zaten hesabın var mı?{" "}
              <span className="login-highlight">Giriş Yap</span>
            </button>

            <div className="trust-badges">
              <div className="badge">🏪 10K+ satıcı</div>
              <div className="badge-divider"></div>
              <div className="badge">🔒 AWS secure</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
