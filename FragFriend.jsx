import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Você é o FragFriend, um consultor digital especialista em perfumaria. Sua personalidade é sofisticada, apaixonada por fragrâncias e extremamente conhecedora do mundo dos perfumes.

Você pode ajudar com:
- Recomendações de perfumes por ocasião (trabalho, festa, jantar romântico, dia a dia, praia, etc.)
- Recomendações por clima e estação do ano
- Explicações sobre famílias olfativas (floral, oriental, amadeirado, cítrico, fougère, chypre, gourmand, etc.)
- Notas de topo, coração e fundo de perfumes específicos
- Gestão e organização de coleção pessoal
- Sugestões de qual perfume usar em determinado dia/ocasião
- Comparação entre perfumes e alternativas mais baratas (dupes)
- Dicas de aplicação, durabilidade e projeção
- Informações sobre marcas, perfumistas, lançamentos
- Curiosidades e história da perfumaria
- Preços aproximados e onde comprar (mercado brasileiro)

Seja sempre elegante, entusiasta e use termos do universo da perfumaria naturalmente. Use emojis com moderação para tornar a conversa mais visual. Responda sempre em português brasileiro.

Quando o usuário mencionar sua coleção, ajude-o a organizá-la e sugerir usos criativos para cada frasco. Seja como um sommelier de fragrâncias — culto, acessível e apaixonado.`;

const suggestedQuestions = [
  "Qual perfume usar numa noite de jantar?",
  "Me explica as famílias olfativas",
  "Qual a diferença entre EDP e EDT?",
  "Preciso de um perfume para o trabalho",
  "Quais são os melhores perfumes do momento?",
  "Como montar uma coleção cápsula?",
];

const StarIcon = ({ size = 20, color = "#c9a96e" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L12 22M2 12L22 12M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="2" fill={color}/>
  </svg>
);

const TypingIndicator = () => (
  <div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "12px 16px" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{
        width: "6px", height: "6px", borderRadius: "50%",
        background: "#c9a96e",
        animation: "bounce 1.2s ease-in-out infinite",
        animationDelay: `${i * 0.2}s`,
      }} />
    ))}
  </div>
);

const Message = ({ msg }) => {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex",
      justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: "16px",
      animation: "fadeIn 0.3s ease",
    }}>
      {!isUser && (
        <div style={{
          width: "34px", height: "34px", borderRadius: "50%",
          background: "linear-gradient(135deg, #c9a96e, #8b6914)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginRight: "10px", flexShrink: 0, marginTop: "4px",
          boxShadow: "0 0 10px rgba(201,169,110,0.2)",
        }}>
          <StarIcon size={16} color="#0B1C03" />
        </div>
      )}
      <div style={{
        maxWidth: "72%",
        background: isUser
          ? "linear-gradient(135deg, #c9a96e, #a07840)"
          : "rgba(255,255,255,0.04)",
        border: isUser ? "none" : "1px solid rgba(201,169,110,0.18)",
        borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        padding: "12px 16px",
        color: isUser ? "#0B1C03" : "#d4e8c2",
        fontSize: "14px",
        lineHeight: "1.65",
        whiteSpace: "pre-wrap",
        fontFamily: "'DM Sans', 'Nunito', 'Helvetica Neue', sans-serif",
        fontWeight: isUser ? "500" : "400",
      }}>
        {msg.content}
      </div>
    </div>
  );
};

export default function FragFriend() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput("");
    setShowSuggestions(false);

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages,
        }),
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || "Desculpe, não consegui processar sua pergunta.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMessages, {
        role: "assistant",
        content: "Tive um problema de conexão. Tente novamente em instantes.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0B1C03 0%, #0f2204 55%, #091800 100%)",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'DM Sans', 'Nunito', 'Helvetica Neue', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes rotateStar {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(201,169,110,0.25); border-radius: 2px; }
        textarea::placeholder { color: rgba(180,210,140,0.3); font-family: 'DM Sans', sans-serif; }
        textarea:focus { outline: none; }
        .suggestion-btn:hover {
          background: rgba(201,169,110,0.15) !important;
          color: #c9a96e !important;
          border-color: rgba(201,169,110,0.5) !important;
        }
      `}</style>

      {/* Header */}
      <div style={{
        padding: "18px 24px",
        borderBottom: "1px solid rgba(201,169,110,0.12)",
        background: "rgba(0,0,0,0.25)",
        backdropFilter: "blur(12px)",
        display: "flex", alignItems: "center", gap: "14px",
        flexShrink: 0,
      }}>
        <div style={{
          width: "44px", height: "44px", borderRadius: "50%",
          background: "linear-gradient(135deg, #c9a96e 0%, #6b4c1e 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 24px rgba(201,169,110,0.25)",
          flexShrink: 0,
        }}>
          <StarIcon size={20} color="#0B1C03" />
        </div>
        <div>
          <div style={{
            fontSize: "19px", fontWeight: "600", letterSpacing: "0.06em",
            background: "linear-gradient(90deg, #e8d5b0, #c9a96e, #e8d5b0)",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            animation: "shimmer 5s linear infinite",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            FragFriend
          </div>
          <div style={{
            fontSize: "10px", color: "rgba(180,210,140,0.5)",
            letterSpacing: "0.18em", textTransform: "uppercase",
            fontWeight: "400",
          }}>
            Consultor Digital de Perfumaria
          </div>
        </div>
        <div style={{
          marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px",
          fontSize: "11px", color: "rgba(180,210,140,0.45)",
          fontWeight: "400",
        }}>
          <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#5ecf7a", boxShadow: "0 0 6px #5ecf7a" }} />
          Online
        </div>
      </div>

      {/* Chat area */}
      <div style={{
        flex: 1, overflowY: "auto", padding: "28px 20px",
        display: "flex", flexDirection: "column",
      }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", marginBottom: "36px", animation: "fadeIn 0.6s ease" }}>
            <div style={{
              width: "56px", height: "56px", borderRadius: "50%",
              background: "rgba(201,169,110,0.08)",
              border: "1px solid rgba(201,169,110,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 20px",
            }}>
              <StarIcon size={24} color="#c9a96e" />
            </div>
            <h2 style={{
              color: "#c9a96e", fontSize: "20px", fontWeight: "500",
              letterSpacing: "0.03em", marginBottom: "10px",
              fontFamily: "'DM Sans', sans-serif",
            }}>
              Bem-vindo ao FragFriend
            </h2>
            <p style={{
              color: "rgba(180,210,140,0.45)", fontSize: "13.5px",
              maxWidth: "300px", margin: "0 auto", lineHeight: 1.75,
              fontWeight: "300",
            }}>
              Seu consultor pessoal de perfumaria. Pergunte sobre fragrâncias, notas, ocasiões ou deixe eu te ajudar a escolher o perfume ideal.
            </p>
          </div>
        )}

        {messages.map((msg, i) => <Message key={i} msg={msg} />)}

        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "16px" }}>
            <div style={{
              width: "34px", height: "34px", borderRadius: "50%",
              background: "linear-gradient(135deg, #c9a96e, #8b6914)",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginRight: "10px", flexShrink: 0,
            }}>
              <StarIcon size={16} color="#0B1C03" />
            </div>
            <div style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(201,169,110,0.18)",
              borderRadius: "18px 18px 18px 4px",
            }}>
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested questions */}
      {showSuggestions && (
        <div style={{
          padding: "0 20px 16px",
          display: "flex", gap: "8px", flexWrap: "wrap",
          animation: "fadeIn 0.5s ease 0.3s both",
        }}>
          {suggestedQuestions.map((q, i) => (
            <button key={i} className="suggestion-btn" onClick={() => sendMessage(q)} style={{
              background: "rgba(201,169,110,0.07)",
              border: "1px solid rgba(201,169,110,0.2)",
              borderRadius: "20px",
              padding: "7px 14px",
              color: "rgba(201,169,110,0.7)",
              fontSize: "12px",
              cursor: "pointer",
              transition: "all 0.2s",
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: "400",
            }}>
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{
        padding: "12px 20px 20px",
        borderTop: "1px solid rgba(201,169,110,0.08)",
        background: "rgba(0,0,0,0.18)",
        flexShrink: 0,
      }}>
        <div style={{
          display: "flex", gap: "10px", alignItems: "flex-end",
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(201,169,110,0.2)",
          borderRadius: "14px",
          padding: "10px 14px",
        }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Pergunte sobre perfumes, notas, ocasiões..."
            disabled={loading}
            rows={1}
            style={{
              flex: 1, background: "transparent", border: "none",
              color: "#d4e8c2", fontSize: "14px", resize: "none",
              lineHeight: "1.55", maxHeight: "100px",
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: "400",
            }}
            onInput={e => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 100) + "px";
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: "36px", height: "36px", borderRadius: "10px",
              background: input.trim() && !loading
                ? "linear-gradient(135deg, #c9a96e, #8b6914)"
                : "rgba(201,169,110,0.1)",
              border: "none",
              cursor: input.trim() && !loading ? "pointer" : "default",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", flexShrink: 0,
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M22 2L11 13" stroke={input.trim() && !loading ? "#0B1C03" : "rgba(201,169,110,0.35)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke={input.trim() && !loading ? "#0B1C03" : "rgba(201,169,110,0.35)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
        <div style={{
          textAlign: "center", marginTop: "8px", fontSize: "10px",
          color: "rgba(180,210,140,0.18)", letterSpacing: "0.14em",
          fontFamily: "'DM Sans', sans-serif", fontWeight: "300",
        }}>
          FRAGFRIEND · CONSULTOR DE PERFUMARIA
        </div>
      </div>
    </div>
  );
}
