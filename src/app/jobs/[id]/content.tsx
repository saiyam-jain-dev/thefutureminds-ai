// Some legacy listings have only plain line breaks between requirements.
const heading =
  /^(key responsibilities|responsibilities|what (you will|you’ll|you'll) do|about (you|us|the role)|the role|your (role|impact|responsibilities|profile)|qualifications|what we (offer|expect)|minimum qualifications|preferred qualifications|requirements|benefits|preferred skills|nice to have|what you bring|what we.re looking for|additional information):?$/i;
const marker = /^(?:[•·▪●◦*\u2013-]|\d+[.)])\s+/;
export function JobContent({
  value,
  requirements = false,
}: {
  value: string;
  requirements?: boolean;
}) {
  const pieces: { type: "list" | "heading" | "paragraph"; lines: string[] }[] =
    [];
  let bullets = requirements && value.includes("\n");
  for (const line of value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)) {
    if (heading.test(line) || (line.length < 65 && /:$/.test(line))) {
      pieces.push({ type: "heading", lines: [line.replace(/:$/, "")] });
      bullets =
        /responsibilit|requirements?|qualifications|what (you|we)|skills|benefits/i.test(
          line,
        );
    } else if (marker.test(line) || (bullets && line.length < 340)) {
      const last = pieces[pieces.length - 1];
      const text = line.replace(marker, "");
      if (last?.type === "list") last.lines.push(text);
      else pieces.push({ type: "list", lines: [text] });
    } else pieces.push({ type: "paragraph", lines: [line] });
  }
  return (
    <div className="jobText">
      {pieces.map(({ type, lines }, index) =>
        type === "heading" ? (
          <h3 key={index}>{lines[0]}</h3>
        ) : type === "paragraph" ? (
          <p key={index}>{lines[0]}</p>
        ) : (
          <ul key={index}>
            {lines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
