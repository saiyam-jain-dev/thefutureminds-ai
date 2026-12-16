"use client";
import { useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { Profile } from "@/components/School";
export function Session({ topic }: { topic: string }) {
  const [query, setQuery] = useState(false);
  const [goal, setGoal] = useState(topic);
  const [when, time] = useState("");
  const [copied, copy] = useState("Copy message");
  const message =
    "Hi Samyak, I found you on The Future Minds. " +
    (query
      ? "I have a question about mentorship."
      : "I'd like to book a 30-minute session for ₹99. What times are available?") +
    (goal.trim()
      ? "\n" + (query ? "My question: " : "I'd like help with: ") + goal.trim()
      : "") +
    (!query && when ? "\nPreferred time (IST): " + when : "");
  return (
    <div className="school">
      <div className="wrap bodyPad">
        <div className="twoCol">
          <div>
            <small>1:1 mentorship</small>
            <h1>Meet Samyak Jain</h1>
            <Profile />
            <p>
              Samyak builds conversational AI at ThoughtSol Infotech. His
              earlier viva simulator at Employability.life supported over 500
              interview sessions.
            </p>
            <p>
              {" "}
              Bring a project, a tricky coding problem or a career decision to a
              private 30-minute session.
            </p>
            <h3 className="chunk">How the session works</h3>
            {[
              [
                "05 min",
                "Choose one goal",
                "Tell Samyak what you tried and where you got stuck.",
              ],
              [
                "20 min",
                "Work through it together",
                "Trace your code, walk through a project or rehearse an interview answer.",
              ],
              [
                "05 min",
                "Plan the next step",
                "Agree on one task you can finish on your own.",
              ],
            ].map(([time, name, text]) => (
              <div className="agenda" key={name}>
                <b>{time}</b>
                <div>
                  <strong>{name}</strong>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="panel">
            <small>Private session</small>
            <h2>
              ₹99 <span>/ 30 minutes</span>
            </h2>
            <div className="filters">
              {["Book a session", "Ask a question"].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={query === Boolean(i)}
                  onClick={() => {
                    if (query !== Boolean(i)) {
                      setQuery(Boolean(i));
                      copy("Copy message");
                    }
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <label>
              {query
                ? "What would you like to ask?"
                : "What do you need help with?"}
              <textarea
                rows={3}
                maxLength={450}
                value={goal}
                onChange={(e) => {
                  setGoal(e.target.value);
                  copy("Copy message");
                }}
                placeholder={
                  query
                    ? "Can I bring my current project?"
                    : "I need help choosing my first AI project."
                }
              />
            </label>
            {!query && (
              <label>
                Preferred time in India
                <select
                  value={when}
                  onChange={(e) => {
                    time(e.target.value);
                    copy("Copy message");
                  }}
                >
                  <option value="">Flexible</option>
                  <option>Weekday afternoon</option>
                  <option>Weekday evening</option>
                  <option>Weekend</option>
                </select>
              </label>
            )}
            <a
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              href={
                "https://wa.me/918979803439?text=" + encodeURIComponent(message)
              }
            >
              <MessageCircle size={18} />
              Continue on WhatsApp <ArrowUpRight size={17} />
            </a>
            <button
              className="textLink"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(message);
                  copy("Message copied");
                } catch {
                  copy("Copy unavailable. Open WhatsApp instead.");
                }
              }}
            >
              {copied}
            </button>
            <p>
              Review and send your message to Samyak on WhatsApp. He confirms
              the time there. No payment here. Sessions cover preparation and
              feedback. Job offers and referrals are not guaranteed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
