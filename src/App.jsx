// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LinkInsightsPage from "./LinkInsightsPage";
import LinkDetailPage from "./LinkDetailPage";
import { TimeRangeProvider } from "./TimeRangeContext";

export default function App() {
  return (
    <TimeRangeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/link-insights" replace />} />
          <Route path="/link-insights" element={<LinkInsightsPage />} />
          <Route path="/link/:linkId" element={<LinkDetailPage />} />
        </Routes>
      </BrowserRouter>
    </TimeRangeProvider>
  );
}

