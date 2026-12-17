import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { person, projects, services } from "../data";
import { Icon } from "../icons";

const ANSWERS = {
  projects: `${person.shortName} has built: ${projects.map((p) => `${p.title}`).join(", ")}. All are full-stack React, Node.js and MySQL systems.`,
  services: `${person.shortName} offers: ${services.map((s) => s.title).join("; ")}.`,
  skills:
    "His skills include React, JavaScript, HTML, CSS, Tailwind CSS, Node.js, Python, MySQL and REST APIs, plus Claude for AI and automation — and hands-on IT support: hardware and software troubleshooting, installation and basic networking.",
  contact: `You can email ${person.shortName} at ${person.email}, or find him on LinkedIn (linkedin.com/in/Jimson), GitHub (github.com/jimson32) or Viber (${person.phone}).`,
  fallback: `I can tell you about ${person.shortName}'s services, projects, skills or how to contact him. Try one of the buttons below.`,
};

function answer(question) {
  const q = question.toLowerCase();
  if (/project|built|portfolio|work/.test(q)) return ANSWERS.projects;
  if (/service|offer|hire|help|automation/.test(q)) return ANSWERS.services;
  if (/skill|stack|tech|tool|know/.test(q)) return ANSWERS.skills;
  if (/contact|email|reach|github|linkedin|viber|phone|number|call/.test(q)) return ANSWERS.contact;
  return ANSWERS.fallback;
}

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [voice, setVoice] = useState(false);
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: `Hi! I'm ${person.shortName}'s assistant. Ask me about his services, projects, skills or contact details.`,
    },
  ]);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      launcherRef.current?.focus();
    };
  }, [open]);

  const send = (question = value) => {
    const clean = question.trim();
    if (!clean) return;
    const reply = answer(clean);
    setMessages((m) => [...m, { role: "user", text: clean }, { role: "bot", text: reply }]);
    setValue("");
    if (voice && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(reply));
    }
  };

  return (
    <>
      <motion.button
        ref={launcherRef}
        type="button"
        className="chat-launcher"
        aria-expanded={open}
        aria-controls="chat-panel"
        onClick={() => setOpen((o) => !o)}
        initial={{ opacity: 0, y: 30, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 18, delay: 1 }}
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.96 }}
      >
        <Icon name={open ? "X" : "ChatCircleDots"} size={26} weight="fill" />
        <span>{open ? "Close chat" : "Ask me"}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="chat-panel"
            className="chat-panel"
            role="dialog"
            aria-label={`Chat with ${person.shortName}'s assistant`}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="chat-panel__head">
              <div>
                <strong>Ask about {person.shortName}</strong>
                <small>Quick answers about his work</small>
              </div>
              <button
                type="button"
                className={`icon-button${voice ? " is-on" : ""}`}
                aria-pressed={voice}
                aria-label="Read answers aloud"
                title="Read answers aloud"
                onClick={() => setVoice((v) => !v)}
              >
                <Icon name="SpeakerHigh" size={24} />
              </button>
            </div>

            <div className="chat-panel__messages" ref={listRef} aria-live="polite">
              {messages.map((m, i) => (
                <p key={i} className={`chat-msg chat-msg--${m.role}`}>
                  {m.text}
                </p>
              ))}
            </div>

            <div className="chat-panel__chips">
              {["Services", "Projects", "Skills", "Contact"].map((t) => (
                <button key={t} type="button" onClick={() => send(t)}>
                  {t}
                </button>
              ))}
            </div>

            <form
              className="chat-panel__form"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <label htmlFor="chat-input" className="sr-only">
                Your question
              </label>
              <input
                id="chat-input"
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Type your question…"
                autoComplete="off"
              />
              <button type="submit" className="btn btn--primary" aria-label="Send">
                <Icon name="PaperPlaneRight" size={22} weight="fill" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
