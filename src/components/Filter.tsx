export default function Filter({
  items,
  current,
  set,
}: {
  items: string[];
  current: string;
  set: (s: string) => void;
}) {
  return (
    <div className="filters">
      {["All", ...new Set(items)].map((item) => (
        <button
          key={item}
          aria-pressed={current === item}
          onClick={() => set(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
