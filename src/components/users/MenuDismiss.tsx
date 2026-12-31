"use client";

import { useEffect } from "react";

const MENU_SELECTOR = "details.notification-view[open], details.inventory-filter-menu[open], details.visit-actions[open], details.household-actions[open], .resident-table-actions details[open]";

/* Closes any open ⋮ menu (staff or household) when the user clicks elsewhere or presses Escape */
export default function MenuDismiss() {
  useEffect(() => {
    const menus = () => document.querySelectorAll<HTMLDetailsElement>(MENU_SELECTOR);

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      menus().forEach((menu) => {
        if (!menu.contains(target)) menu.removeAttribute("open");
      });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") menus().forEach((menu) => menu.removeAttribute("open"));
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
