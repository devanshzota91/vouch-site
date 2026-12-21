import { sources, type SourceId } from "@/data/sources";

/** Inline source links, e.g. "(TechCrunch · Fortune)". Renders nothing when there are no sources. */
export default function Src({ ids }: { ids: readonly SourceId[] }) {
  if (!ids.length) return null;
  return (
    <span className="srcs">
      {" ("}
      {ids.map((id, i) => (
        <span key={id + i}>
          {i > 0 && " · "}
          <a className="src" href={sources[id].url} target="_blank" rel="noopener noreferrer">
            {sources[id].name}
          </a>
        </span>
      ))}
      {")"}
    </span>
  );
}
