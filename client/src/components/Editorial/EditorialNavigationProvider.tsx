"use client";
import {
  createContext,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import type { EditorialMode } from "@/sanity/editorial-types";
type History = {
  read: () => EditorialMode | null;
  record: (mode: EditorialMode) => void;
};
const Context = createContext<History | null>(null);
export function EditorialNavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const previous = useRef<EditorialMode | null>(null);
  const history = useMemo<History>(
    () => ({
      read: () => previous.current,
      record: (mode) => {
        previous.current = mode;
      },
    }),
    [],
  );
  return <Context.Provider value={history}>{children}</Context.Provider>;
}
export function useEditorialNavigationHistory() {
  return useContext(Context);
}
