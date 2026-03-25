import React, { createContext, useContext, useState, useEffect } from "react";

const A11yContext = createContext(null);

export function A11yProvider({ children }) {
  const [a11yMode, setA11yMode] = useState(() => {
    return localStorage.getItem("credicast_a11y") === "true";
  });

  useEffect(() => {
    localStorage.setItem("credicast_a11y", a11yMode);
    const root = document.documentElement;
    if (a11yMode) {
      root.classList.add("a11y-mode");
    } else {
      root.classList.remove("a11y-mode");
    }
  }, [a11yMode]);

  return (
    <A11yContext.Provider value={{ a11yMode, toggleA11y: () => setA11yMode(v => !v) }}>
      {children}
    </A11yContext.Provider>
  );
}

export const useA11y = () => useContext(A11yContext);
