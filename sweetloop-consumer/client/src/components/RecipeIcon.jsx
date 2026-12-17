const ICONS = {
  croissant: (c) => (
    <svg viewBox="0 0 64 64" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 42c4-9 12-18 24-18s20 9 24 18" />
      <path d="M14 40c3-6 9-11 18-11s15 5 18 11" />
      <path d="M32 24v-8M26 25l-3-7M38 25l3-7" />
      <path d="M6 43c2 4 10 7 26 7s24-3 26-7" />
    </svg>
  ),
  tart: (c) => (
    <svg viewBox="0 0 64 64" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 30h44l-4 22H14z" />
      <path d="M10 30c0-8 10-14 22-14s22 6 22 14" />
      <circle cx="24" cy="24" r="3" />
      <circle cx="32" cy="21" r="3" />
      <circle cx="40" cy="24" r="3" />
    </svg>
  ),
  chocolate: (c) => (
    <svg viewBox="0 0 64 64" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="12" y="14" width="40" height="36" rx="4" />
      <path d="M12 26h40M12 38h40M25 14v36M39 14v36" />
    </svg>
  ),
  cupcake: (c) => (
    <svg viewBox="0 0 64 64" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 34c-4 0-6-3-6-6 0-4 3-6 7-6 1-5 5-8 11-8s10 3 11 8c4 0 7 2 7 6 0 3-2 6-6 6" />
      <path d="M18 34l4 18h20l4-18" />
      <path d="M20 40h24M22 46h20" />
    </svg>
  ),
  cake: (c) => (
    <svg viewBox="0 0 64 64" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 46h36v8H14zM18 34h28v12H18z" />
      <path d="M18 38c4-4 8-4 12 0s8 4 12 0 4-4 4-4" />
      <path d="M32 34v-8M32 20v2" />
      <circle cx="32" cy="24" r="2" />
    </svg>
  ),
  quiche: (c) => (
    <svg viewBox="0 0 64 64" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 36h44l-6 16H16z" />
      <path d="M10 36c2-10 11-16 22-16s20 6 22 16" />
      <path d="M24 36l4-10M40 36l-4-10M32 36v-12" />
    </svg>
  ),
  generic: (c) => (
    <svg viewBox="0 0 64 64" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="32" r="20" />
      <path d="M32 20v13l9 9" />
    </svg>
  )
};

function pick(name = "") {
  const n = name.toLowerCase();
  if (n.includes("croissant")) return "croissant";
  if (n.includes("tart")) return "tart";
  if (n.includes("chocolat")) return "chocolate";
  if (n.includes("cupcake")) return "cupcake";
  if (n.includes("cheesecake") || n.includes("cake")) return "cake";
  if (n.includes("quiche")) return "quiche";
  return "generic";
}

export default function RecipeIcon({ name, size = 56 }) {
  const key = pick(name);
  return (
    <span className="ricon" aria-hidden="true" style={{ width: size, height: size }}>
      {ICONS[key]("currentColor")}
    </span>
  );
}
