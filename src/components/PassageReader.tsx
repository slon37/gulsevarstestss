interface Props {
  title: string;
  text: string;
  fontSize: number;
}

export default function PassageReader({ title, text, fontSize }: Props) {
  const paragraphs = text.split(/\n\n+/).filter(Boolean);

  return (
    <article>
      <h2 style={{ margin: "0 0 1rem", fontFamily: "var(--font-read)", fontSize: "1.25rem" }}>
        {title}
      </h2>
      <div
        className="passage-text"
        style={{ fontSize: `${fontSize}rem` }}
      >
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </article>
  );
}
