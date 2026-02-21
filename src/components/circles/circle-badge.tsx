import type { Circle } from "@/lib/queries/circles";

interface CircleBadgeProps {
  circle: Circle;
}

export function CircleBadge({ circle }: CircleBadgeProps) {
  const color = circle.color || "#f59e0b";

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border"
      style={{
        backgroundColor: `${color}15`,
        borderColor: `${color}30`,
        color: color,
      }}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      {circle.name}
    </span>
  );
}
