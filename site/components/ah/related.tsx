"use client";

import { useEffect, useState } from "react";
import type { Item } from "@/lib/library";
import { CardRow } from "./list";

/** «تلاوات أخرى للشيخ» under a lesson page: the newest few plus a random pick from the rest, reshuffled per visit. */
export function RelatedCards({ pool, count = 6, fresh = 3 }: { pool: Item[]; count?: number; fresh?: number }) {
  const [items, setItems] = useState(() => pool.slice(0, count));
  useEffect(() => {
    const rest = pool.slice(fresh);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- random pick must run in the browser (the page is static)
    setItems([...pool.slice(0, fresh), ...rest.slice(0, count - fresh)]);
  }, [pool, count, fresh]);
  return <CardRow items={items} />;
}
