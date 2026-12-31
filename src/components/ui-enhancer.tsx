"use client";

import { useEffect } from "react";

const FIELDS = 'input[type="number"][name="capacity"], input[type="number"][name="partySize"]';

function addStepper(input: HTMLInputElement) {
  const parent = input.parentElement;
  if (!parent || input.dataset.stepper) return;
  input.dataset.stepper = "1";
  parent.style.position = "relative";

  const box = document.createElement("div");
  box.className = "stepper";
  box.style.top = `${input.offsetTop}px`;
  box.style.height = `${input.offsetHeight}px`;

  const make = (label: string, aria: string, up: boolean) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.setAttribute("aria-label", aria);
    b.onclick = () => {
      if (up) input.stepUp();
      else input.stepDown();
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    return b;
  };

  box.append(make("−", "Disminuir", false), make("+", "Aumentar", true));
  input.after(box);
}

function labelTable(table: HTMLTableElement) {
  const headers = Array.from(table.querySelectorAll("thead th")).map(
    (th) => th.textContent?.trim() || ""
  );
  table.querySelectorAll<HTMLTableRowElement>("tbody tr").forEach((row) => {
    Array.from(row.cells).forEach((cell, i) => {
      if (cell.colSpan === 1 && cell.dataset.label !== headers[i]) {
        cell.dataset.label = headers[i] || "";
      }
    });
  });
  if (!table.dataset.cards) table.dataset.cards = "1";
}

export default function UiEnhancer() {
  useEffect(() => {
    const run = () => {
      document.querySelectorAll<HTMLInputElement>(FIELDS).forEach(addStepper);
      document.querySelectorAll<HTMLTableElement>("main table").forEach(labelTable);
    };
    const timer = setTimeout(run, 300);
    const observer = new MutationObserver(run);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return null;
}