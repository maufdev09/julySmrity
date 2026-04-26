"use client";

import { create } from "zustand";
import type { Martyr } from "@/types/martyr";

type MartyrState = {
  selected: Martyr | null;
  setSelected: (martyr: Martyr | null) => void;
};

export const useMartyrStore = create<MartyrState>((set) => ({
  selected: null,
  setSelected: (selected) => set({ selected })
}));
