import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Registers the SacCompass identity tokens (globals.css) as recognized color
// names so conflicting Tailwind color utilities (e.g. `text-primary-foreground`
// vs `text-ink-navy`) resolve correctly instead of both landing in the class list.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        "ink-navy",
        "route-blue",
        "signal-amber",
        "paper",
        "charcoal",
        "band",
        "surface",
        "rule",
        "rule-strong",
        "ink",
        "ink-muted",
        "river",
        "river-dark",
        "clay",
        "verified-text",
        "verified-bg",
        "caution-text",
        "caution-bg",
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
