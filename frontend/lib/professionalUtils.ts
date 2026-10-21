export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter((p) => p.length > 0)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function getAvatarColor(name: string): string {
  const colors = [
    "from-teal-500 to-teal-700",
    "from-blue-500 to-blue-700",
    "from-purple-500 to-purple-700",
    "from-rose-500 to-rose-700",
    "from-amber-500 to-amber-700",
    "from-indigo-500 to-indigo-700",
    "from-emerald-500 to-emerald-700",
    "from-cyan-500 to-cyan-700",
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}
