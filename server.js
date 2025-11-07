// server.js
import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// Endpoint cho chatbot
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || message.trim() === "") {
    return res.json({ reply: "Bạn chưa nhập tin nhắn nào!" });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" +
        process.env.GOOGLE_API_KEY,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }],
        }),
      }
    );

    const data = await response.json();

    // Log toàn bộ kết quả trả về từ API để debug
    console.log("Google AI API Response:", JSON.stringify(data, null, 2));

    // Lấy câu trả lời từ AI (nếu có)
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Xin lỗi, mình không hiểu";

    res.json({ reply });
  } catch (err) {
    console.error("Lỗi khi gọi Google API:", err);
    res.status(500).json({ reply: "Có lỗi khi kết nối API" });
  }
});

// Chạy server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
