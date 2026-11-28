"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import styles from "./Courses.module.css";

/** Phones only: the course row header. Opens the card's details (they stay in the HTML either way). */
export function CourseToggle({ label, detailsId }: { label: string; detailsId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      className={styles.toggle}
      aria-expanded={open}
      aria-controls={detailsId}
      aria-label={label}
      onClick={(e) => {
        const next = !open;
        setOpen(next);
        const card = e.currentTarget.closest("li");
        if (card) card.toggleAttribute("data-open", next);
      }}
    >
      <ChevronDown aria-hidden="true" />
    </button>
  );
}
