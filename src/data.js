// src/data.js

// ----- master reference sets -----

export const ISPS = [
  "Frontier",
  "Comcast",
  "AT&T",
  "Verizon",
  "Spectrum",
];

export const EDGES = [
  "Edge-1",
  "Edge-2",
  "Edge-3",
  "Edge-4",
  "Edge-5",
  "Edge-6",
  "Edge-7",
  "Edge-8",
  "Edge-9",
  "Edge-10",
];

export const APPS = Array.from({ length: 30 }).map((_, i) => `App-${i + 1}`);

// we’ll bind 1 link per edge here just to keep it simple
export const LINKS = [
  { id: "Link-1", edge: "Edge-1", isp: "Frontier", location: "San Jose, CA" },
  { id: "Link-2", edge: "Edge-1", isp: "Frontier", location: "San Jose, CA" },
  { id: "Link-3", edge: "Edge-2", isp: "Comcast", location: "Dallas, TX" },
  { id: "Link-4", edge: "Edge-2", isp: "Comcast", location: "Dallas, TX" },
  { id: "Link-5", edge: "Edge-3", isp: "AT&T", location: "Chicago, IL" },
  { id: "Link-6", edge: "Edge-3", isp: "AT&T", location: "Chicago, IL" },
  { id: "Link-7", edge: "Edge-4", isp: "Frontier", location: "Raleigh, NC" },
  { id: "Link-8", edge: "Edge-4", isp: "Verizon", location: "Raleigh, NC" },
  { id: "Link-9", edge: "Edge-5", isp: "Spectrum", location: "Austin, TX" },
  { id: "Link-10", edge: "Edge-5", isp: "Comcast", location: "Austin, TX" },
];

// utility to pick some apps for an incident
function pickApps(count = 4) {
  const start = Math.floor(Math.random() * (APPS.length - count));
  return APPS.slice(start, start + count);
}

// ----- incidents -----
// note: date strings are 2025-10 / 2025-11 to match what you were seeing in Vite
// we’ll annotate with p95 values too

