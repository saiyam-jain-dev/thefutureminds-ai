import { Profile, Help } from "@/components/School";
export const metadata = { title: "About us" };
export default function About() {
  return (
    <div className="school">
      <div className="wrap bodyPad">
        <div className="twoCol">
          <section>
            <small>About us</small>
            <h1>The Future Minds</h1>
            <p>
              We help students prepare for their first software role. Follow a
              free roadmap, write code in your browser and practise explaining
              how it works.
            </p>
            <h2 className="chunk">Why a half-hour session?</h2>
            <p>
              Sometimes a student already has a working project but struggles to
              explain a design decision. A focused conversation gives you room
              to show your work, try a different approach and practise answering
              a follow-up question.
            </p>
          </section>
          <aside className="panel">
            <Profile />
            <h3>Samyak Jain</h3>
            <p>
              AI engineer based in Gurugram with over two years of experience.
              Samyak is pursuing a master’s in Data Science and Artificial
              Intelligence at BITS Pilani.
            </p>
            <h3>ThoughtSol Infotech</h3>
            <p>
              Since February 2026, Samyak has built voice agents for structured
              interviews and computer vision systems for reviewing event images.
            </p>
            <h3>Employability.life</h3>
            <p>
              From November 2024 to January 2026, he developed a viva simulator
              that asked follow-up questions based on earlier answers. It
              supported over 500 interview sessions.
            </p>
          </aside>
        </div>
        <Help />
      </div>
    </div>
  );
}
