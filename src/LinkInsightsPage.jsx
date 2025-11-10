// src/LinkInsightsPage.jsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { linksData } from "./data";
import { useTimeRange } from "./TimeRangeContext";

const TIME_RANGES = ["Last 7 days", "Last 30 days", "Last 1 year"];

export default function LinkInsightsPage() {
  const navigate = useNavigate();
  const { timeRange, setTimeRange, options } = useTimeRange();

  const [summaryTab, setSummaryTab] = useState("ISP");
  const [selectedISP, setSelectedISP] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [search, setSearch] = useState("");

  // mock scaling by time range
  const scaleByTimeRange = (val) => {
    const n = typeof val === "number" ? val : parseInt(val);
    if (timeRange === "Last 7 days") return Math.max(0, Math.round(n * 0.3));
    if (timeRange === "Last 30 days") return Math.max(0, Math.round(n * 0.6));
    return n;
  };

  // hero
  const totalIncidents = linksData.reduce(
    (sum, l) => sum + scaleByTimeRange(l.incidentCount),
    0
  );
  const affectedLinks = linksData.length;
  const totalFair = linksData.reduce((sum, l) => {
    const n = parseInt(l.fairDegradation);
    return sum + (isNaN(n) ? 0 : scaleByTimeRange(n));
  }, 0);
  const totalCritical = linksData.reduce((sum, l) => {
    const n = parseInt(l.criticalDegradation);
    return sum + (isNaN(n) ? 0 : scaleByTimeRange(n));
  }, 0);
  const totalDegradation = totalFair + totalCritical;
  const topOffender = linksData.reduce(
    (prev, curr) =>
      scaleByTimeRange(curr.incidentCount) >
      scaleByTimeRange(prev.incidentCount)
        ? curr
        : prev,
    linksData[0]
  );

  // charts – now explicitly descending
  const incidentsByISP = useMemo(() => {
    const map = {};
    linksData.forEach((l) => {
      map[l.isp] = (map[l.isp] || 0) + scaleByTimeRange(l.incidentCount);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [timeRange]);

  const incidentsByEdge = useMemo(() => {
    return linksData
      .map((l) => ({
        name: l.edge,
        value: scaleByTimeRange(l.incidentCount),
      }))
      .sort((a, b) => b.value - a.value);
  }, [timeRange]);

  const incidentsByApp = useMemo(() => {
    const map = {};
    linksData.forEach((l) => {
      (l.appsUsed || []).forEach((app) => {
        map[app] = (map[app] || 0) + scaleByTimeRange(l.incidentCount);
      });
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [timeRange]);

  const chartData =
    summaryTab === "ISP"
      ? incidentsByISP
      : summaryTab === "Edge"
      ? incidentsByEdge
      : incidentsByApp;

  // city chips – descending as well
  const citySummary = useMemo(() => {
    const m = {};
    linksData.forEach((l) => {
      m[l.city] = (m[l.city] || 0) + scaleByTimeRange(l.incidentCount);
    });
    return Object.entries(m)
      .map(([city, value]) => ({ city, value }))
      .sort((a, b) => b.value - a.value);
  }, [timeRange]);

  // table filters
  const filteredLinks = linksData.filter((l) => {
    if (selectedISP && l.isp !== selectedISP) return false;
    if (selectedEdge && l.edge !== selectedEdge) return false;
    if (selectedApp && !(l.appsUsed || []).includes(selectedApp)) return false;
    if (selectedCity && l.city !== selectedCity) return false;
    if (search) {
      const s = search.toLowerCase();
      if (
        !l.id.toLowerCase().includes(s) &&
        !l.edge.toLowerCase().includes(s) &&
        !l.isp.toLowerCase().includes(s) &&
        !l.city.toLowerCase().includes(s)
      ) {
        return false;
      }
    }
    return true;
  });

  const lastUpdated = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const clearFilters = () => {
    setSelectedISP(null);
    setSelectedEdge(null);
    setSelectedApp(null);
    setSelectedCity(null);
  };

  return (
    <div className="insights-page">
      <header className="insights-header">
        <div>
          <h1>Link Insights</h1>
          <p className="muted">Enterprise-wide degradation overview</p>
        </div>
        <div className="insights-header-right">
          <div className="time-range">
            <label>Time Range:</label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
            >
              {options.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <p className="last-updated">Last updated: {lastUpdated}</p>
          <button className="ghost-btn" onClick={() => window.print()}>
            ▼ Download report
          </button>
        </div>
      </header>

      {/* hero cards */}
      <section className="hero-metrics">
        <div className="hero-card">
          <div className="hero-title">
            Total Incidents
            <span
              className="info-dot"
              title="Incident = 15+ min Fair or 1+ min Critical in 24h."
            >
              i
            </span>
          </div>
          <div className="hero-value">{totalIncidents}</div>
          <div className="hero-foot">Across {affectedLinks} links</div>
        </div>
        <div className="hero-card">
          <div className="hero-title">Total Degradation Time</div>
          <div className="hero-value">{totalDegradation} min</div>
          <div className="hero-foot">
            Fair {totalFair} · Critical {totalCritical}
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-title">Affected Links</div>
          <div className="hero-value">{affectedLinks}</div>
          <div className="hero-foot">{timeRange}</div>
        </div>
        <div className="hero-card">
          <div className="hero-title">Top Offender</div>
          <div className="hero-value small">{topOffender.id}</div>
          <div className="hero-foot">
            {scaleByTimeRange(topOffender.incidentCount)} incidents on{" "}
            {topOffender.edge}
          </div>
        </div>
      </section>

      {/* filters band */}
      <div className="filters-band">
        <span className="muted-sm">
          Showing: {timeRange}
          {selectedISP ? ` · ISP: ${selectedISP}` : ""}
          {selectedEdge ? ` · Edge: ${selectedEdge}` : ""}
          {selectedApp ? ` · App: ${selectedApp}` : ""}
          {selectedCity ? ` · City: ${selectedCity}` : ""}
        </span>
        {(selectedISP ||
          selectedEdge ||
          selectedApp ||
          selectedCity) && (
          <button className="link-btn" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {/* location chips */}
      <div className="location-chips">
        <span className="muted-sm">Locations:</span>
        {citySummary.map((c) => (
          <button
            key={c.city}
            className={
              selectedCity === c.city ? "summary-tab active" : "summary-tab"
            }
            onClick={() =>
              setSelectedCity((prev) => (prev === c.city ? null : c.city))
            }
          >
            {c.city} ({c.value})
          </button>
        ))}
      </div>

      {/* table */}
      <section className="incidents-section">
        <div className="section-head">
          <div>
            <h2>Link incident details</h2>
            <p className="muted">Click a row to drill into incident evidence.</p>
          </div>
          <div className="section-actions">
            <input
              className="search-input"
              placeholder="Search link, edge, ISP, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="secondary-btn" onClick={() => {}}>
              Download CSV
            </button>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="inc-table">
            <thead>
              <tr>
                <th>Link</th>
                <th>Edge</th>
                <th>ISP</th>
                <th>City</th>
                <th>Incident Count</th>
                <th>Fair Degradation</th>
                <th>Critical Degradation</th>
                <th>P95 Loss</th>
                <th>P95 Jitter</th>
                <th>P95 Latency</th>
                <th>Last Incident</th>
              </tr>
            </thead>
            <tbody>
              {filteredLinks.map((l) => (
                <tr
                  key={l.id}
                  className="clickable-row"
                  onClick={() => navigate(`/link/${l.id}`)}
                >
                  <td className="link-cell">{l.id}</td>
                  <td>{l.edge}</td>
                  <td>{l.isp}</td>
                  <td>{l.city}</td>
                  <td>{scaleByTimeRange(l.incidentCount)}</td>
                  <td>{scaleByTimeRange(parseInt(l.fairDegradation))} min</td>
                  <td>{scaleByTimeRange(parseInt(l.criticalDegradation))} min</td>
                  <td>{l.p95Loss}</td>
                  <td>{l.p95Jitter}</td>
                  <td>{l.p95Latency}</td>
                  <td>{l.lastIncident}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* summary charts */}
      <section className="summary-section">
        <div className="section-head">
          <div>
            <h2>Incident summary</h2>
            <p className="muted">{totalIncidents} total incidents</p>
          </div>
          <div className="section-actions">
            <button
              className={
                summaryTab === "ISP" ? "summary-tab active" : "summary-tab"
              }
              onClick={() => setSummaryTab("ISP")}
            >
              By ISP
            </button>
            <button
              className={
                summaryTab === "Edge" ? "summary-tab active" : "summary-tab"
              }
              onClick={() => setSummaryTab("Edge")}
            >
              By Edge
            </button>
            <button
              className={
                summaryTab === "Application"
                  ? "summary-tab active"
                  : "summary-tab"
              }
              onClick={() => setSummaryTab("Application")}
            >
              By Application
            </button>
          </div>
        </div>
        <p className="muted-sm">Click a bar to filter the table above.</p>
        <div style={{ height: 210 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="value"
                fill="#0079ad"
                radius={[6, 6, 0, 0]}
                onClick={(d) => {
                  if (summaryTab === "ISP") setSelectedISP(d.name);
                  if (summaryTab === "Edge") setSelectedEdge(d.name);
                  if (summaryTab === "Application") setSelectedApp(d.name);
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
