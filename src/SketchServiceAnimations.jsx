import { SCENES, CSS, DEFS } from "./sketchScenes";

/* One hand-drawn animation, e.g. on a service page:
   <SketchScene id="verification" />
   ids: counselling, verification, documentation, language, predeparture,
        postlanding, visa, accommodation, scholarship                          */
export function SketchScene({ id }) {
  const scene = SCENES.find((s) => s.id === id);
  if (!scene) return null;
  return (
    <>
      <style>{CSS}</style>
      <svg
        className="sk"
        viewBox="0 0 400 300"
        role="img"
        aria-label={scene.title}
        dangerouslySetInnerHTML={{ __html: DEFS + scene.svg }}
      />
    </>
  );
}

/* All nine in a grid (handy for a preview / overview page). */
export default function SketchServiceAnimations() {
  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))" }}>
      {SCENES.map((s) => (
        <figure key={s.id} style={{ margin: 0, padding: 16, borderRadius: 18, background: "#fff", border: "2px solid #dbeafe" }}>
          <SketchScene id={s.id} />
          <figcaption style={{ marginTop: 8, fontWeight: 700, color: "#1e3a8a", fontFamily: "Inter, system-ui, sans-serif" }}>
            {s.title}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
