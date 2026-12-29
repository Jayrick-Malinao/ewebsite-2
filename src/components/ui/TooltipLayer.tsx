"use client";

import { useEffect } from "react";

// Replaces native title tooltips across the site with the app's own styled tooltip.
export default function TooltipLayer() {
  useEffect(() => {
    const tip = document.createElement("div");
    tip.className = "ui-tooltip";
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    let anchor: HTMLElement | null = null;

    const hostFor = () => (document.querySelector("dialog[open]") as HTMLElement | null) ?? document.body;

    const hide = () => {
      tip.hidden = true;
      anchor = null;
    };

    const show = (el: HTMLElement) => {
      const text = el.dataset.tip;
      if (!text) return;
      anchor = el;
      tip.textContent = text;
      const host = hostFor();
      if (tip.parentElement !== host) host.appendChild(tip);
      tip.hidden = false;

      const rect = el.getBoundingClientRect();
      const box = tip.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - box.width / 2;
      left = Math.max(8, Math.min(left, window.innerWidth - box.width - 8));
      let top = rect.top - box.height - 8;
      if (top < 8) top = rect.bottom + 8;
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    };

    const onEnter = (event: Event) => {
      const el = (event.target as Element | null)?.closest<HTMLElement>("[title],[data-tip]");
      if (!el) return;
      if (el.hasAttribute("title")) {
        el.dataset.tip = el.getAttribute("title") ?? "";
        el.removeAttribute("title");
      }
      show(el);
    };

    const onLeave = (event: Event) => {
      const el = (event.target as Element | null)?.closest<HTMLElement>("[data-tip]");
      const next = (event as PointerEvent | FocusEvent).relatedTarget as Node | null;
      if (el && el === anchor && !(next && el.contains(next))) hide();
    };

    document.body.appendChild(tip);
    document.addEventListener("pointerover", onEnter);
    document.addEventListener("focusin", onEnter);
    document.addEventListener("pointerout", onLeave);
    document.addEventListener("focusout", onLeave);
    document.addEventListener("pointerdown", hide);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);

    return () => {
      document.removeEventListener("pointerover", onEnter);
      document.removeEventListener("focusin", onEnter);
      document.removeEventListener("pointerout", onLeave);
      document.removeEventListener("focusout", onLeave);
      document.removeEventListener("pointerdown", hide);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      tip.remove();
    };
  }, []);

  return null;
}
