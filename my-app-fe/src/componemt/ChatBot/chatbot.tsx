"use client";
import React, { useState } from 'react';
import { sendRequest } from '@/utils/api'; // Dùng lại hàm sendRequest
import './chatbot.scss'; // Tạo file này để CSS

// Định nghĩa kiểu dữ liệu cho tin nhắn
interface IMessage {
  sender: 'user' | 'bot';
  text: string;
}

const ChatBubble = () => {
  const [isOpen, setIsOpen] = useState(false); 
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = userInput.trim();
    if (!question) return;

    const userMessage: IMessage = { sender: 'user', text: question };
    setMessages((prev) => [...prev, userMessage]);
    
    setUserInput('');
    setIsLoading(true);

    try {
      const res = await sendRequest<any>({
        url: `${process.env.NEXT_PUBLIC_BE_URL}/chatbot/ask`,
        method: "POST",
        body: { question: question },
      });
      if (res?.data?.data?.answer) {
        const botMessage: IMessage = { sender: 'bot', text: res.data.data.answer };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        throw new Error("Không nhận được câu trả lời");
      }
    } catch (error) {
      const errorMessage: IMessage = { sender: 'bot', text: 'Lỗi kết nối...' };
      setMessages((prev) => [...prev, errorMessage]);
    }

    setIsLoading(false);
  };

  if (!isOpen) {
    return (
      <button className="chat-opener" onClick={() => setIsOpen(true)}>
        💬
      </button>
    );
  }

  return (
    <div className="chat-widget">
      <div className="chat-header">
        <span>Trợ lý AI</span>
        <button onClick={() => setIsOpen(false)}>_</button>
      </div>
      <div className="message-list">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
        {isLoading && <div className="message bot typing">...</div>}
      </div>
      <form className="message-input" onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Hỏi tôi về sản phẩm..."
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
        />
        <button type="submit">Gửi</button>
      </form>
    </div>
  );
};

export default ChatBubble;