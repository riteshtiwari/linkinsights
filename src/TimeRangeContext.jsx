// src/TimeRangeContext.jsx
import React, { createContext, useContext, useState } from "react";

const TimeRangeContext = createContext();

const DEFAULT_RANGE = "Last 30 days";
const OPTIONS = ["Last 7 days", "Last 30 days", "Last 1 year"];

export function TimeRangeProvider({ children }) {
  const [timeRange, setTimeRange] = useState(DEFAULT_RANGE);

  return (
    <TimeRangeContext.Provider value={{ timeRange, setTimeRange, options: OPTIONS }}>
      {children}
    </TimeRangeContext.Provider>
  );
}

export function useTimeRange() {
  const ctx = useContext(TimeRangeContext);
  if (!ctx) {
    throw new Error("useTimeRange must be used inside TimeRangeProvider");
  }
  return ctx;
}
