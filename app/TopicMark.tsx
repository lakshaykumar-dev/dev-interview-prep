export default function TopicMark({ mark, color, size = 36 }: { mark: string; color: string; size?: number }) {
  return (
    <span className="mark" style={{ background: color, width: size, height: size, fontSize: size * 0.36 }} aria-hidden>
      {mark}
    </span>
  );
}
