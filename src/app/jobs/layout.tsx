import "./jobs.css";
export default function JobLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="school jobDesk">
      <div className="wrap">{children}</div>
    </div>
  );
}