export const INCIDENTS = [
  {
    id: "inc-1",
    linkId: "Link-1",
    edge: "Edge-1",
    isp: "Frontier",
    severity: "Critical",
    duration: "2 min",
    trigger: "Packet loss",
    metric: "packetLoss",
    packetLossP95: 5,
    jitterP95: 6,
    latencyP95: 90,
    time: "2025-11-07T09:10:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.7,
    mosAfter: 8.8,
    apps: pickApps(5),
    // one single contributing event
    qoeEvents: [
      { startPct: 58, minutes: 2, severity: "Critical", contributing: true },
    ],
  },
  {
    id: "inc-2",
    linkId: "Link-1",
    edge: "Edge-1",
    isp: "Frontier",
    severity: "Fair",
    duration: "16 min",
    trigger: "Jitter",
    metric: "jitter",
    packetLossP95: 1,
    jitterP95: 18,
    latencyP95: 75,
    time: "2025-11-06T14:25:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.5,
    mosAfter: 8.7,
    apps: pickApps(6),
    // multiple QoE events totalling >= 15 min
    qoeEvents: [
      { startPct: 35, minutes: 5, severity: "Fair", contributing: true },
      { startPct: 48, minutes: 6, severity: "Fair", contributing: true },
      // noisy but non-contributing
      { startPct: 70, minutes: 3, severity: "Fair", contributing: false },
    ],
  },
  {
    id: "inc-3",
    linkId: "Link-2",
    edge: "Edge-1",
    isp: "Frontier",
    severity: "Fair",
    duration: "18 min",
    trigger: "Latency",
    metric: "latency",
    packetLossP95: 0.5,
    jitterP95: 8,
    latencyP95: 110,
    time: "2025-11-05T08:45:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.9,
    mosAfter: 8.9,
    apps: pickApps(4),
  },
  {
    id: "inc-4",
    linkId: "Link-3",
    edge: "Edge-2",
    isp: "Comcast",
    severity: "Critical",
    duration: "3 min",
    trigger: "Packet loss",
    metric: "packetLoss",
    packetLossP95: 7,
    jitterP95: 5,
    latencyP95: 88,
    time: "2025-11-04T11:10:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.4,
    mosAfter: 8.6,
    apps: pickApps(5),
    qoeEvents: [
      { startPct: 52, minutes: 3, severity: "Critical", contributing: true },
    ],
  },
  {
    id: "inc-5",
    linkId: "Link-4",
    edge: "Edge-2",
    isp: "Comcast",
    severity: "Fair",
    duration: "15 min",
    trigger: "Latency",
    metric: "latency",
    packetLossP95: 0.3,
    jitterP95: 7,
    latencyP95: 120,
    time: "2025-11-03T16:10:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.2,
    mosAfter: 8.3,
    apps: pickApps(3),
  },
  {
    id: "inc-6",
    linkId: "Link-5",
    edge: "Edge-3",
    isp: "AT&T",
    severity: "Fair",
    duration: "20 min",
    trigger: "Jitter",
    metric: "jitter",
    packetLossP95: 0.8,
    jitterP95: 20,
    latencyP95: 85,
    time: "2025-11-02T10:10:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.1,
    mosAfter: 8.4,
    apps: pickApps(7),
  },
  {
    id: "inc-7",
    linkId: "Link-6",
    edge: "Edge-3",
    isp: "AT&T",
    severity: "Critical",
    duration: "1 min",
    trigger: "Packet loss",
    metric: "packetLoss",
    packetLossP95: 9,
    jitterP95: 4,
    latencyP95: 78,
    time: "2025-11-01T12:15:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.0,
    mosAfter: 8.5,
    apps: pickApps(5),
  },
  {
    id: "inc-8",
    linkId: "Link-7",
    edge: "Edge-4",
    isp: "Frontier",
    severity: "Fair",
    duration: "17 min",
    trigger: "Latency",
    metric: "latency",
    packetLossP95: 0.4,
    jitterP95: 9,
    latencyP95: 130,
    time: "2025-10-30T09:30:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.3,
    mosAfter: 8.4,
    apps: pickApps(6),
  },
  {
    id: "inc-9",
    linkId: "Link-8",
    edge: "Edge-4",
    isp: "Verizon",
    severity: "Fair",
    duration: "15 min",
    trigger: "Jitter",
    metric: "jitter",
    packetLossP95: 1,
    jitterP95: 16,
    latencyP95: 90,
    time: "2025-10-29T14:00:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.6,
    mosAfter: 8.6,
    apps: pickApps(3),
  },
  {
    id: "inc-10",
    linkId: "Link-9",
    edge: "Edge-5",
    isp: "Spectrum",
    severity: "Critical",
    duration: "4 min",
    trigger: "Packet loss",
    metric: "packetLoss",
    packetLossP95: 10,
    jitterP95: 6,
    latencyP95: 95,
    time: "2025-10-28T08:20:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.0,
    mosAfter: 8.2,
    apps: pickApps(5),
  },
  {
    id: "inc-11",
    linkId: "Link-10",
    edge: "Edge-5",
    isp: "Comcast",
    severity: "Fair",
    duration: "15 min",
    trigger: "Latency",
    metric: "latency",
    packetLossP95: 0.2,
    jitterP95: 7,
    latencyP95: 115,
    time: "2025-10-27T11:00:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.5,
    mosAfter: 8.7,
    apps: pickApps(4),
  },
  // add a bunch more on Link-1 so page-2 has something to paginate
  {
    id: "inc-12",
    linkId: "Link-1",
    edge: "Edge-1",
    isp: "Frontier",
    severity: "Fair",
    duration: "15 min",
    trigger: "Jitter",
    metric: "jitter",
    packetLossP95: 0.5,
    jitterP95: 14,
    latencyP95: 88,
    time: "2025-10-26T10:10:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.4,
    mosAfter: 8.6,
    apps: pickApps(5),
    qoeEvents: [
      { startPct: 30, minutes: 4, severity: "Fair", contributing: true },
      { startPct: 46, minutes: 5, severity: "Fair", contributing: true },
      { startPct: 60, minutes: 3, severity: "Fair", contributing: false },
    ],
  },
  {
    id: "inc-13",
    linkId: "Link-1",
    edge: "Edge-1",
    isp: "Frontier",
    severity: "Critical",
    duration: "2 min",
    trigger: "Packet loss",
    metric: "packetLoss",
    packetLossP95: 6,
    jitterP95: 9,
    latencyP95: 92,
    time: "2025-10-25T09:10:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.2,
    mosAfter: 8.4,
    apps: pickApps(4),
  },
  {
    id: "inc-14",
    linkId: "Link-1",
    edge: "Edge-1",
    isp: "Frontier",
    severity: "Fair",
    duration: "15 min",
    trigger: "Latency",
    metric: "latency",
    packetLossP95: 0.3,
    jitterP95: 6,
    latencyP95: 125,
    time: "2025-10-24T06:10:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.3,
    mosAfter: 8.3,
    apps: pickApps(4),
  },
  {
    id: "inc-15",
    linkId: "Link-1",
    edge: "Edge-1",
    isp: "Frontier",
    severity: "Fair",
    duration: "16 min",
    trigger: "Latency",
    metric: "latency",
    packetLossP95: 0.4,
    jitterP95: 7,
    latencyP95: 130,
    time: "2025-10-23T12:40:00Z",
    mediaType: "Voice / Video",
    mosBefore: 6.1,
    mosAfter: 8.2,
    apps: pickApps(6),
  },
];

