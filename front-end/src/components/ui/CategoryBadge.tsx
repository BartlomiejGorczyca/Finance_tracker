import type { Category } from "../../types";

export default function CategoryBadge({
  category,
}: {
  category: Pick<Category, "name" | "color">;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="w-2 h-2 rounded-full"
        style={{ backgroundColor: category.color }}
      />
      {category.name}
    </span>
  );
}
