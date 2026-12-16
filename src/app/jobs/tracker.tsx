"use client";
import { useEffect, useState } from "react";
type Entry = { id: string; role: string; date: string; status: string };
const stages = ["Applied", "Screening", "Interview", "Offer", "Closed"];
const key = "fm-applications-v1";
export default function Tracker() {
  const [rows, set] = useState<Entry[]>([]),
    [error, fail] = useState(""),
    [ready, enable] = useState(false);
  const [confirm, remove] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) set(saved);
      enable(true);
    } catch {
      fail("Local storage unavailable. Your browser could not open this log.");
    }
  }, []);
  function persist(next: Entry[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
      fail("");
      remove("");
      return true;
    } catch {
      fail("Could not save. Check browser storage.");
      return false;
    }
  }
  return (
    <section className="log">
      <h2>My applications</h2>
      <p>
        Record roles you’ve already applied for. This private log stays in this
        browser.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const d = new FormData(f);
          const role = String(d.get("role")).trim(),
            date = String(d.get("date"));
          if (!role || !date) return;
          if (
            rows.some(
              (r) =>
                r.role.toLowerCase() === role.toLowerCase() && r.date === date,
            )
          ) {
            fail("This role is already in your log for that date.");
            return;
          }
          if (
            persist([
              { id: crypto.randomUUID(), role, date, status: stages[0] },
              ...rows,
            ])
          )
            f.reset();
        }}
      >
        <label>
          Company, role or job ID
          <input
            required
            name="role"
            maxLength={120}
            placeholder="Amazon · SDE I · 10454438"
          />
        </label>
        <label>
          Date applied
          <input
            type="date"
            required
            name="date"
            defaultValue={new Date().toLocaleDateString("sv-SE")}
          />
        </label>
        <button disabled={!ready} className="btn">
          Add application
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {rows.length > 0 && (
        <p>
          {rows.length} applications ·{" "}
          {rows.filter((r) => r.status === "Interview").length} at interview ·{" "}
          {rows.filter((r) => r.status === "Offer").length} offers
        </p>
      )}
      {rows.map((r) => (
        <div className="row agenda" key={r.id}>
          <div>
            <strong>{r.role}</strong>
            <p>{r.date}</p>
          </div>
          <select
            aria-label={"Status of " + r.role}
            value={r.status}
            onChange={(e) =>
              persist(
                rows.map((item) =>
                  item.id === r.id ? { ...r, status: e.target.value } : item,
                ),
              )
            }
          >
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {confirm === r.id ? (
            <>
              <button onClick={() => remove("")}>Cancel</button>
              <button
                className="textLink"
                onClick={() => persist(rows.filter((x) => x.id !== r.id))}
              >
                Confirm removal
              </button>
            </>
          ) : (
            <button className="textLink" onClick={() => remove(r.id)}>
              Remove
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
