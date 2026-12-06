"use client";

import { createContext, useContext, useMemo, useState } from "react";

type Ctx = { introDone: boolean; setIntroDone: (v: boolean) => void };
const IntroContext = createContext<Ctx>({ introDone: true, setIntroDone: () => {} });

/** Lets the homepage hero hold its entrance until the opening sequence hands over. */
export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [introDone, setIntroDone] = useState(false);
  const value = useMemo(() => ({ introDone, setIntroDone }), [introDone]);
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);
