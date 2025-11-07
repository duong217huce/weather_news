document.addEventListener("DOMContentLoaded", () => {
  const chatToggle = document.getElementById("chat-toggle");
  const chatClose = document.getElementById("chat-close");
  const chatWindow = document.getElementById("chat-window");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const chatMessages = document.getElementById("chat-messages");

  // Thêm tin nhắn vào UI
  function addMessage(text, sender = "bot") {
    const msg = document.createElement("div");
    msg.classList.add("message", sender);
    msg.textContent = text;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Gửi request đến server
  async function sendMessage(message) {
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      return data.reply || "Xin lỗi, mình không hiểu.";
    } catch (err) {
      console.error("Chatbot error:", err);
      return "⚠️ Không thể kết nối đến server.";
    }
  }

  // Submit form
  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const message = chatInput.value.trim();
    if (!message) return;

    addMessage(message, "user");
    chatInput.value = "";

    const reply = await sendMessage(message);
    addMessage(reply, "bot");
  });

  // Bấm nút 💬 -> mở chatbot
  chatToggle.addEventListener("click", () => {
    chatWindow.style.display = "flex";
  });

  // Bấm nút ✕ -> ẩn chatbot
  chatClose.addEventListener("click", () => {
    chatWindow.style.display = "none";
  });

  // Mặc định: ẩn trước, sau đó hiện lên + gửi tin nhắn chào
  chatWindow.style.display = "none";
  setTimeout(() => {
    chatWindow.style.display = "flex";
    addMessage("👋 Xin chào, mình có thể giúp gì cho bạn?", "bot");
  }, 500);
});