// ----- helpers -----

// naive period filter
export function filterIncidentsByPeriod(period = "30d") {
  const now = new Date("2025-11-07T12:00:00Z"); // anchor so our mock dates make sense
  let ms = 30 * 24 * 60 * 60 * 1000;
  if (period === "7d") ms = 7 * 24 * 60 * 60 * 1000;
  if (period === "1y") ms = 365 * 24 * 60 * 60 * 1000;

  return INCIDENTS.filter((inc) => {
    const t = new Date(inc.time).getTime();
    return now.getTime() - t <= ms;
  });
}

export function getIncidentsForLink(linkId, period = "30d") {
  return filterIncidentsByPeriod(period).filter((inc) => inc.linkId === linkId);
}

export function getLinkById(linkId) {
  return LINKS.find((l) => l.id === linkId);
}

// summary for page-1 top cards
export function getSummaryForPeriod(period = "30d") {
  const list = filterIncidentsByPeriod(period);

  const fairMinutes = list
    .filter((i) => i.severity === "Fair")
    .reduce((sum, i) => sum + (parseInt(i.duration, 10) || 0), 0);

  const criticalMinutes = list
    .filter((i) => i.severity === "Critical")
    .reduce((sum, i) => sum + (parseInt(i.duration, 10) || 0), 0);

  const uniqueApps = new Set();
  list.forEach((i) => i.apps?.forEach((a) => uniqueApps.add(a)));

  const uniqueLinks = new Set(list.map((i) => i.linkId));
  const uniqueEdges = new Set(list.map((i) => i.edge));

  return {
    totalIncidents: list.length,
    fairMinutesReduced: fairMinutes, // you can compute "before vs after" in UI
    criticalMinutesReduced: criticalMinutes,
    appsProtected: uniqueApps.size,
    linkCount: uniqueLinks.size,
    edgeCount: uniqueEdges.size,
  };
}

// for incident summary charts on page-1
export function buildBreakdown(period = "30d") {
  const list = filterIncidentsByPeriod(period);

  // by ISP
  const byIsp = {};
  list.forEach((i) => {
    byIsp[i.isp] = (byIsp[i.isp] || 0) + 1;
  });

  // by Edge
  const byEdge = {};
  list.forEach((i) => {
    byEdge[i.edge] = (byEdge[i.edge] || 0) + 1;
  });

  // by Application
  const byApp = {};
  list.forEach((i) => {
    (i.apps || []).forEach((a) => {
      byApp[a] = (byApp[a] || 0) + 1;
    });
  });

  return {
    byIsp,
    byEdge,
    byApp,
  };
}
