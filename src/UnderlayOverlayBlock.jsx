import React, { useState } from "react";

/**
 * Incident model this component understands:
 *
 * incident = {
 *   severity: "Fair" | "Critical",
 *   duration: "2 min",
 *   mediaType: "Voice / Video",
 *   qoeEvents: [
 *     { startPct: 58, minutes: 2, severity: "Critical", contributing: true },
 *     { startPct: 40, minutes: 5, severity: "Fair", contributing: false },
 *     ...
 *   ]
 * }
 *
 * If qoeEvents is missing, we derive ONE segment from severity + duration.
 */
export default function UnderlayOverlayBlock({ incident }) {
  const [showAll, setShowAll] = useState(false);

  const totalMinutes = 24 * 60;
  const goodColor = "#4E9A3D"; // green

  // helper: color for event based on severity
  const colorFor = (sev = "Fair") =>
    sev === "Critical" ? "#C21C2B" : "#FECF4C";

  // build the list of segments to render on the underlay bar
  let segments = [];

  if (Array.isArray(incident?.qoeEvents) && incident.qoeEvents.length > 0) {
    segments = incident.qoeEvents
      .filter((e) => (showAll ? true : e.contributing !== false))
      .map((e, idx) => {
        const widthPct = Math.min(
          100,
          ((e.minutes || 1) / totalMinutes) * 100 || 0.5
        );
        // if they didn't give startPct, drop around the middle-ish
        const leftPct =
          typeof e.startPct === "number" ? e.startPct : 45 + idx * 3;
        return {
          key: idx,
          leftPct,
          widthPct: Math.max(widthPct, 0.8),
          color: colorFor(e.severity),
        };
      });
  } else {
    // fallback – single incident
    const durStr = incident?.duration || "0 min";
    const minutes = parseInt(durStr, 10) || 0;
    const widthPct = Math.min(100, (minutes / totalMinutes) * 100 || 0.5);
    segments = [
      {
        key: 0,
        leftPct: 48,
        widthPct: Math.max(widthPct, 0.8),
        color: colorFor(incident?.severity),
      },
    ];
  }

  const tickLabels = [
    "12:24 am",
    "2:24 am",
    "4:24 am",
    "6:24 am",
    "8:24 am",
    "10:24 am",
    "12:24 pm",
    "2:24 pm",
    "4:24 pm",
    "6:24 pm",
    "8:24 pm",
    "10:24 pm",
    "Now",
  ];

  return (
    <div className="uob-card">
      <div className="uob-header">
        <span className="uob-pill">
          MEDIA TYPE • {incident?.mediaType || "Voice / Video"}
        </span>
        <label className="uob-toggle">
          <input
            type="checkbox"
            checked={showAll}
            onChange={(e) => setShowAll(e.target.checked)}
          />
          <span>Show all QoE events</span>
        </label>
      </div>

      {/* Underlay */}
      <div className="uob-row">
        <div className="uob-label">
          Underlay (link)
          {incident?.mosBefore ? (
            <span className="uob-mos">({incident.mosBefore})</span>
          ) : null}
        </div>
        <div className="uob-bar">
          <div
            className="uob-bar-bg"
            style={{ background: goodColor }}
          ></div>
          {segments.map((seg) => (
            <div
              key={seg.key}
              className="uob-bar-seg"
              style={{
                left: `${seg.leftPct}%`,
                width: `${seg.widthPct}%`,
                background: seg.color,
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* SD-WAN */}
      <div className="uob-row">
        <div className="uob-label">
          SD-WAN overlay (delivered)
          {incident?.mosAfter ? (
            <span className="uob-mos">({incident.mosAfter})</span>
          ) : null}
        </div>
        <div className="uob-bar">
          <div
            className="uob-bar-bg"
            style={{ background: goodColor }}
          ></div>
          {/* no bad segments here */}
        </div>
      </div>

      {/* Ticks */}
      <div className="uob-ticks">
        {tickLabels.map((t) => (
          <div key={t} className="uob-tick">
            {t}
          </div>
        ))}
      </div>

      <p className="uob-footnote">
        This incident was raised because{" "}
        {incident?.severity === "Critical" ? "critical" : "fair"} QoE
        degradation met the daily threshold. SD-WAN kept the delivered path
        clean. {showAll ? "Non-contributing events are also shown." : ""}
      </p>
    </div>
  );
}
