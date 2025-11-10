// src/LinkDetailPage.jsx
import React, { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getIncidentsForLink } from "./data";
import UnderlayOverlayBlock from "./UnderlayOverlayBlock";
import { useTimeRange } from "./TimeRangeContext";

const PAGE_SIZE = 5;

// map UI label -> data.js period
function mapTimeRangeToKey(label) {
  if (label === "Last 7 days") return "7d";
  if (label === "Last 30 days") return "30d";
  return "1y";
}

export default function LinkDetailPage() {
  const { linkId } = useParams();
  const navigate = useNavigate();
  const { timeRange, setTimeRange, options } = useTimeRange();

  // pull incidents for this link and current period
  const rawIncidents = getIncidentsForLink(
    linkId,
    mapTimeRangeToKey(timeRange)
  );

  // time-range slice for current period (kept same behavior as earlier file) :contentReference[oaicite:0]{index=0}
  const incidentsForRange = useMemo(() => {
    if (timeRange === "Last 7 days") return rawIncidents.slice(0, 6);
    if (timeRange === "Last 30 days") return rawIncidents.slice(0, 12);
    return rawIncidents;
  }, [timeRange, rawIncidents]);

  // previous period for trend
  const prevPeriodIncidents = useMemo(() => {
    if (timeRange === "Last 7 days") return rawIncidents.slice(6, 12);
    if (timeRange === "Last 30 days") return rawIncidents.slice(12, 18);
    return rawIncidents.slice(0, 10);
  }, [timeRange, rawIncidents]);

  const [severityFilter, setSeverityFilter] = useState("All");
  const [metricFilter, setMetricFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [openIncidentId, setOpenIncidentId] = useState(
    incidentsForRange[0]?.id || null
  );
  const [showAllApps, setShowAllApps] = useState(false);

  // top contributing metric (by count)
  const topMetric = useMemo(() => {
    const counts = { "Packet loss": 0, Latency: 0, Jitter: 0 };
    rawIncidents.forEach((inc) => {
      const key =
        inc.trigger === "Packet loss"
          ? "Packet loss"
          : inc.trigger === "Latency"
          ? "Latency"
          : "Jitter";
      counts[key] += 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return {
      name: sorted[0][0],
      count: sorted[0][1],
      total: rawIncidents.length,
    };
  }, [rawIncidents]);

  // top contributing metric by total degraded minutes
  const topMetricByTime = useMemo(() => {
    const timeByMetric = { "Packet loss": 0, Latency: 0, Jitter: 0 };
    rawIncidents.forEach((inc) => {
      const durStr = inc.duration || "0 min";
      const mins = parseInt(durStr, 10) || 0;
      const key =
        inc.trigger === "Packet loss"
          ? "Packet loss"
          : inc.trigger === "Latency"
          ? "Latency"
          : "Jitter";
      timeByMetric[key] += mins;
    });
    const sorted = Object.entries(timeByMetric).sort((a, b) => b[1] - a[1]);
    return {
      name: sorted[0][0],
      minutes: sorted[0][1],
    };
  }, [rawIncidents]);

  // trend
  const currentCount = incidentsForRange.length;
  const prevCount = prevPeriodIncidents.length || 1;
  const diff = currentCount - prevCount;
  const pctChange = Math.round((diff / prevCount) * 100);

  // time-range-aware chart data, then sort descending (your earlier behavior) :contentReference[oaicite:1]{index=1}
  const incidentChartData = useMemo(() => {
    const parseDate = (t) => {
      // new data.js has ISO strings; toLocaleString also works but this is explicit
      const d = new Date(t);
      return d;
    };

    let buckets = [];

    if (timeRange === "Last 7 days") {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      buckets = days.map((d) => ({ label: d, count: 0 }));
      incidentsForRange.forEach((inc) => {
        const dt = parseDate(inc.time);
        let jsDay = dt.getDay();
        let idx = jsDay === 0 ? 6 : jsDay - 1;
        if (buckets[idx]) buckets[idx].count += 1;
      });
    } else if (timeRange === "Last 30 days") {
      buckets = Array.from({ length: 30 }).map((_, i) => ({
        label: `${i + 1}`,
        count: 0,
      }));
      incidentsForRange.forEach((inc) => {
        const dt = parseDate(inc.time);
        const dayNum = dt.getDate();
        if (dayNum >= 1 && dayNum <= 30) {
          buckets[dayNum - 1].count += 1;
        }
      });
    } else {
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      buckets = months.map((m) => ({ label: m, count: 0 }));
      incidentsForRange.forEach((inc) => {
        const dt = parseDate(inc.time);
        const m = dt.getMonth();
        buckets[m].count += 1;
      });
    }

    return buckets.sort((a, b) => b.count - a.count);
  }, [timeRange, incidentsForRange]);

  // apply severity + metric filters to incidents
  const filteredIncidents = severityFilteredByMetric(
    incidentsForRange,
    severityFilter,
    metricFilter
  );

  // pagination on filtered
  const totalPages = Math.ceil(filteredIncidents.length / PAGE_SIZE) || 1;
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pagedIncidents = filteredIncidents.slice(
    startIdx,
    startIdx + PAGE_SIZE
  );

  // helper: turn incident.apps (["App-1"...]) into bars
  function buildAppsData(inc) {
    if (!inc || !inc.apps) return [];
    return inc.apps.map((name, idx) => ({
      name,
      // just make the bars different heights so chart doesn't look dead
      bytes: 40 + idx * 12,
    }));
  }

  return (
    <div className="link-detail-page">
      {/* breadcrumb + time selector */}
      <div className="link-detail-top">
        <button
          onClick={() => navigate("/link-insights")}
          className="link-detail-breadcrumb"
        >
          Link Insights /
        </button>
        <span className="link-detail-breadcrumb-current">{linkId}</span>
        <div className="time-range" style={{ marginLeft: "auto" }}>
          <label>Time Range:</label>
          <select
            value={timeRange}
            onChange={(e) => {
              setTimeRange(e.target.value);
              setCurrentPage(1);
              setShowAllApps(false);
            }}
          >
            {options.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* headline */}
      <div className="link-detail-headline">
        <h1>{linkId}</h1>
        <p>
          {incidentsForRange.length} incidents in {timeRange}. Underlay had QoE
          events, SD-WAN overlay protected apps.
        </p>
      </div>

      {/* metric strip – 5 cards, with the 2 metric cards adjacent */}
      <div className="link-detail-metric-strip">
        <div className="link-detail-metric-card">
          <p className="label">Total incidents</p>
          <p className="value">{incidentsForRange.length}</p>
          <p className="foot">{timeRange}</p>
        </div>
        <div className="link-detail-metric-card">
          <p className="label">Top metric (count)</p>
          <p className="value">{topMetric.name}</p>
          <p className="foot">
            {topMetric.count} of {topMetric.total}
          </p>
        </div>
        <div className="link-detail-metric-card">
          <p className="label">Top metric (time)</p>
          <p className="value">{topMetricByTime.name}</p>
          <p className="foot">{topMetricByTime.minutes} min degraded</p>
        </div>
        <div className="link-detail-metric-card">
          <p className="label">Incident trend</p>
          <p
            className="value"
            style={{ color: diff > 0 ? "#b42318" : "#166534" }}
          >
            {diff > 0 ? `↑ ${pctChange}%` : `↓ ${Math.abs(pctChange)}%`}
          </p>
          <p className="foot">vs previous {timeRange}</p>
        </div>
        <div className="link-detail-metric-card">
          <p className="label">Apps (latest incident)</p>
          <p className="value">
            {incidentsForRange[0]?.apps
              ? incidentsForRange[0].apps.length
              : 0}
          </p>
          <p className="foot">Active during incident</p>
        </div>
      </div>

      {/* incident history */}
      <div className="link-detail-card">
        <h2>Incident history</h2>
        <p className="muted-small">
          Time buckets ordered by highest incident count.
        </p>
        <div style={{ height: 190 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={incidentChartData}>
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#0079ad" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* incidents table */}
      <div className="link-detail-card">
        <div className="section-head">
          <div>
            <h2>Incidents</h2>
            <p className="muted-small">
              Filter by severity and metric. Click a row for underlay vs SD-WAN.
            </p>
          </div>
          <div className="section-actions" style={{ gap: "6px" }}>
            <label className="muted-small">Severity:</label>
            <select
              className="small-select"
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setCurrentPage(1);
                setShowAllApps(false);
              }}
            >
              <option value="All">All</option>
              <option value="Critical">Critical</option>
              <option value="Fair">Fair</option>
            </select>
            <label className="muted-small">Metric:</label>
            <select
              className="small-select"
              value={metricFilter}
              onChange={(e) => {
                setMetricFilter(e.target.value);
                setCurrentPage(1);
                setShowAllApps(false);
              }}
            >
              <option value="All">All</option>
              <option value="Packet loss">Packet loss</option>
              <option value="Latency">Latency</option>
              <option value="Jitter">Jitter</option>
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="inc-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Severity</th>
                <th>Duration</th>
                <th>Primary trigger</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pagedIncidents.map((inc) => {
                const appsData = buildAppsData(inc);
                return (
                  <React.Fragment key={inc.id}>
                    <tr
                      className={
                        inc.id === openIncidentId
                          ? "clickable-row active"
                          : "clickable-row"
                      }
                      onClick={() => {
                        setOpenIncidentId(
                          inc.id === openIncidentId ? null : inc.id
                        );
                        setShowAllApps(false);
                      }}
                    >
                      <td>
                        {new Date(inc.time).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td>
                        <span
                          className={
                            inc.severity === "Critical"
                              ? "badge-critical"
                              : "badge-fair"
                          }
                        >
                          {inc.severity}
                        </span>
                      </td>
                      <td>{inc.duration}</td>
                      <td>{inc.trigger}</td>
                      <td className="right-cell">
                        {inc.id === openIncidentId ? "▲" : "▼"}
                      </td>
                    </tr>
                    {inc.id === openIncidentId && (
                      <tr>
                        <td colSpan="5">
                          {/* SD-WAN proof */}
                          <UnderlayOverlayBlock incident={inc} />

                          <h4 className="apps-title">
                            Applications during incident
                          </h4>
                          <p className="muted-small">
                            Top 5 shown. View all to see full list.
                          </p>
                          <div style={{ height: 160 }}>
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={appsData.slice(0, 5)}>
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar
                                  dataKey="bytes"
                                  fill="#0079ad"
                                  radius={[6, 6, 0, 0]}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          {appsData.length > 5 && (
                            <button
                              className="link-btn"
                              onClick={() =>
                                setShowAllApps((prev) => !prev)
                              }
                            >
                              {showAllApps
                                ? "Hide full app list"
                                : `View all apps (${appsData.length})`}
                            </button>
                          )}
                          {showAllApps && appsData.length > 0 && (
                            <div className="app-list-scroll">
                              <ul className="app-list">
                                {appsData.map((a) => (
                                  <li key={a.name}>
                                    <span>{a.name}</span>
                                    <span className="muted-small">
                                      {a.bytes} KB
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="pager">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * helper to apply both filters
 */
function severityFilteredByMetric(incidents, severity, metric) {
  return incidents.filter((inc) => {
    if (severity !== "All" && inc.severity !== severity) return false;
    if (metric !== "All" && inc.trigger !== metric) return false;
    return true;
  });
}
