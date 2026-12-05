/* Badges monochromes pour logos externes — style Simple Icons, unicolor. */
const PATHS = {
  garmin: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-4.5 13.5L12 8l4.5 7.5h-9z',
  strava: 'M15.4 12.7 12 5.5 8.6 12.7H5.9L12 2l6.1 10.7h-2.7zM8.6 14.5 12 21l3.4-6.5h-2.7L12 17l-.7-2.5H8.6z',
  wahoo: 'M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6V3z',
  polar: 'M12 2a10 10 0 1 0 10 10h-4a6 6 0 1 1-6-6V2z'
};

export default function BrandBadge({ name, size = 14 }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-md border border-line bg-white/[0.03] text-txt3 hover:text-txt2 hover:border-white/[0.14] transition-colors duration-150"
      style={{ width: size + 12, height: size + 12 }}
      title={name}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d={PATHS[name] || PATHS.garmin} />
      </svg>
    </span>
  );
}
