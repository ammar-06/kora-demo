"use client";

import { useSyncExternalStore } from "react";
import type { StageSlug } from "./content";

// Tiny shared stores, so one section can shape another without a framework.
function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  return {
    set(next: T) {
      value = next;
      listeners.forEach((l) => l());
    },
    use() {
      return useSyncExternalStore(subscribe, () => value, () => initial);
    },
  };
}

// The life stage a visitor picks in the hero marks the matching card in "Find your movement path".
const stage = createStore<StageSlug | null>(null);
export const setChosenStage = (s: StageSlug | null) => stage.set(s);
export const useChosenStage = () => stage.use();

// "Partner With Kora.X" turns the sign-up form into a partnership request.
const partner = createStore(false);
export const setPartnerMode = (on: boolean) => partner.set(on);
export const usePartnerMode = () => partner.use();
