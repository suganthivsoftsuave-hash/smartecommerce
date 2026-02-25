import { useState } from "react";

type ChatMessage = {
  role: "bot" | "user";
  text: string;
};

const quickReplies = [
  "Track my order",
  "How do refunds work?",
  "Payment options",
  "Contact support",
];

const botReply = (input: string) => {
  const q = input.toLowerCase();

  if (q.includes("track") || q.includes("order")) {
    return "Open Orders from the sidebar, select an order, and view live tracking updates.";
  }

  if (q.includes("refund") || q.includes("return")) {
    return "Returns and refunds can be requested from Help. Standard review window is 3-5 business days.";
  }

  if (q.includes("payment")) {
    return "We support Card, UPI, Net Banking, Wallet, and Cash on Delivery.";
  }

  if (q.includes("support") || q.includes("contact")) {
    return "Reach support@smartecommerce.app or call +91 90000 00000.";
  }

  return "I can help with orders, payments, returns, and account settings.";
};

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "bot", text: "Hi, I am Smart Assistant. How can I help you today?" },
  ]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }

    setMessages((prev) => [
      ...prev,
      { role: "user", text: trimmed },
      { role: "bot", text: botReply(trimmed) },
    ]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-80 rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="rounded-t-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">
            Smart Assistant
          </div>
          <div className="max-h-72 space-y-2 overflow-auto p-3 text-sm">
            {messages.map((message, idx) => (
              <div
                key={`${message.role}-${idx}`}
                className={`rounded-lg px-3 py-2 ${
                  message.role === "user"
                    ? "ml-8 bg-blue-600 text-white"
                    : "mr-8 bg-slate-100 text-slate-800"
                }`}
              >
                {message.text}
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 p-3">
            <div className="mb-2 flex flex-wrap gap-1">
              {quickReplies.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="rounded-full border border-slate-300 px-2 py-1 text-xs"
                  onClick={() => sendMessage(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
              />
              <button
                type="button"
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white"
                onClick={() => sendMessage(input)}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg"
      >
        {open ? "Close Chat" : "Chat"}
      </button>
    </div>
  );
}
