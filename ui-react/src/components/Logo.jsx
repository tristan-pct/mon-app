/* Monogramme géométrique ultra-minimaliste : conteneur verre + dégradé subtil,
   2 formes pures (deux triangles = sommet). Aucune illustration complexe. */
export default function Logo({ size = 24 }) {
  return (
    <div
      className="rounded-[7px] bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center"
      style={{
        width: size,
        height: size,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25), 0 2px 8px rgba(99,102,241,0.35)'
      }}
    >
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
        <path d="M12 5 20 19H4L12 5Z" fill="white" fillOpacity="0.95" />
        <path d="M12 12.5 15.5 19h-7L12 12.5Z" fill="#6366F1" fillOpacity="0.55" />
      </svg>
    </div>
  );
}
