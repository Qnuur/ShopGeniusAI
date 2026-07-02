import { Routes, Route, Navigate } from "react-router-dom";
import Register from "./components/Register";
import Login from "./components/Login";
import Anasayfa from "./components/Anasayfa";
import TahminMotoru from "./components/TahminMotoru";
import RakipAnalizi from "./components/RakipAnalizi"; // ✅ YENİ EKLENDİ

function App() {
  return (
    <Routes>
      {/* Sayfa ilk açıldığında direkt Register'a gitsin */}
      <Route path="/" element={<Navigate to="/register" />} />

      {/* Auth Rotaları */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Ana Panel */}
      <Route path="/anasayfa" element={<Anasayfa />} />

      {/* 🔮 Tahmin Motoru (Menüdeki link çalışsın diye '/analiz' yaptık) */}
      <Route path="/analiz" element={<TahminMotoru />} />

      {/* 🕵️ YENİ: Rakip Analizi Rotası */}
      <Route path="/rakip-analizi" element={<RakipAnalizi />} />

      {/* Yardımcı Rotalar */}
      <Route path="/dashboard" element={<Navigate to="/anasayfa" />} />

      <Route
        path="/forgot-password"
        element={
          <div
            style={{ color: "white", padding: "100px", textAlign: "center" }}
          >
            Şifre Sıfırlama Sayfası
          </div>
        }
      />
    </Routes>
  );
}

export default App;
