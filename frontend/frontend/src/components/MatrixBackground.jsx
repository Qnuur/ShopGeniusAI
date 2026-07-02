// MatrixBackground.jsx
import React, { useEffect, useRef } from "react";

const MatrixBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // Tam ekran yap
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Matrix karakterleri (Katakana + Rakamlar)
    const katakana =
      "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
    const latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const alphabet = katakana + latin;

    const fontSize = 16;
    const columns = canvas.width / fontSize; // Sütun sayısı

    const rainDrops = [];
    // Her sütun için başlangıç y koordinatı (rastgele başlasınlar)
    for (let x = 0; x < columns; x++) {
      rainDrops[x] = (Math.random() * canvas.height) / fontSize;
    }

    const draw = () => {
      // Hafif siyah bir katman çizerek önceki karakterlerin izini sil (fade efekti)
      ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#0F0"; // Matrix Yeşili
      ctx.font = fontSize + "px monospace";

      for (let i = 0; i < rainDrops.length; i++) {
        const text = alphabet.charAt(
          Math.floor(Math.random() * alphabet.length),
        );

        // x koordinatı = sütun indexi * font boyutu
        // y koordinatı = drop değeri * font boyutu
        ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);

        // Ekranın altına geldiyse ve rastgele bir şart sağlandıysa başa dön
        if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          rainDrops[i] = 0;
        }
        rainDrops[i]++; // Y koordinatını artır
      }
    };

    // Animasyon döngüsü (yaklaşık 30fps)
    const interval = setInterval(draw, 33);

    // Pencere boyutu değişirse canvası güncelle
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Temizlik
    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: -1, // En arkada dursun
        opacity: 0.2, // İçeriği okumayı zorlaştırmasın diye biraz şeffaf
        pointerEvents: "none", // Tıklamaları engellemesin
      }}
    />
  );
};

export default MatrixBackground;
