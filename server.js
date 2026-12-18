import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Koordinat 12 Kursi Meeting (6 sisi belakang + 6 sisi depan)
const ADMIN_CHAIR_XS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const MEETING_CENTER_X = -1.2;
const MEETING_CENTER_Z = -6.5;

// Koordinat 12 Ranjang Tidur (3 kolom x 4 baris)
const BED_COLS = [7.1, 9.6, 12.1];
const BED_ROWS = [-6.8, -3.1, 0.6, 4.3];

function getAdminLocations(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const deskX = -11.0 + col * 4.0;
  const deskZ = -0.5 + row * 3.5;

  const isBackRow = index < 6;
  const chairX = MEETING_CENTER_X + ADMIN_CHAIR_XS[isBackRow ? index : index - 6];
  const chairZ = MEETING_CENTER_Z + (isBackRow ? -0.95 : 1.15);
  const chairRot = isBackRow ? Math.PI : 0;

  const bedCol = index % 3;
  const bedRow = Math.floor(index / 3);
  const bedX = BED_COLS[bedCol];
  const bedZ = BED_ROWS[bedRow];

  return {
    deskPosition: [deskX, 0, deskZ],
    deskRotation: 0,
    meetingPosition: [chairX, 0, chairZ],
    meetingRotation: chairRot,
    bedPosition: [bedX, 0, bedZ],
    bedRotation: 0,
  };
}

const ADMIN_DEFS = [
  { id: 'admin-1', name: 'Doohan', role: 'Admin 1', focus: 'Sistem Informasi Bisnis', shirtColor: '#2563eb', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-2', name: 'Masrur', role: 'Admin 2', focus: 'Kriptografi', shirtColor: '#0284c7', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-3', name: 'Fikri', role: 'Admin 3', focus: 'Penambangan Data', shirtColor: '#0d9488', hairColor: '#18181b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-4', name: 'Febri', role: 'Admin 4', focus: 'Pemrogaman GIM', shirtColor: '#7c3aed', hairColor: '#3f2e21', skinColor: '#ffdbac', status: 'done' },
  { id: 'admin-5', name: 'Dwi', role: 'Admin 5', focus: 'Pengembangan Antar Muka Pengguna', shirtColor: '#db2777', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-6', name: 'Satria', role: 'Admin 6', focus: 'Manajemen Proyek Perangkat Lunak', shirtColor: '#ea580c', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-7', name: 'Yavie', role: 'Admin 7', focus: 'Deep Learning', shirtColor: '#4f46e5', hairColor: '#18181b', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-8', name: 'Aril', role: 'Admin 8', focus: 'Pengembangan Aplikasi Web', shirtColor: '#059669', hairColor: '#292524', skinColor: '#f1c27d', status: 'idle' },
  { id: 'admin-9', name: 'Enggi', role: 'Admin 9', focus: 'Pengolahan Citra Digital', shirtColor: '#0891b2', hairColor: '#1c1917', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-10', name: 'Suryo', role: 'Admin 10', focus: 'Pendidikan Patriotisme', shirtColor: '#b91c1c', hairColor: '#18181b', skinColor: '#f1c27d', status: 'done' },
  { id: 'admin-11', name: 'Radian', role: 'Admin 11', focus: 'Praktikum Pengembangan Aplikasi Web', shirtColor: '#1d4ed8', hairColor: '#3b2f2f', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-12', name: 'Nathan', role: 'Admin 12', focus: 'Praktikum Pengolahan Citra Digital', shirtColor: '#6d28d9', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'idle' },
];

const state = {
  workspaceName: 'Kantor Operasional',
  autoActivityEnabled: false,
  autoActivityCycle: 0,
  agents: [
    {
      id: 'riko',
      name: 'Riko',
      role: 'CEO',
      focus: 'Saya yang mengatur penuh kendali perusahaan',
      status: 'working',
      location: 'desk', // 'desk' | 'meeting' | 'bed'
      currentTask: 'Mengawasi jalannya seluruh divisi & proyek',
      shirtColor: '#1e293b',
      hairColor: '#111827',
      skinColor: '#f1c27d',
      isCeo: true,
      deskPosition: [-10.5, 0, -6.6],
      deskRotation: 0,
      meetingPosition: [-5.55, 0, -6.4],
      meetingRotation: Math.PI / 2,
      bedPosition: null,
      bedRotation: 0,
    },
    ...ADMIN_DEFS.map((admin, idx) => ({
      ...admin,
      isCeo: false,
      location: 'desk',
      currentTask: `Fokus ke ${admin.focus}`,
      ...getAdminLocations(idx),
    })),
  ],
  tasks: [
    { id: 't1', title: 'Review kendali & target perusahaan', assigneeId: 'riko', status: 'in_progress' },
    { id: 't2', title: 'Materi Sistem Informasi Bisnis', assigneeId: 'admin-1', status: 'in_progress' },
    { id: 't3', title: 'Modul Kriptografi & enkripsi', assigneeId: 'admin-2', status: 'todo' },
    { id: 't4', title: 'Dataset Penambangan Data', assigneeId: 'admin-3', status: 'in_progress' },
    { id: 't5', title: 'Prototype Pemrogaman GIM', assigneeId: 'admin-4', status: 'done' },
    { id: 't6', title: 'Wireframe Antar Muka Pengguna', assigneeId: 'admin-5', status: 'in_progress' },
    { id: 't7', title: 'Praktikum Pengembangan Web', assigneeId: 'admin-11', status: 'in_progress' },
  ],
  hookLogs: [
    {
      id: 'log-init',
      timestamp: new Date().toISOString(),
      agentId: 'riko',
      event: 'Aktif',
      message: 'Riko (CEO) memantau seluruh divisi',
    },
  ],
};

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function addHookLog(agentId, event, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    event,
    message,
  };
  state.hookLogs.unshift(entry);
  if (state.hookLogs.length > 50) {
    state.hookLogs.length = 50;
  }
}

function mapEventToStatus(event) {
  const normalized = String(event || '').toLowerCase();
  if (['pretooluse', 'posttooluse', 'working', 'userpromptsubmit', 'bekerja'].includes(normalized)) {
    return { status: 'working', location: 'desk' };
  }
  if (['notification', 'permissionrequest', 'need_you', 'needs_input', 'butuh_arahan'].includes(normalized)) {
    return { status: 'need_you', location: 'desk' };
  }
  if (['stop', 'subagentstop', 'done', 'completed', 'selesai'].includes(normalized)) {
    return { status: 'done', location: 'desk' };
  }
  if (['meeting', 'rapat'].includes(normalized)) {
    return { status: 'meeting', location: 'meeting' };
  }
  if (['resting', 'sleep', 'tidur', 'istirahat'].includes(normalized)) {
    return { status: 'resting', location: 'bed' };
  }
  if (['idle', 'reset', 'siaga'].includes(normalized)) {
    return { status: 'idle', location: 'desk' };
  }
  return null;
}

function updateAgentStatus(agentId, newStatus, { location, task, focus, eventName, silentBroadcast = false } = {}) {
  const agent = state.agents.find(
    (a) => a.id === agentId || a.name.toLowerCase() === String(agentId).toLowerCase()
  );
  if (!agent) return null;

  agent.status = newStatus;
  if (location) {
    if (location === 'bed' && !agent.bedPosition) {
      agent.location = 'desk';
    } else {
      agent.location = location;
    }
  }
  if (task) agent.currentTask = task;
  if (focus) agent.focus = focus;

  addHookLog(agent.id, eventName || newStatus, task || `${agent.name}: ${newStatus}`);

  if (!silentBroadcast) {
    broadcast({
      type: 'STATE_UPDATE',
      state,
      alert:
        newStatus === 'need_you'
          ? { agentId: agent.id, agentName: agent.name, message: agent.currentTask }
          : null,
    });
  }

  return agent;
}

/**
 * Menjalankan satu putaran aktivitas beragam untuk semua admin (dan CEO).
 * Setiap putaran (setiap 10 detik) memastikan setiap admin berpindah ke kegiatan yang berbeda dari sebelumnya.
 */
const ACTIVITY_POOL = [
  { status: 'working', location: 'desk', label: (f) => `Mengerjakan tugas ${f}` },
  { status: 'meeting', location: 'meeting', label: (f) => `Rapat koordinasi (${f})` },
  { status: 'resting', location: 'bed', label: () => 'Istirahat tidur di kasur' },
  { status: 'need_you', location: 'desk', label: (f) => `Butuh arahan: ${f}` },
  { status: 'done', location: 'desk', label: (f) => `Menyelesaikan modul ${f}` },
];

let autoActivityTimer = null;

function runMixedActivityRound() {
  state.autoActivityCycle += 1;
  const cycle = state.autoActivityCycle;

  state.agents.forEach((agent, idx) => {
    if (agent.isCeo) {
      // CEO bergantian antara ruang kerja CEO dan memimpin rapat di ruang meeting
      const ceoInMeeting = cycle % 2 === 1;
      agent.status = ceoInMeeting ? 'meeting' : 'working';
      agent.location = ceoInMeeting ? 'meeting' : 'desk';
      agent.currentTask = ceoInMeeting
        ? 'Memimpin rapat tim di ruang meeting'
        : 'Mengawasi kendali perusahaan di ruang CEO';
      return;
    }

    // Pastikan kegiatan setiap admin berbeda-beda dan berubah tiap 10 detik
    const poolIdx = (idx + cycle * 2) % ACTIVITY_POOL.length;
    let chosen = ACTIVITY_POOL[poolIdx];
    // Jika kebetulan sama dengan status & lokasi sebelumnya, geser 1 langkah
    if (chosen.status === agent.status && chosen.location === agent.location) {
      chosen = ACTIVITY_POOL[(poolIdx + 1) % ACTIVITY_POOL.length];
    }

    agent.status = chosen.status;
    agent.location = chosen.location;
    agent.currentTask = chosen.label(agent.focus);
  });

  addHookLog('tim', `Putaran #${cycle}`, 'Semua anggota berganti aktivitas (kerja, rapat, istirahat)');
  broadcast({ type: 'STATE_UPDATE', state });
}

function setAutoActivity(enabled) {
  state.autoActivityEnabled = Boolean(enabled);
  if (autoActivityTimer) {
    clearInterval(autoActivityTimer);
    autoActivityTimer = null;
  }

  if (state.autoActivityEnabled) {
    runMixedActivityRound();
    autoActivityTimer = setInterval(runMixedActivityRound, 10000);
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/auto-activity/toggle', (req, res) => {
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !state.autoActivityEnabled;
  setAutoActivity(next);
  res.json({ ok: true, enabled: state.autoActivityEnabled, cycle: state.autoActivityCycle });
});

app.post('/hook', (req, res) => {
  const { agentId = 'admin-1', event = 'working', hook_event_name, focus, task, message } = req.body || {};
  const resolvedEvent = hook_event_name || event;
  const mapped = mapEventToStatus(resolvedEvent) || { status: 'working', location: 'desk' };
  const updated = updateAgentStatus(agentId, mapped.status, {
    location: mapped.location,
    task: task || message,
    focus,
    eventName: resolvedEvent,
  });

  if (!updated) {
    return res.status(404).json({ error: `Anggota '${agentId}' tidak ditemukan` });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/agents/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, task } = req.body || {};
  const mapped = mapEventToStatus(status) || { status: 'idle', location: 'desk' };
  const updated = updateAgentStatus(id, mapped.status, {
    location: mapped.location,
    task,
    eventName: status,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Anggota tidak ditemukan' });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/tasks', (req, res) => {
  const { title, assigneeId = 'admin-1' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Judul tugas wajib diisi' });

  const newTask = {
    id: `t-${Date.now()}`,
    title: String(title).slice(0, 80),
    assigneeId,
    status: 'todo',
  };
  state.tasks.unshift(newTask);
  broadcast({ type: 'STATE_UPDATE', state });
  res.json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tugas tidak ditemukan' });

  task.status = status || task.status;
  if (task.status === 'done') {
    updateAgentStatus(task.assigneeId, 'done', {
      location: 'desk',
      task: `Selesai: ${task.title}`,
      eventName: 'Selesai',
    });
  } else if (task.status === 'in_progress') {
    updateAgentStatus(task.assigneeId, 'working', {
      location: 'desk',
      task: task.title,
      eventName: 'Bekerja',
    });
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
  res.json(task);
});

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_UPDATE', state }));
});

server.listen(PORT, () => {
  console.log(`[Server] Berjalan di http://localhost:${PORT}`);
  console.log(`[WebSocket] Aktif di ws://localhost:${PORT}/ws`);
});
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Koordinat 12 Kursi Meeting (6 sisi belakang + 6 sisi depan)
const ADMIN_CHAIR_XS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const MEETING_CENTER_X = -1.2;
const MEETING_CENTER_Z = -6.5;

// Koordinat 12 Ranjang Tidur (3 kolom x 4 baris)
const BED_COLS = [7.1, 9.6, 12.1];
const BED_ROWS = [-6.8, -3.1, 0.6, 4.3];

function getAdminLocations(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const deskX = -11.0 + col * 4.0;
  const deskZ = -0.5 + row * 3.5;

  const isBackRow = index < 6;
  const chairX = MEETING_CENTER_X + ADMIN_CHAIR_XS[isBackRow ? index : index - 6];
  const chairZ = MEETING_CENTER_Z + (isBackRow ? -0.95 : 1.15);
  const chairRot = isBackRow ? Math.PI : 0;

  const bedCol = index % 3;
  const bedRow = Math.floor(index / 3);
  const bedX = BED_COLS[bedCol];
  const bedZ = BED_ROWS[bedRow];

  return {
    deskPosition: [deskX, 0, deskZ],
    deskRotation: 0,
    meetingPosition: [chairX, 0, chairZ],
    meetingRotation: chairRot,
    bedPosition: [bedX, 0, bedZ],
    bedRotation: 0,
  };
}

const ADMIN_DEFS = [
  { id: 'admin-1', name: 'Doohan', role: 'Admin 1', focus: 'Sistem Informasi Bisnis', shirtColor: '#2563eb', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-2', name: 'Masrur', role: 'Admin 2', focus: 'Kriptografi', shirtColor: '#0284c7', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-3', name: 'Fikri', role: 'Admin 3', focus: 'Penambangan Data', shirtColor: '#0d9488', hairColor: '#18181b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-4', name: 'Febri', role: 'Admin 4', focus: 'Pemrogaman GIM', shirtColor: '#7c3aed', hairColor: '#3f2e21', skinColor: '#ffdbac', status: 'done' },
  { id: 'admin-5', name: 'Dwi', role: 'Admin 5', focus: 'Pengembangan Antar Muka Pengguna', shirtColor: '#db2777', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-6', name: 'Satria', role: 'Admin 6', focus: 'Manajemen Proyek Perangkat Lunak', shirtColor: '#ea580c', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-7', name: 'Yavie', role: 'Admin 7', focus: 'Deep Learning', shirtColor: '#4f46e5', hairColor: '#18181b', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-8', name: 'Aril', role: 'Admin 8', focus: 'Pengembangan Aplikasi Web', shirtColor: '#059669', hairColor: '#292524', skinColor: '#f1c27d', status: 'idle' },
  { id: 'admin-9', name: 'Enggi', role: 'Admin 9', focus: 'Pengolahan Citra Digital', shirtColor: '#0891b2', hairColor: '#1c1917', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-10', name: 'Suryo', role: 'Admin 10', focus: 'Pendidikan Patriotisme', shirtColor: '#b91c1c', hairColor: '#18181b', skinColor: '#f1c27d', status: 'done' },
  { id: 'admin-11', name: 'Radian', role: 'Admin 11', focus: 'Praktikum Pengembangan Aplikasi Web', shirtColor: '#1d4ed8', hairColor: '#3b2f2f', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-12', name: 'Nathan', role: 'Admin 12', focus: 'Praktikum Pengolahan Citra Digital', shirtColor: '#6d28d9', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'idle' },
];

const state = {
  workspaceName: 'Kantor Operasional',
  autoActivityEnabled: false,
  autoActivityCycle: 0,
  agents: [
    {
      id: 'riko',
      name: 'Riko',
      role: 'CEO',
      focus: 'Saya yang mengatur penuh kendali perusahaan',
      status: 'working',
      location: 'desk', // 'desk' | 'meeting' | 'bed'
      currentTask: 'Mengawasi jalannya seluruh divisi & proyek',
      shirtColor: '#1e293b',
      hairColor: '#111827',
      skinColor: '#f1c27d',
      isCeo: true,
      deskPosition: [-10.5, 0, -6.6],
      deskRotation: 0,
      meetingPosition: [-5.55, 0, -6.4],
      meetingRotation: Math.PI / 2,
      bedPosition: null,
      bedRotation: 0,
    },
    ...ADMIN_DEFS.map((admin, idx) => ({
      ...admin,
      isCeo: false,
      location: 'desk',
      currentTask: `Fokus ke ${admin.focus}`,
      ...getAdminLocations(idx),
    })),
  ],
  tasks: [
    { id: 't1', title: 'Review kendali & target perusahaan', assigneeId: 'riko', status: 'in_progress' },
    { id: 't2', title: 'Materi Sistem Informasi Bisnis', assigneeId: 'admin-1', status: 'in_progress' },
    { id: 't3', title: 'Modul Kriptografi & enkripsi', assigneeId: 'admin-2', status: 'todo' },
    { id: 't4', title: 'Dataset Penambangan Data', assigneeId: 'admin-3', status: 'in_progress' },
    { id: 't5', title: 'Prototype Pemrogaman GIM', assigneeId: 'admin-4', status: 'done' },
    { id: 't6', title: 'Wireframe Antar Muka Pengguna', assigneeId: 'admin-5', status: 'in_progress' },
    { id: 't7', title: 'Praktikum Pengembangan Web', assigneeId: 'admin-11', status: 'in_progress' },
  ],
  hookLogs: [
    {
      id: 'log-init',
      timestamp: new Date().toISOString(),
      agentId: 'riko',
      event: 'Aktif',
      message: 'Riko (CEO) memantau seluruh divisi',
    },
  ],
};

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function addHookLog(agentId, event, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    event,
    message,
  };
  state.hookLogs.unshift(entry);
  if (state.hookLogs.length > 50) {
    state.hookLogs.length = 50;
  }
}

function mapEventToStatus(event) {
  const normalized = String(event || '').toLowerCase();
  if (['pretooluse', 'posttooluse', 'working', 'userpromptsubmit', 'bekerja'].includes(normalized)) {
    return { status: 'working', location: 'desk' };
  }
  if (['notification', 'permissionrequest', 'need_you', 'needs_input', 'butuh_arahan'].includes(normalized)) {
    return { status: 'need_you', location: 'desk' };
  }
  if (['stop', 'subagentstop', 'done', 'completed', 'selesai'].includes(normalized)) {
    return { status: 'done', location: 'desk' };
  }
  if (['meeting', 'rapat'].includes(normalized)) {
    return { status: 'meeting', location: 'meeting' };
  }
  if (['resting', 'sleep', 'tidur', 'istirahat'].includes(normalized)) {
    return { status: 'resting', location: 'bed' };
  }
  if (['idle', 'reset', 'siaga'].includes(normalized)) {
    return { status: 'idle', location: 'desk' };
  }
  return null;
}

function updateAgentStatus(agentId, newStatus, { location, task, focus, eventName, silentBroadcast = false } = {}) {
  const agent = state.agents.find(
    (a) => a.id === agentId || a.name.toLowerCase() === String(agentId).toLowerCase()
  );
  if (!agent) return null;

  agent.status = newStatus;
  if (location) {
    if (location === 'bed' && !agent.bedPosition) {
      agent.location = 'desk';
    } else {
      agent.location = location;
    }
  }
  if (task) agent.currentTask = task;
  if (focus) agent.focus = focus;

  addHookLog(agent.id, eventName || newStatus, task || `${agent.name}: ${newStatus}`);

  if (!silentBroadcast) {
    broadcast({
      type: 'STATE_UPDATE',
      state,
      alert:
        newStatus === 'need_you'
          ? { agentId: agent.id, agentName: agent.name, message: agent.currentTask }
          : null,
    });
  }

  return agent;
}

/**
 * Menjalankan satu putaran aktivitas beragam untuk semua admin (dan CEO).
 * Setiap putaran (setiap 10 detik) memastikan setiap admin berpindah ke kegiatan yang berbeda dari sebelumnya.
 */
const ACTIVITY_POOL = [
  { status: 'working', location: 'desk', label: (f) => `Mengerjakan tugas ${f}` },
  { status: 'meeting', location: 'meeting', label: (f) => `Rapat koordinasi (${f})` },
  { status: 'resting', location: 'bed', label: () => 'Istirahat tidur di kasur' },
  { status: 'need_you', location: 'desk', label: (f) => `Butuh arahan: ${f}` },
  { status: 'done', location: 'desk', label: (f) => `Menyelesaikan modul ${f}` },
];

let autoActivityTimer = null;

function runMixedActivityRound() {
  state.autoActivityCycle += 1;
  const cycle = state.autoActivityCycle;

  state.agents.forEach((agent, idx) => {
    if (agent.isCeo) {
      // CEO bergantian antara ruang kerja CEO dan memimpin rapat di ruang meeting
      const ceoInMeeting = cycle % 2 === 1;
      agent.status = ceoInMeeting ? 'meeting' : 'working';
      agent.location = ceoInMeeting ? 'meeting' : 'desk';
      agent.currentTask = ceoInMeeting
        ? 'Memimpin rapat tim di ruang meeting'
        : 'Mengawasi kendali perusahaan di ruang CEO';
      return;
    }

    // Pastikan kegiatan setiap admin berbeda-beda dan berubah tiap 10 detik
    const poolIdx = (idx + cycle * 2) % ACTIVITY_POOL.length;
    let chosen = ACTIVITY_POOL[poolIdx];
    // Jika kebetulan sama dengan status & lokasi sebelumnya, geser 1 langkah
    if (chosen.status === agent.status && chosen.location === agent.location) {
      chosen = ACTIVITY_POOL[(poolIdx + 1) % ACTIVITY_POOL.length];
    }

    agent.status = chosen.status;
    agent.location = chosen.location;
    agent.currentTask = chosen.label(agent.focus);
  });

  addHookLog('tim', `Putaran #${cycle}`, 'Semua anggota berganti aktivitas (kerja, rapat, istirahat)');
  broadcast({ type: 'STATE_UPDATE', state });
}

function setAutoActivity(enabled) {
  state.autoActivityEnabled = Boolean(enabled);
  if (autoActivityTimer) {
    clearInterval(autoActivityTimer);
    autoActivityTimer = null;
  }

  if (state.autoActivityEnabled) {
    runMixedActivityRound();
    autoActivityTimer = setInterval(runMixedActivityRound, 10000);
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/auto-activity/toggle', (req, res) => {
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !state.autoActivityEnabled;
  setAutoActivity(next);
  res.json({ ok: true, enabled: state.autoActivityEnabled, cycle: state.autoActivityCycle });
});

app.post('/hook', (req, res) => {
  const { agentId = 'admin-1', event = 'working', hook_event_name, focus, task, message } = req.body || {};
  const resolvedEvent = hook_event_name || event;
  const mapped = mapEventToStatus(resolvedEvent) || { status: 'working', location: 'desk' };
  const updated = updateAgentStatus(agentId, mapped.status, {
    location: mapped.location,
    task: task || message,
    focus,
    eventName: resolvedEvent,
  });

  if (!updated) {
    return res.status(404).json({ error: `Anggota '${agentId}' tidak ditemukan` });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/agents/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, task } = req.body || {};
  const mapped = mapEventToStatus(status) || { status: 'idle', location: 'desk' };
  const updated = updateAgentStatus(id, mapped.status, {
    location: mapped.location,
    task,
    eventName: status,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Anggota tidak ditemukan' });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/tasks', (req, res) => {
  const { title, assigneeId = 'admin-1' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Judul tugas wajib diisi' });

  const newTask = {
    id: `t-${Date.now()}`,
    title: String(title).slice(0, 80),
    assigneeId,
    status: 'todo',
  };
  state.tasks.unshift(newTask);
  broadcast({ type: 'STATE_UPDATE', state });
  res.json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tugas tidak ditemukan' });

  task.status = status || task.status;
  if (task.status === 'done') {
    updateAgentStatus(task.assigneeId, 'done', {
      location: 'desk',
      task: `Selesai: ${task.title}`,
      eventName: 'Selesai',
    });
  } else if (task.status === 'in_progress') {
    updateAgentStatus(task.assigneeId, 'working', {
      location: 'desk',
      task: task.title,
      eventName: 'Bekerja',
    });
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
  res.json(task);
});

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_UPDATE', state }));
});

server.listen(PORT, () => {
  console.log(`[Server] Berjalan di http://localhost:${PORT}`);
  console.log(`[WebSocket] Aktif di ws://localhost:${PORT}/ws`);
});
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Koordinat 12 Kursi Meeting (6 sisi belakang + 6 sisi depan)
const ADMIN_CHAIR_XS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const MEETING_CENTER_X = -1.2;
const MEETING_CENTER_Z = -6.5;

// Koordinat 12 Ranjang Tidur (3 kolom x 4 baris)
const BED_COLS = [7.1, 9.6, 12.1];
const BED_ROWS = [-6.8, -3.1, 0.6, 4.3];

function getAdminLocations(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const deskX = -11.0 + col * 4.0;
  const deskZ = -0.5 + row * 3.5;

  const isBackRow = index < 6;
  const chairX = MEETING_CENTER_X + ADMIN_CHAIR_XS[isBackRow ? index : index - 6];
  const chairZ = MEETING_CENTER_Z + (isBackRow ? -0.95 : 1.15);
  const chairRot = isBackRow ? Math.PI : 0;

  const bedCol = index % 3;
  const bedRow = Math.floor(index / 3);
  const bedX = BED_COLS[bedCol];
  const bedZ = BED_ROWS[bedRow];

  return {
    deskPosition: [deskX, 0, deskZ],
    deskRotation: 0,
    meetingPosition: [chairX, 0, chairZ],
    meetingRotation: chairRot,
    bedPosition: [bedX, 0, bedZ],
    bedRotation: 0,
  };
}

const ADMIN_DEFS = [
  { id: 'admin-1', name: 'Doohan', role: 'Admin 1', focus: 'Sistem Informasi Bisnis', shirtColor: '#2563eb', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-2', name: 'Masrur', role: 'Admin 2', focus: 'Kriptografi', shirtColor: '#0284c7', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-3', name: 'Fikri', role: 'Admin 3', focus: 'Penambangan Data', shirtColor: '#0d9488', hairColor: '#18181b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-4', name: 'Febri', role: 'Admin 4', focus: 'Pemrogaman GIM', shirtColor: '#7c3aed', hairColor: '#3f2e21', skinColor: '#ffdbac', status: 'done' },
  { id: 'admin-5', name: 'Dwi', role: 'Admin 5', focus: 'Pengembangan Antar Muka Pengguna', shirtColor: '#db2777', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-6', name: 'Satria', role: 'Admin 6', focus: 'Manajemen Proyek Perangkat Lunak', shirtColor: '#ea580c', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-7', name: 'Yavie', role: 'Admin 7', focus: 'Deep Learning', shirtColor: '#4f46e5', hairColor: '#18181b', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-8', name: 'Aril', role: 'Admin 8', focus: 'Pengembangan Aplikasi Web', shirtColor: '#059669', hairColor: '#292524', skinColor: '#f1c27d', status: 'idle' },
  { id: 'admin-9', name: 'Enggi', role: 'Admin 9', focus: 'Pengolahan Citra Digital', shirtColor: '#0891b2', hairColor: '#1c1917', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-10', name: 'Suryo', role: 'Admin 10', focus: 'Pendidikan Patriotisme', shirtColor: '#b91c1c', hairColor: '#18181b', skinColor: '#f1c27d', status: 'done' },
  { id: 'admin-11', name: 'Radian', role: 'Admin 11', focus: 'Praktikum Pengembangan Aplikasi Web', shirtColor: '#1d4ed8', hairColor: '#3b2f2f', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-12', name: 'Nathan', role: 'Admin 12', focus: 'Praktikum Pengolahan Citra Digital', shirtColor: '#6d28d9', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'idle' },
];

const state = {
  workspaceName: 'Kantor Operasional',
  autoActivityEnabled: false,
  autoActivityCycle: 0,
  agents: [
    {
      id: 'riko',
      name: 'Riko',
      role: 'CEO',
      focus: 'Saya yang mengatur penuh kendali perusahaan',
      status: 'working',
      location: 'desk', // 'desk' | 'meeting' | 'bed'
      currentTask: 'Mengawasi jalannya seluruh divisi & proyek',
      shirtColor: '#1e293b',
      hairColor: '#111827',
      skinColor: '#f1c27d',
      isCeo: true,
      deskPosition: [-10.5, 0, -6.6],
      deskRotation: 0,
      meetingPosition: [-5.55, 0, -6.4],
      meetingRotation: Math.PI / 2,
      bedPosition: null,
      bedRotation: 0,
    },
    ...ADMIN_DEFS.map((admin, idx) => ({
      ...admin,
      isCeo: false,
      location: 'desk',
      currentTask: `Fokus ke ${admin.focus}`,
      ...getAdminLocations(idx),
    })),
  ],
  tasks: [
    { id: 't1', title: 'Review kendali & target perusahaan', assigneeId: 'riko', status: 'in_progress' },
    { id: 't2', title: 'Materi Sistem Informasi Bisnis', assigneeId: 'admin-1', status: 'in_progress' },
    { id: 't3', title: 'Modul Kriptografi & enkripsi', assigneeId: 'admin-2', status: 'todo' },
    { id: 't4', title: 'Dataset Penambangan Data', assigneeId: 'admin-3', status: 'in_progress' },
    { id: 't5', title: 'Prototype Pemrogaman GIM', assigneeId: 'admin-4', status: 'done' },
    { id: 't6', title: 'Wireframe Antar Muka Pengguna', assigneeId: 'admin-5', status: 'in_progress' },
    { id: 't7', title: 'Praktikum Pengembangan Web', assigneeId: 'admin-11', status: 'in_progress' },
  ],
  hookLogs: [
    {
      id: 'log-init',
      timestamp: new Date().toISOString(),
      agentId: 'riko',
      event: 'Aktif',
      message: 'Riko (CEO) memantau seluruh divisi',
    },
  ],
};

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function addHookLog(agentId, event, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    event,
    message,
  };
  state.hookLogs.unshift(entry);
  if (state.hookLogs.length > 50) {
    state.hookLogs.length = 50;
  }
}

function mapEventToStatus(event) {
  const normalized = String(event || '').toLowerCase();
  if (['pretooluse', 'posttooluse', 'working', 'userpromptsubmit', 'bekerja'].includes(normalized)) {
    return { status: 'working', location: 'desk' };
  }
  if (['notification', 'permissionrequest', 'need_you', 'needs_input', 'butuh_arahan'].includes(normalized)) {
    return { status: 'need_you', location: 'desk' };
  }
  if (['stop', 'subagentstop', 'done', 'completed', 'selesai'].includes(normalized)) {
    return { status: 'done', location: 'desk' };
  }
  if (['meeting', 'rapat'].includes(normalized)) {
    return { status: 'meeting', location: 'meeting' };
  }
  if (['resting', 'sleep', 'tidur', 'istirahat'].includes(normalized)) {
    return { status: 'resting', location: 'bed' };
  }
  if (['idle', 'reset', 'siaga'].includes(normalized)) {
    return { status: 'idle', location: 'desk' };
  }
  return null;
}

function updateAgentStatus(agentId, newStatus, { location, task, focus, eventName, silentBroadcast = false } = {}) {
  const agent = state.agents.find(
    (a) => a.id === agentId || a.name.toLowerCase() === String(agentId).toLowerCase()
  );
  if (!agent) return null;

  agent.status = newStatus;
  if (location) {
    if (location === 'bed' && !agent.bedPosition) {
      agent.location = 'desk';
    } else {
      agent.location = location;
    }
  }
  if (task) agent.currentTask = task;
  if (focus) agent.focus = focus;

  addHookLog(agent.id, eventName || newStatus, task || `${agent.name}: ${newStatus}`);

  if (!silentBroadcast) {
    broadcast({
      type: 'STATE_UPDATE',
      state,
      alert:
        newStatus === 'need_you'
          ? { agentId: agent.id, agentName: agent.name, message: agent.currentTask }
          : null,
    });
  }

  return agent;
}

/**
 * Menjalankan satu putaran aktivitas beragam untuk semua admin (dan CEO).
 * Setiap putaran (setiap 10 detik) memastikan setiap admin berpindah ke kegiatan yang berbeda dari sebelumnya.
 */
const ACTIVITY_POOL = [
  { status: 'working', location: 'desk', label: (f) => `Mengerjakan tugas ${f}` },
  { status: 'meeting', location: 'meeting', label: (f) => `Rapat koordinasi (${f})` },
  { status: 'resting', location: 'bed', label: () => 'Istirahat tidur di kasur' },
  { status: 'need_you', location: 'desk', label: (f) => `Butuh arahan: ${f}` },
  { status: 'done', location: 'desk', label: (f) => `Menyelesaikan modul ${f}` },
];

let autoActivityTimer = null;

function runMixedActivityRound() {
  state.autoActivityCycle += 1;
  const cycle = state.autoActivityCycle;

  state.agents.forEach((agent, idx) => {
    if (agent.isCeo) {
      // CEO bergantian antara ruang kerja CEO dan memimpin rapat di ruang meeting
      const ceoInMeeting = cycle % 2 === 1;
      agent.status = ceoInMeeting ? 'meeting' : 'working';
      agent.location = ceoInMeeting ? 'meeting' : 'desk';
      agent.currentTask = ceoInMeeting
        ? 'Memimpin rapat tim di ruang meeting'
        : 'Mengawasi kendali perusahaan di ruang CEO';
      return;
    }

    // Pastikan kegiatan setiap admin berbeda-beda dan berubah tiap 10 detik
    const poolIdx = (idx + cycle * 2) % ACTIVITY_POOL.length;
    let chosen = ACTIVITY_POOL[poolIdx];
    // Jika kebetulan sama dengan status & lokasi sebelumnya, geser 1 langkah
    if (chosen.status === agent.status && chosen.location === agent.location) {
      chosen = ACTIVITY_POOL[(poolIdx + 1) % ACTIVITY_POOL.length];
    }

    agent.status = chosen.status;
    agent.location = chosen.location;
    agent.currentTask = chosen.label(agent.focus);
  });

  addHookLog('tim', `Putaran #${cycle}`, 'Semua anggota berganti aktivitas (kerja, rapat, istirahat)');
  broadcast({ type: 'STATE_UPDATE', state });
}

function setAutoActivity(enabled) {
  state.autoActivityEnabled = Boolean(enabled);
  if (autoActivityTimer) {
    clearInterval(autoActivityTimer);
    autoActivityTimer = null;
  }

  if (state.autoActivityEnabled) {
    runMixedActivityRound();
    autoActivityTimer = setInterval(runMixedActivityRound, 10000);
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/auto-activity/toggle', (req, res) => {
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !state.autoActivityEnabled;
  setAutoActivity(next);
  res.json({ ok: true, enabled: state.autoActivityEnabled, cycle: state.autoActivityCycle });
});

app.post('/hook', (req, res) => {
  const { agentId = 'admin-1', event = 'working', hook_event_name, focus, task, message } = req.body || {};
  const resolvedEvent = hook_event_name || event;
  const mapped = mapEventToStatus(resolvedEvent) || { status: 'working', location: 'desk' };
  const updated = updateAgentStatus(agentId, mapped.status, {
    location: mapped.location,
    task: task || message,
    focus,
    eventName: resolvedEvent,
  });

  if (!updated) {
    return res.status(404).json({ error: `Anggota '${agentId}' tidak ditemukan` });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/agents/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, task } = req.body || {};
  const mapped = mapEventToStatus(status) || { status: 'idle', location: 'desk' };
  const updated = updateAgentStatus(id, mapped.status, {
    location: mapped.location,
    task,
    eventName: status,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Anggota tidak ditemukan' });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/tasks', (req, res) => {
  const { title, assigneeId = 'admin-1' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Judul tugas wajib diisi' });

  const newTask = {
    id: `t-${Date.now()}`,
    title: String(title).slice(0, 80),
    assigneeId,
    status: 'todo',
  };
  state.tasks.unshift(newTask);
  broadcast({ type: 'STATE_UPDATE', state });
  res.json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tugas tidak ditemukan' });

  task.status = status || task.status;
  if (task.status === 'done') {
    updateAgentStatus(task.assigneeId, 'done', {
      location: 'desk',
      task: `Selesai: ${task.title}`,
      eventName: 'Selesai',
    });
  } else if (task.status === 'in_progress') {
    updateAgentStatus(task.assigneeId, 'working', {
      location: 'desk',
      task: task.title,
      eventName: 'Bekerja',
    });
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
  res.json(task);
});

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_UPDATE', state }));
});

server.listen(PORT, () => {
  console.log(`[Server] Berjalan di http://localhost:${PORT}`);
  console.log(`[WebSocket] Aktif di ws://localhost:${PORT}/ws`);
});
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Koordinat 12 Kursi Meeting (6 sisi belakang + 6 sisi depan)
const ADMIN_CHAIR_XS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const MEETING_CENTER_X = -1.2;
const MEETING_CENTER_Z = -6.5;

// Koordinat 12 Ranjang Tidur (3 kolom x 4 baris)
const BED_COLS = [7.1, 9.6, 12.1];
const BED_ROWS = [-6.8, -3.1, 0.6, 4.3];

function getAdminLocations(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const deskX = -11.0 + col * 4.0;
  const deskZ = -0.5 + row * 3.5;

  const isBackRow = index < 6;
  const chairX = MEETING_CENTER_X + ADMIN_CHAIR_XS[isBackRow ? index : index - 6];
  const chairZ = MEETING_CENTER_Z + (isBackRow ? -0.95 : 1.15);
  const chairRot = isBackRow ? Math.PI : 0;

  const bedCol = index % 3;
  const bedRow = Math.floor(index / 3);
  const bedX = BED_COLS[bedCol];
  const bedZ = BED_ROWS[bedRow];

  return {
    deskPosition: [deskX, 0, deskZ],
    deskRotation: 0,
    meetingPosition: [chairX, 0, chairZ],
    meetingRotation: chairRot,
    bedPosition: [bedX, 0, bedZ],
    bedRotation: 0,
  };
}

const ADMIN_DEFS = [
  { id: 'admin-1', name: 'Doohan', role: 'Admin 1', focus: 'Sistem Informasi Bisnis', shirtColor: '#2563eb', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-2', name: 'Masrur', role: 'Admin 2', focus: 'Kriptografi', shirtColor: '#0284c7', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-3', name: 'Fikri', role: 'Admin 3', focus: 'Penambangan Data', shirtColor: '#0d9488', hairColor: '#18181b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-4', name: 'Febri', role: 'Admin 4', focus: 'Pemrogaman GIM', shirtColor: '#7c3aed', hairColor: '#3f2e21', skinColor: '#ffdbac', status: 'done' },
  { id: 'admin-5', name: 'Dwi', role: 'Admin 5', focus: 'Pengembangan Antar Muka Pengguna', shirtColor: '#db2777', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-6', name: 'Satria', role: 'Admin 6', focus: 'Manajemen Proyek Perangkat Lunak', shirtColor: '#ea580c', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-7', name: 'Yavie', role: 'Admin 7', focus: 'Deep Learning', shirtColor: '#4f46e5', hairColor: '#18181b', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-8', name: 'Aril', role: 'Admin 8', focus: 'Pengembangan Aplikasi Web', shirtColor: '#059669', hairColor: '#292524', skinColor: '#f1c27d', status: 'idle' },
  { id: 'admin-9', name: 'Enggi', role: 'Admin 9', focus: 'Pengolahan Citra Digital', shirtColor: '#0891b2', hairColor: '#1c1917', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-10', name: 'Suryo', role: 'Admin 10', focus: 'Pendidikan Patriotisme', shirtColor: '#b91c1c', hairColor: '#18181b', skinColor: '#f1c27d', status: 'done' },
  { id: 'admin-11', name: 'Radian', role: 'Admin 11', focus: 'Praktikum Pengembangan Aplikasi Web', shirtColor: '#1d4ed8', hairColor: '#3b2f2f', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-12', name: 'Nathan', role: 'Admin 12', focus: 'Praktikum Pengolahan Citra Digital', shirtColor: '#6d28d9', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'idle' },
];

const state = {
  workspaceName: 'Kantor Operasional',
  autoActivityEnabled: false,
  autoActivityCycle: 0,
  agents: [
    {
      id: 'riko',
      name: 'Riko',
      role: 'CEO',
      focus: 'Saya yang mengatur penuh kendali perusahaan',
      status: 'working',
      location: 'desk', // 'desk' | 'meeting' | 'bed'
      currentTask: 'Mengawasi jalannya seluruh divisi & proyek',
      shirtColor: '#1e293b',
      hairColor: '#111827',
      skinColor: '#f1c27d',
      isCeo: true,
      deskPosition: [-10.5, 0, -6.6],
      deskRotation: 0,
      meetingPosition: [-5.55, 0, -6.4],
      meetingRotation: Math.PI / 2,
      bedPosition: null,
      bedRotation: 0,
    },
    ...ADMIN_DEFS.map((admin, idx) => ({
      ...admin,
      isCeo: false,
      location: 'desk',
      currentTask: `Fokus ke ${admin.focus}`,
      ...getAdminLocations(idx),
    })),
  ],
  tasks: [
    { id: 't1', title: 'Review kendali & target perusahaan', assigneeId: 'riko', status: 'in_progress' },
    { id: 't2', title: 'Materi Sistem Informasi Bisnis', assigneeId: 'admin-1', status: 'in_progress' },
    { id: 't3', title: 'Modul Kriptografi & enkripsi', assigneeId: 'admin-2', status: 'todo' },
    { id: 't4', title: 'Dataset Penambangan Data', assigneeId: 'admin-3', status: 'in_progress' },
    { id: 't5', title: 'Prototype Pemrogaman GIM', assigneeId: 'admin-4', status: 'done' },
    { id: 't6', title: 'Wireframe Antar Muka Pengguna', assigneeId: 'admin-5', status: 'in_progress' },
    { id: 't7', title: 'Praktikum Pengembangan Web', assigneeId: 'admin-11', status: 'in_progress' },
  ],
  hookLogs: [
    {
      id: 'log-init',
      timestamp: new Date().toISOString(),
      agentId: 'riko',
      event: 'Aktif',
      message: 'Riko (CEO) memantau seluruh divisi',
    },
  ],
};

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function addHookLog(agentId, event, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    event,
    message,
  };
  state.hookLogs.unshift(entry);
  if (state.hookLogs.length > 50) {
    state.hookLogs.length = 50;
  }
}

function mapEventToStatus(event) {
  const normalized = String(event || '').toLowerCase();
  if (['pretooluse', 'posttooluse', 'working', 'userpromptsubmit', 'bekerja'].includes(normalized)) {
    return { status: 'working', location: 'desk' };
  }
  if (['notification', 'permissionrequest', 'need_you', 'needs_input', 'butuh_arahan'].includes(normalized)) {
    return { status: 'need_you', location: 'desk' };
  }
  if (['stop', 'subagentstop', 'done', 'completed', 'selesai'].includes(normalized)) {
    return { status: 'done', location: 'desk' };
  }
  if (['meeting', 'rapat'].includes(normalized)) {
    return { status: 'meeting', location: 'meeting' };
  }
  if (['resting', 'sleep', 'tidur', 'istirahat'].includes(normalized)) {
    return { status: 'resting', location: 'bed' };
  }
  if (['idle', 'reset', 'siaga'].includes(normalized)) {
    return { status: 'idle', location: 'desk' };
  }
  return null;
}

function updateAgentStatus(agentId, newStatus, { location, task, focus, eventName, silentBroadcast = false } = {}) {
  const agent = state.agents.find(
    (a) => a.id === agentId || a.name.toLowerCase() === String(agentId).toLowerCase()
  );
  if (!agent) return null;

  agent.status = newStatus;
  if (location) {
    if (location === 'bed' && !agent.bedPosition) {
      agent.location = 'desk';
    } else {
      agent.location = location;
    }
  }
  if (task) agent.currentTask = task;
  if (focus) agent.focus = focus;

  addHookLog(agent.id, eventName || newStatus, task || `${agent.name}: ${newStatus}`);

  if (!silentBroadcast) {
    broadcast({
      type: 'STATE_UPDATE',
      state,
      alert:
        newStatus === 'need_you'
          ? { agentId: agent.id, agentName: agent.name, message: agent.currentTask }
          : null,
    });
  }

  return agent;
}

/**
 * Menjalankan satu putaran aktivitas beragam untuk semua admin (dan CEO).
 * Setiap putaran (setiap 10 detik) memastikan setiap admin berpindah ke kegiatan yang berbeda dari sebelumnya.
 */
const ACTIVITY_POOL = [
  { status: 'working', location: 'desk', label: (f) => `Mengerjakan tugas ${f}` },
  { status: 'meeting', location: 'meeting', label: (f) => `Rapat koordinasi (${f})` },
  { status: 'resting', location: 'bed', label: () => 'Istirahat tidur di kasur' },
  { status: 'need_you', location: 'desk', label: (f) => `Butuh arahan: ${f}` },
  { status: 'done', location: 'desk', label: (f) => `Menyelesaikan modul ${f}` },
];

let autoActivityTimer = null;

function runMixedActivityRound() {
  state.autoActivityCycle += 1;
  const cycle = state.autoActivityCycle;

  state.agents.forEach((agent, idx) => {
    if (agent.isCeo) {
      // CEO bergantian antara ruang kerja CEO dan memimpin rapat di ruang meeting
      const ceoInMeeting = cycle % 2 === 1;
      agent.status = ceoInMeeting ? 'meeting' : 'working';
      agent.location = ceoInMeeting ? 'meeting' : 'desk';
      agent.currentTask = ceoInMeeting
        ? 'Memimpin rapat tim di ruang meeting'
        : 'Mengawasi kendali perusahaan di ruang CEO';
      return;
    }

    // Pastikan kegiatan setiap admin berbeda-beda dan berubah tiap 10 detik
    const poolIdx = (idx + cycle * 2) % ACTIVITY_POOL.length;
    let chosen = ACTIVITY_POOL[poolIdx];
    // Jika kebetulan sama dengan status & lokasi sebelumnya, geser 1 langkah
    if (chosen.status === agent.status && chosen.location === agent.location) {
      chosen = ACTIVITY_POOL[(poolIdx + 1) % ACTIVITY_POOL.length];
    }

    agent.status = chosen.status;
    agent.location = chosen.location;
    agent.currentTask = chosen.label(agent.focus);
  });

  addHookLog('tim', `Putaran #${cycle}`, 'Semua anggota berganti aktivitas (kerja, rapat, istirahat)');
  broadcast({ type: 'STATE_UPDATE', state });
}

function setAutoActivity(enabled) {
  state.autoActivityEnabled = Boolean(enabled);
  if (autoActivityTimer) {
    clearInterval(autoActivityTimer);
    autoActivityTimer = null;
  }

  if (state.autoActivityEnabled) {
    runMixedActivityRound();
    autoActivityTimer = setInterval(runMixedActivityRound, 10000);
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/auto-activity/toggle', (req, res) => {
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !state.autoActivityEnabled;
  setAutoActivity(next);
  res.json({ ok: true, enabled: state.autoActivityEnabled, cycle: state.autoActivityCycle });
});

app.post('/hook', (req, res) => {
  const { agentId = 'admin-1', event = 'working', hook_event_name, focus, task, message } = req.body || {};
  const resolvedEvent = hook_event_name || event;
  const mapped = mapEventToStatus(resolvedEvent) || { status: 'working', location: 'desk' };
  const updated = updateAgentStatus(agentId, mapped.status, {
    location: mapped.location,
    task: task || message,
    focus,
    eventName: resolvedEvent,
  });

  if (!updated) {
    return res.status(404).json({ error: `Anggota '${agentId}' tidak ditemukan` });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/agents/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, task } = req.body || {};
  const mapped = mapEventToStatus(status) || { status: 'idle', location: 'desk' };
  const updated = updateAgentStatus(id, mapped.status, {
    location: mapped.location,
    task,
    eventName: status,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Anggota tidak ditemukan' });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/tasks', (req, res) => {
  const { title, assigneeId = 'admin-1' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Judul tugas wajib diisi' });

  const newTask = {
    id: `t-${Date.now()}`,
    title: String(title).slice(0, 80),
    assigneeId,
    status: 'todo',
  };
  state.tasks.unshift(newTask);
  broadcast({ type: 'STATE_UPDATE', state });
  res.json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tugas tidak ditemukan' });

  task.status = status || task.status;
  if (task.status === 'done') {
    updateAgentStatus(task.assigneeId, 'done', {
      location: 'desk',
      task: `Selesai: ${task.title}`,
      eventName: 'Selesai',
    });
  } else if (task.status === 'in_progress') {
    updateAgentStatus(task.assigneeId, 'working', {
      location: 'desk',
      task: task.title,
      eventName: 'Bekerja',
    });
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
  res.json(task);
});

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_UPDATE', state }));
});

server.listen(PORT, () => {
  console.log(`[Server] Berjalan di http://localhost:${PORT}`);
  console.log(`[WebSocket] Aktif di ws://localhost:${PORT}/ws`);
});

// Koordinat 12 Kursi Meeting (6 sisi belakang + 6 sisi depan)
const ADMIN_CHAIR_XS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const MEETING_CENTER_X = -1.2;
const MEETING_CENTER_Z = -6.5;

// Koordinat 12 Ranjang Tidur (3 kolom x 4 baris)
const BED_COLS = [7.1, 9.6, 12.1];
const BED_ROWS = [-6.8, -3.1, 0.6, 4.3];

function getAdminLocations(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const deskX = -11.0 + col * 4.0;
  const deskZ = -0.5 + row * 3.5;

  const isBackRow = index < 6;
  const chairX = MEETING_CENTER_X + ADMIN_CHAIR_XS[isBackRow ? index : index - 6];
  const chairZ = MEETING_CENTER_Z + (isBackRow ? -0.95 : 1.15);
  const chairRot = isBackRow ? Math.PI : 0;

  const bedCol = index % 3;
  const bedRow = Math.floor(index / 3);
  const bedX = BED_COLS[bedCol];
  const bedZ = BED_ROWS[bedRow];

  return {
    deskPosition: [deskX, 0, deskZ],
    deskRotation: 0,
    meetingPosition: [chairX, 0, chairZ],
    meetingRotation: chairRot,
    bedPosition: [bedX, 0, bedZ],
    bedRotation: 0,
  };
}

const ADMIN_DEFS = [
  { id: 'admin-1', name: 'Doohan', role: 'Admin 1', focus: 'Sistem Informasi Bisnis', shirtColor: '#2563eb', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-2', name: 'Masrur', role: 'Admin 2', focus: 'Kriptografi', shirtColor: '#0284c7', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-3', name: 'Fikri', role: 'Admin 3', focus: 'Penambangan Data', shirtColor: '#0d9488', hairColor: '#18181b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-4', name: 'Febri', role: 'Admin 4', focus: 'Pemrogaman GIM', shirtColor: '#7c3aed', hairColor: '#3f2e21', skinColor: '#ffdbac', status: 'done' },
  { id: 'admin-5', name: 'Dwi', role: 'Admin 5', focus: 'Pengembangan Antar Muka Pengguna', shirtColor: '#db2777', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-6', name: 'Satria', role: 'Admin 6', focus: 'Manajemen Proyek Perangkat Lunak', shirtColor: '#ea580c', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-7', name: 'Yavie', role: 'Admin 7', focus: 'Deep Learning', shirtColor: '#4f46e5', hairColor: '#18181b', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-8', name: 'Aril', role: 'Admin 8', focus: 'Pengembangan Aplikasi Web', shirtColor: '#059669', hairColor: '#292524', skinColor: '#f1c27d', status: 'idle' },
  { id: 'admin-9', name: 'Enggi', role: 'Admin 9', focus: 'Pengolahan Citra Digital', shirtColor: '#0891b2', hairColor: '#1c1917', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-10', name: 'Suryo', role: 'Admin 10', focus: 'Pendidikan Patriotisme', shirtColor: '#b91c1c', hairColor: '#18181b', skinColor: '#f1c27d', status: 'done' },
  { id: 'admin-11', name: 'Radian', role: 'Admin 11', focus: 'Praktikum Pengembangan Aplikasi Web', shirtColor: '#1d4ed8', hairColor: '#3b2f2f', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-12', name: 'Nathan', role: 'Admin 12', focus: 'Praktikum Pengolahan Citra Digital', shirtColor: '#6d28d9', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'idle' },
];

const state = {
  workspaceName: 'Kantor Operasional',
  autoActivityEnabled: false,
  autoActivityCycle: 0,
  agents: [
    {
      id: 'riko',
      name: 'Riko',
      role: 'CEO',
      focus: 'Saya yang mengatur penuh kendali perusahaan',
      status: 'working',
      location: 'desk', // 'desk' | 'meeting' | 'bed'
      currentTask: 'Mengawasi jalannya seluruh divisi & proyek',
      shirtColor: '#1e293b',
      hairColor: '#111827',
      skinColor: '#f1c27d',
      isCeo: true,
      deskPosition: [-10.5, 0, -6.6],
      deskRotation: 0,
      meetingPosition: [-5.55, 0, -6.4],
      meetingRotation: Math.PI / 2,
      bedPosition: null,
      bedRotation: 0,
    },
    ...ADMIN_DEFS.map((admin, idx) => ({
      ...admin,
      isCeo: false,
      location: 'desk',
      currentTask: `Fokus ke ${admin.focus}`,
      ...getAdminLocations(idx),
    })),
  ],
  tasks: [
    { id: 't1', title: 'Review kendali & target perusahaan', assigneeId: 'riko', status: 'in_progress' },
    { id: 't2', title: 'Materi Sistem Informasi Bisnis', assigneeId: 'admin-1', status: 'in_progress' },
    { id: 't3', title: 'Modul Kriptografi & enkripsi', assigneeId: 'admin-2', status: 'todo' },
    { id: 't4', title: 'Dataset Penambangan Data', assigneeId: 'admin-3', status: 'in_progress' },
    { id: 't5', title: 'Prototype Pemrogaman GIM', assigneeId: 'admin-4', status: 'done' },
    { id: 't6', title: 'Wireframe Antar Muka Pengguna', assigneeId: 'admin-5', status: 'in_progress' },
    { id: 't7', title: 'Praktikum Pengembangan Web', assigneeId: 'admin-11', status: 'in_progress' },
  ],
  hookLogs: [
    {
      id: 'log-init',
      timestamp: new Date().toISOString(),
      agentId: 'riko',
      event: 'Aktif',
      message: 'Riko (CEO) memantau seluruh divisi',
    },
  ],
};

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function addHookLog(agentId, event, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    event,
    message,
  };
  state.hookLogs.unshift(entry);
  if (state.hookLogs.length > 50) {
    state.hookLogs.length = 50;
  }
}

function mapEventToStatus(event) {
  const normalized = String(event || '').toLowerCase();
  if (['pretooluse', 'posttooluse', 'working', 'userpromptsubmit', 'bekerja'].includes(normalized)) {
    return { status: 'working', location: 'desk' };
  }
  if (['notification', 'permissionrequest', 'need_you', 'needs_input', 'butuh_arahan'].includes(normalized)) {
    return { status: 'need_you', location: 'desk' };
  }
  if (['stop', 'subagentstop', 'done', 'completed', 'selesai'].includes(normalized)) {
    return { status: 'done', location: 'desk' };
  }
  if (['meeting', 'rapat'].includes(normalized)) {
    return { status: 'meeting', location: 'meeting' };
  }
  if (['resting', 'sleep', 'tidur', 'istirahat'].includes(normalized)) {
    return { status: 'resting', location: 'bed' };
  }
  if (['idle', 'reset', 'siaga'].includes(normalized)) {
    return { status: 'idle', location: 'desk' };
  }
  return null;
}

function updateAgentStatus(agentId, newStatus, { location, task, focus, eventName, silentBroadcast = false } = {}) {
  const agent = state.agents.find(
    (a) => a.id === agentId || a.name.toLowerCase() === String(agentId).toLowerCase()
  );
  if (!agent) return null;

  agent.status = newStatus;
  if (location) {
    if (location === 'bed' && !agent.bedPosition) {
      agent.location = 'desk';
    } else {
      agent.location = location;
    }
  }
  if (task) agent.currentTask = task;
  if (focus) agent.focus = focus;

  addHookLog(agent.id, eventName || newStatus, task || `${agent.name}: ${newStatus}`);

  if (!silentBroadcast) {
    broadcast({
      type: 'STATE_UPDATE',
      state,
      alert:
        newStatus === 'need_you'
          ? { agentId: agent.id, agentName: agent.name, message: agent.currentTask }
          : null,
    });
  }

  return agent;
}

/**
 * Menjalankan satu putaran aktivitas beragam untuk semua admin (dan CEO).
 * Setiap putaran (setiap 10 detik) memastikan setiap admin berpindah ke kegiatan yang berbeda dari sebelumnya.
 */
const ACTIVITY_POOL = [
  { status: 'working', location: 'desk', label: (f) => `Mengerjakan tugas ${f}` },
  { status: 'meeting', location: 'meeting', label: (f) => `Rapat koordinasi (${f})` },
  { status: 'resting', location: 'bed', label: () => 'Istirahat tidur di kasur' },
  { status: 'need_you', location: 'desk', label: (f) => `Butuh arahan: ${f}` },
  { status: 'done', location: 'desk', label: (f) => `Menyelesaikan modul ${f}` },
];

let autoActivityTimer = null;

function runMixedActivityRound() {
  state.autoActivityCycle += 1;
  const cycle = state.autoActivityCycle;

  state.agents.forEach((agent, idx) => {
    if (agent.isCeo) {
      // CEO bergantian antara ruang kerja CEO dan memimpin rapat di ruang meeting
      const ceoInMeeting = cycle % 2 === 1;
      agent.status = ceoInMeeting ? 'meeting' : 'working';
      agent.location = ceoInMeeting ? 'meeting' : 'desk';
      agent.currentTask = ceoInMeeting
        ? 'Memimpin rapat tim di ruang meeting'
        : 'Mengawasi kendali perusahaan di ruang CEO';
      return;
    }

    // Pastikan kegiatan setiap admin berbeda-beda dan berubah tiap 10 detik
    const poolIdx = (idx + cycle * 2) % ACTIVITY_POOL.length;
    let chosen = ACTIVITY_POOL[poolIdx];
    // Jika kebetulan sama dengan status & lokasi sebelumnya, geser 1 langkah
    if (chosen.status === agent.status && chosen.location === agent.location) {
      chosen = ACTIVITY_POOL[(poolIdx + 1) % ACTIVITY_POOL.length];
    }

    agent.status = chosen.status;
    agent.location = chosen.location;
    agent.currentTask = chosen.label(agent.focus);
  });

  addHookLog('tim', `Putaran #${cycle}`, 'Semua anggota berganti aktivitas (kerja, rapat, istirahat)');
  broadcast({ type: 'STATE_UPDATE', state });
}

function setAutoActivity(enabled) {
  state.autoActivityEnabled = Boolean(enabled);
  if (autoActivityTimer) {
    clearInterval(autoActivityTimer);
    autoActivityTimer = null;
  }

  if (state.autoActivityEnabled) {
    runMixedActivityRound();
    autoActivityTimer = setInterval(runMixedActivityRound, 10000);
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/auto-activity/toggle', (req, res) => {
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !state.autoActivityEnabled;
  setAutoActivity(next);
  res.json({ ok: true, enabled: state.autoActivityEnabled, cycle: state.autoActivityCycle });
});

app.post('/hook', (req, res) => {
  const { agentId = 'admin-1', event = 'working', hook_event_name, focus, task, message } = req.body || {};
  const resolvedEvent = hook_event_name || event;
  const mapped = mapEventToStatus(resolvedEvent) || { status: 'working', location: 'desk' };
  const updated = updateAgentStatus(agentId, mapped.status, {
    location: mapped.location,
    task: task || message,
    focus,
    eventName: resolvedEvent,
  });

  if (!updated) {
    return res.status(404).json({ error: `Anggota '${agentId}' tidak ditemukan` });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/agents/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, task } = req.body || {};
  const mapped = mapEventToStatus(status) || { status: 'idle', location: 'desk' };
  const updated = updateAgentStatus(id, mapped.status, {
    location: mapped.location,
    task,
    eventName: status,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Anggota tidak ditemukan' });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/tasks', (req, res) => {
  const { title, assigneeId = 'admin-1' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Judul tugas wajib diisi' });

  const newTask = {
    id: `t-${Date.now()}`,
    title: String(title).slice(0, 80),
    assigneeId,
    status: 'todo',
  };
  state.tasks.unshift(newTask);
  broadcast({ type: 'STATE_UPDATE', state });
  res.json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tugas tidak ditemukan' });

  task.status = status || task.status;
  if (task.status === 'done') {
    updateAgentStatus(task.assigneeId, 'done', {
      location: 'desk',
      task: `Selesai: ${task.title}`,
      eventName: 'Selesai',
    });
  } else if (task.status === 'in_progress') {
    updateAgentStatus(task.assigneeId, 'working', {
      location: 'desk',
      task: task.title,
      eventName: 'Bekerja',
    });
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
  res.json(task);
});

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_UPDATE', state }));
});

server.listen(PORT, () => {
  console.log(`[Server] Berjalan di http://localhost:${PORT}`);
  console.log(`[WebSocket] Aktif di ws://localhost:${PORT}/ws`);
});
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Koordinat 12 Kursi Meeting (6 sisi belakang + 6 sisi depan)
const ADMIN_CHAIR_XS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const MEETING_CENTER_X = -1.2;
const MEETING_CENTER_Z = -6.5;

// Koordinat 12 Ranjang Tidur (3 kolom x 4 baris)
const BED_COLS = [7.1, 9.6, 12.1];
const BED_ROWS = [-6.8, -3.1, 0.6, 4.3];

function getAdminLocations(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const deskX = -11.0 + col * 4.0;
  const deskZ = -0.5 + row * 3.5;

  const isBackRow = index < 6;
  const chairX = MEETING_CENTER_X + ADMIN_CHAIR_XS[isBackRow ? index : index - 6];
  const chairZ = MEETING_CENTER_Z + (isBackRow ? -0.95 : 1.15);
  const chairRot = isBackRow ? Math.PI : 0;

  const bedCol = index % 3;
  const bedRow = Math.floor(index / 3);
  const bedX = BED_COLS[bedCol];
  const bedZ = BED_ROWS[bedRow];

  return {
    deskPosition: [deskX, 0, deskZ],
    deskRotation: 0,
    meetingPosition: [chairX, 0, chairZ],
    meetingRotation: chairRot,
    bedPosition: [bedX, 0, bedZ],
    bedRotation: 0,
  };
}

const ADMIN_DEFS = [
  { id: 'admin-1', name: 'Doohan', role: 'Admin 1', focus: 'Sistem Informasi Bisnis', shirtColor: '#2563eb', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-2', name: 'Masrur', role: 'Admin 2', focus: 'Kriptografi', shirtColor: '#0284c7', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-3', name: 'Fikri', role: 'Admin 3', focus: 'Penambangan Data', shirtColor: '#0d9488', hairColor: '#18181b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-4', name: 'Febri', role: 'Admin 4', focus: 'Pemrogaman GIM', shirtColor: '#7c3aed', hairColor: '#3f2e21', skinColor: '#ffdbac', status: 'done' },
  { id: 'admin-5', name: 'Dwi', role: 'Admin 5', focus: 'Pengembangan Antar Muka Pengguna', shirtColor: '#db2777', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-6', name: 'Satria', role: 'Admin 6', focus: 'Manajemen Proyek Perangkat Lunak', shirtColor: '#ea580c', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-7', name: 'Yavie', role: 'Admin 7', focus: 'Deep Learning', shirtColor: '#4f46e5', hairColor: '#18181b', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-8', name: 'Aril', role: 'Admin 8', focus: 'Pengembangan Aplikasi Web', shirtColor: '#059669', hairColor: '#292524', skinColor: '#f1c27d', status: 'idle' },
  { id: 'admin-9', name: 'Enggi', role: 'Admin 9', focus: 'Pengolahan Citra Digital', shirtColor: '#0891b2', hairColor: '#1c1917', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-10', name: 'Suryo', role: 'Admin 10', focus: 'Pendidikan Patriotisme', shirtColor: '#b91c1c', hairColor: '#18181b', skinColor: '#f1c27d', status: 'done' },
  { id: 'admin-11', name: 'Radian', role: 'Admin 11', focus: 'Praktikum Pengembangan Aplikasi Web', shirtColor: '#1d4ed8', hairColor: '#3b2f2f', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-12', name: 'Nathan', role: 'Admin 12', focus: 'Praktikum Pengolahan Citra Digital', shirtColor: '#6d28d9', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'idle' },
];

const state = {
  workspaceName: 'Kantor Operasional',
  autoActivityEnabled: false,
  autoActivityCycle: 0,
  agents: [
    {
      id: 'riko',
      name: 'Riko',
      role: 'CEO',
      focus: 'Saya yang mengatur penuh kendali perusahaan',
      status: 'working',
      location: 'desk', // 'desk' | 'meeting' | 'bed'
      currentTask: 'Mengawasi jalannya seluruh divisi & proyek',
      shirtColor: '#1e293b',
      hairColor: '#111827',
      skinColor: '#f1c27d',
      isCeo: true,
      deskPosition: [-10.5, 0, -6.6],
      deskRotation: 0,
      meetingPosition: [-5.55, 0, -6.4],
      meetingRotation: Math.PI / 2,
      bedPosition: null,
      bedRotation: 0,
    },
    ...ADMIN_DEFS.map((admin, idx) => ({
      ...admin,
      isCeo: false,
      location: 'desk',
      currentTask: `Fokus ke ${admin.focus}`,
      ...getAdminLocations(idx),
    })),
  ],
  tasks: [
    { id: 't1', title: 'Review kendali & target perusahaan', assigneeId: 'riko', status: 'in_progress' },
    { id: 't2', title: 'Materi Sistem Informasi Bisnis', assigneeId: 'admin-1', status: 'in_progress' },
    { id: 't3', title: 'Modul Kriptografi & enkripsi', assigneeId: 'admin-2', status: 'todo' },
    { id: 't4', title: 'Dataset Penambangan Data', assigneeId: 'admin-3', status: 'in_progress' },
    { id: 't5', title: 'Prototype Pemrogaman GIM', assigneeId: 'admin-4', status: 'done' },
    { id: 't6', title: 'Wireframe Antar Muka Pengguna', assigneeId: 'admin-5', status: 'in_progress' },
    { id: 't7', title: 'Praktikum Pengembangan Web', assigneeId: 'admin-11', status: 'in_progress' },
  ],
  hookLogs: [
    {
      id: 'log-init',
      timestamp: new Date().toISOString(),
      agentId: 'riko',
      event: 'Aktif',
      message: 'Riko (CEO) memantau seluruh divisi',
    },
  ],
};

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function addHookLog(agentId, event, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    event,
    message,
  };
  state.hookLogs.unshift(entry);
  if (state.hookLogs.length > 50) {
    state.hookLogs.length = 50;
  }
}

function mapEventToStatus(event) {
  const normalized = String(event || '').toLowerCase();
  if (['pretooluse', 'posttooluse', 'working', 'userpromptsubmit', 'bekerja'].includes(normalized)) {
    return { status: 'working', location: 'desk' };
  }
  if (['notification', 'permissionrequest', 'need_you', 'needs_input', 'butuh_arahan'].includes(normalized)) {
    return { status: 'need_you', location: 'desk' };
  }
  if (['stop', 'subagentstop', 'done', 'completed', 'selesai'].includes(normalized)) {
    return { status: 'done', location: 'desk' };
  }
  if (['meeting', 'rapat'].includes(normalized)) {
    return { status: 'meeting', location: 'meeting' };
  }
  if (['resting', 'sleep', 'tidur', 'istirahat'].includes(normalized)) {
    return { status: 'resting', location: 'bed' };
  }
  if (['idle', 'reset', 'siaga'].includes(normalized)) {
    return { status: 'idle', location: 'desk' };
  }
  return null;
}

function updateAgentStatus(agentId, newStatus, { location, task, focus, eventName, silentBroadcast = false } = {}) {
  const agent = state.agents.find(
    (a) => a.id === agentId || a.name.toLowerCase() === String(agentId).toLowerCase()
  );
  if (!agent) return null;

  agent.status = newStatus;
  if (location) {
    if (location === 'bed' && !agent.bedPosition) {
      agent.location = 'desk';
    } else {
      agent.location = location;
    }
  }
  if (task) agent.currentTask = task;
  if (focus) agent.focus = focus;

  addHookLog(agent.id, eventName || newStatus, task || `${agent.name}: ${newStatus}`);

  if (!silentBroadcast) {
    broadcast({
      type: 'STATE_UPDATE',
      state,
      alert:
        newStatus === 'need_you'
          ? { agentId: agent.id, agentName: agent.name, message: agent.currentTask }
          : null,
    });
  }

  return agent;
}

/**
 * Menjalankan satu putaran aktivitas beragam untuk semua admin (dan CEO).
 * Setiap putaran (setiap 10 detik) memastikan setiap admin berpindah ke kegiatan yang berbeda dari sebelumnya.
 */
const ACTIVITY_POOL = [
  { status: 'working', location: 'desk', label: (f) => `Mengerjakan tugas ${f}` },
  { status: 'meeting', location: 'meeting', label: (f) => `Rapat koordinasi (${f})` },
  { status: 'resting', location: 'bed', label: () => 'Istirahat tidur di kasur' },
  { status: 'need_you', location: 'desk', label: (f) => `Butuh arahan: ${f}` },
  { status: 'done', location: 'desk', label: (f) => `Menyelesaikan modul ${f}` },
];

let autoActivityTimer = null;

function runMixedActivityRound() {
  state.autoActivityCycle += 1;
  const cycle = state.autoActivityCycle;

  state.agents.forEach((agent, idx) => {
    if (agent.isCeo) {
      // CEO bergantian antara ruang kerja CEO dan memimpin rapat di ruang meeting
      const ceoInMeeting = cycle % 2 === 1;
      agent.status = ceoInMeeting ? 'meeting' : 'working';
      agent.location = ceoInMeeting ? 'meeting' : 'desk';
      agent.currentTask = ceoInMeeting
        ? 'Memimpin rapat tim di ruang meeting'
        : 'Mengawasi kendali perusahaan di ruang CEO';
      return;
    }

    // Pastikan kegiatan setiap admin berbeda-beda dan berubah tiap 10 detik
    const poolIdx = (idx + cycle * 2) % ACTIVITY_POOL.length;
    let chosen = ACTIVITY_POOL[poolIdx];
    // Jika kebetulan sama dengan status & lokasi sebelumnya, geser 1 langkah
    if (chosen.status === agent.status && chosen.location === agent.location) {
      chosen = ACTIVITY_POOL[(poolIdx + 1) % ACTIVITY_POOL.length];
    }

    agent.status = chosen.status;
    agent.location = chosen.location;
    agent.currentTask = chosen.label(agent.focus);
  });

  addHookLog('tim', `Putaran #${cycle}`, 'Semua anggota berganti aktivitas (kerja, rapat, istirahat)');
  broadcast({ type: 'STATE_UPDATE', state });
}

function setAutoActivity(enabled) {
  state.autoActivityEnabled = Boolean(enabled);
  if (autoActivityTimer) {
    clearInterval(autoActivityTimer);
    autoActivityTimer = null;
  }

  if (state.autoActivityEnabled) {
    runMixedActivityRound();
    autoActivityTimer = setInterval(runMixedActivityRound, 10000);
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/auto-activity/toggle', (req, res) => {
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !state.autoActivityEnabled;
  setAutoActivity(next);
  res.json({ ok: true, enabled: state.autoActivityEnabled, cycle: state.autoActivityCycle });
});

app.post('/hook', (req, res) => {
  const { agentId = 'admin-1', event = 'working', hook_event_name, focus, task, message } = req.body || {};
  const resolvedEvent = hook_event_name || event;
  const mapped = mapEventToStatus(resolvedEvent) || { status: 'working', location: 'desk' };
  const updated = updateAgentStatus(agentId, mapped.status, {
    location: mapped.location,
    task: task || message,
    focus,
    eventName: resolvedEvent,
  });

  if (!updated) {
    return res.status(404).json({ error: `Anggota '${agentId}' tidak ditemukan` });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/agents/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, task } = req.body || {};
  const mapped = mapEventToStatus(status) || { status: 'idle', location: 'desk' };
  const updated = updateAgentStatus(id, mapped.status, {
    location: mapped.location,
    task,
    eventName: status,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Anggota tidak ditemukan' });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/tasks', (req, res) => {
  const { title, assigneeId = 'admin-1' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Judul tugas wajib diisi' });

  const newTask = {
    id: `t-${Date.now()}`,
    title: String(title).slice(0, 80),
    assigneeId,
    status: 'todo',
  };
  state.tasks.unshift(newTask);
  broadcast({ type: 'STATE_UPDATE', state });
  res.json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tugas tidak ditemukan' });

  task.status = status || task.status;
  if (task.status === 'done') {
    updateAgentStatus(task.assigneeId, 'done', {
      location: 'desk',
      task: `Selesai: ${task.title}`,
      eventName: 'Selesai',
    });
  } else if (task.status === 'in_progress') {
    updateAgentStatus(task.assigneeId, 'working', {
      location: 'desk',
      task: task.title,
      eventName: 'Bekerja',
    });
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
  res.json(task);
});

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_UPDATE', state }));
});

server.listen(PORT, () => {
  console.log(`[Server] Berjalan di http://localhost:${PORT}`);
  console.log(`[WebSocket] Aktif di ws://localhost:${PORT}/ws`);
});
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Koordinat 12 Kursi Meeting (6 sisi belakang + 6 sisi depan)
const ADMIN_CHAIR_XS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const MEETING_CENTER_X = -1.2;
const MEETING_CENTER_Z = -6.5;

// Koordinat 12 Ranjang Tidur (3 kolom x 4 baris)
const BED_COLS = [7.1, 9.6, 12.1];
const BED_ROWS = [-6.8, -3.1, 0.6, 4.3];

function getAdminLocations(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const deskX = -11.0 + col * 4.0;
  const deskZ = -0.5 + row * 3.5;

  const isBackRow = index < 6;
  const chairX = MEETING_CENTER_X + ADMIN_CHAIR_XS[isBackRow ? index : index - 6];
  const chairZ = MEETING_CENTER_Z + (isBackRow ? -0.95 : 1.15);
  const chairRot = isBackRow ? Math.PI : 0;

  const bedCol = index % 3;
  const bedRow = Math.floor(index / 3);
  const bedX = BED_COLS[bedCol];
  const bedZ = BED_ROWS[bedRow];

  return {
    deskPosition: [deskX, 0, deskZ],
    deskRotation: 0,
    meetingPosition: [chairX, 0, chairZ],
    meetingRotation: chairRot,
    bedPosition: [bedX, 0, bedZ],
    bedRotation: 0,
  };
}

const ADMIN_DEFS = [
  { id: 'admin-1', name: 'Doohan', role: 'Admin 1', focus: 'Sistem Informasi Bisnis', shirtColor: '#2563eb', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-2', name: 'Masrur', role: 'Admin 2', focus: 'Kriptografi', shirtColor: '#0284c7', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-3', name: 'Fikri', role: 'Admin 3', focus: 'Penambangan Data', shirtColor: '#0d9488', hairColor: '#18181b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-4', name: 'Febri', role: 'Admin 4', focus: 'Pemrogaman GIM', shirtColor: '#7c3aed', hairColor: '#3f2e21', skinColor: '#ffdbac', status: 'done' },
  { id: 'admin-5', name: 'Dwi', role: 'Admin 5', focus: 'Pengembangan Antar Muka Pengguna', shirtColor: '#db2777', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-6', name: 'Satria', role: 'Admin 6', focus: 'Manajemen Proyek Perangkat Lunak', shirtColor: '#ea580c', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-7', name: 'Yavie', role: 'Admin 7', focus: 'Deep Learning', shirtColor: '#4f46e5', hairColor: '#18181b', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-8', name: 'Aril', role: 'Admin 8', focus: 'Pengembangan Aplikasi Web', shirtColor: '#059669', hairColor: '#292524', skinColor: '#f1c27d', status: 'idle' },
  { id: 'admin-9', name: 'Enggi', role: 'Admin 9', focus: 'Pengolahan Citra Digital', shirtColor: '#0891b2', hairColor: '#1c1917', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-10', name: 'Suryo', role: 'Admin 10', focus: 'Pendidikan Patriotisme', shirtColor: '#b91c1c', hairColor: '#18181b', skinColor: '#f1c27d', status: 'done' },
  { id: 'admin-11', name: 'Radian', role: 'Admin 11', focus: 'Praktikum Pengembangan Aplikasi Web', shirtColor: '#1d4ed8', hairColor: '#3b2f2f', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-12', name: 'Nathan', role: 'Admin 12', focus: 'Praktikum Pengolahan Citra Digital', shirtColor: '#6d28d9', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'idle' },
];

const state = {
  workspaceName: 'Kantor Operasional',
  autoActivityEnabled: false,
  autoActivityCycle: 0,
  agents: [
    {
      id: 'riko',
      name: 'Riko',
      role: 'CEO',
      focus: 'Saya yang mengatur penuh kendali perusahaan',
      status: 'working',
      location: 'desk', // 'desk' | 'meeting' | 'bed'
      currentTask: 'Mengawasi jalannya seluruh divisi & proyek',
      shirtColor: '#1e293b',
      hairColor: '#111827',
      skinColor: '#f1c27d',
      isCeo: true,
      deskPosition: [-10.5, 0, -6.6],
      deskRotation: 0,
      meetingPosition: [-5.55, 0, -6.4],
      meetingRotation: Math.PI / 2,
      bedPosition: null,
      bedRotation: 0,
    },
    ...ADMIN_DEFS.map((admin, idx) => ({
      ...admin,
      isCeo: false,
      location: 'desk',
      currentTask: `Fokus ke ${admin.focus}`,
      ...getAdminLocations(idx),
    })),
  ],
  tasks: [
    { id: 't1', title: 'Review kendali & target perusahaan', assigneeId: 'riko', status: 'in_progress' },
    { id: 't2', title: 'Materi Sistem Informasi Bisnis', assigneeId: 'admin-1', status: 'in_progress' },
    { id: 't3', title: 'Modul Kriptografi & enkripsi', assigneeId: 'admin-2', status: 'todo' },
    { id: 't4', title: 'Dataset Penambangan Data', assigneeId: 'admin-3', status: 'in_progress' },
    { id: 't5', title: 'Prototype Pemrogaman GIM', assigneeId: 'admin-4', status: 'done' },
    { id: 't6', title: 'Wireframe Antar Muka Pengguna', assigneeId: 'admin-5', status: 'in_progress' },
    { id: 't7', title: 'Praktikum Pengembangan Web', assigneeId: 'admin-11', status: 'in_progress' },
  ],
  hookLogs: [
    {
      id: 'log-init',
      timestamp: new Date().toISOString(),
      agentId: 'riko',
      event: 'Aktif',
      message: 'Riko (CEO) memantau seluruh divisi',
    },
  ],
};

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function addHookLog(agentId, event, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    event,
    message,
  };
  state.hookLogs.unshift(entry);
  if (state.hookLogs.length > 50) {
    state.hookLogs.length = 50;
  }
}

function mapEventToStatus(event) {
  const normalized = String(event || '').toLowerCase();
  if (['pretooluse', 'posttooluse', 'working', 'userpromptsubmit', 'bekerja'].includes(normalized)) {
    return { status: 'working', location: 'desk' };
  }
  if (['notification', 'permissionrequest', 'need_you', 'needs_input', 'butuh_arahan'].includes(normalized)) {
    return { status: 'need_you', location: 'desk' };
  }
  if (['stop', 'subagentstop', 'done', 'completed', 'selesai'].includes(normalized)) {
    return { status: 'done', location: 'desk' };
  }
  if (['meeting', 'rapat'].includes(normalized)) {
    return { status: 'meeting', location: 'meeting' };
  }
  if (['resting', 'sleep', 'tidur', 'istirahat'].includes(normalized)) {
    return { status: 'resting', location: 'bed' };
  }
  if (['idle', 'reset', 'siaga'].includes(normalized)) {
    return { status: 'idle', location: 'desk' };
  }
  return null;
}

function updateAgentStatus(agentId, newStatus, { location, task, focus, eventName, silentBroadcast = false } = {}) {
  const agent = state.agents.find(
    (a) => a.id === agentId || a.name.toLowerCase() === String(agentId).toLowerCase()
  );
  if (!agent) return null;

  agent.status = newStatus;
  if (location) {
    if (location === 'bed' && !agent.bedPosition) {
      agent.location = 'desk';
    } else {
      agent.location = location;
    }
  }
  if (task) agent.currentTask = task;
  if (focus) agent.focus = focus;

  addHookLog(agent.id, eventName || newStatus, task || `${agent.name}: ${newStatus}`);

  if (!silentBroadcast) {
    broadcast({
      type: 'STATE_UPDATE',
      state,
      alert:
        newStatus === 'need_you'
          ? { agentId: agent.id, agentName: agent.name, message: agent.currentTask }
          : null,
    });
  }

  return agent;
}

/**
 * Menjalankan satu putaran aktivitas beragam untuk semua admin (dan CEO).
 * Setiap putaran (setiap 10 detik) memastikan setiap admin berpindah ke kegiatan yang berbeda dari sebelumnya.
 */
const ACTIVITY_POOL = [
  { status: 'working', location: 'desk', label: (f) => `Mengerjakan tugas ${f}` },
  { status: 'meeting', location: 'meeting', label: (f) => `Rapat koordinasi (${f})` },
  { status: 'resting', location: 'bed', label: () => 'Istirahat tidur di kasur' },
  { status: 'need_you', location: 'desk', label: (f) => `Butuh arahan: ${f}` },
  { status: 'done', location: 'desk', label: (f) => `Menyelesaikan modul ${f}` },
];

let autoActivityTimer = null;

function runMixedActivityRound() {
  state.autoActivityCycle += 1;
  const cycle = state.autoActivityCycle;

  state.agents.forEach((agent, idx) => {
    if (agent.isCeo) {
      // CEO bergantian antara ruang kerja CEO dan memimpin rapat di ruang meeting
      const ceoInMeeting = cycle % 2 === 1;
      agent.status = ceoInMeeting ? 'meeting' : 'working';
      agent.location = ceoInMeeting ? 'meeting' : 'desk';
      agent.currentTask = ceoInMeeting
        ? 'Memimpin rapat tim di ruang meeting'
        : 'Mengawasi kendali perusahaan di ruang CEO';
      return;
    }

    // Pastikan kegiatan setiap admin berbeda-beda dan berubah tiap 10 detik
    const poolIdx = (idx + cycle * 2) % ACTIVITY_POOL.length;
    let chosen = ACTIVITY_POOL[poolIdx];
    // Jika kebetulan sama dengan status & lokasi sebelumnya, geser 1 langkah
    if (chosen.status === agent.status && chosen.location === agent.location) {
      chosen = ACTIVITY_POOL[(poolIdx + 1) % ACTIVITY_POOL.length];
    }

    agent.status = chosen.status;
    agent.location = chosen.location;
    agent.currentTask = chosen.label(agent.focus);
  });

  addHookLog('tim', `Putaran #${cycle}`, 'Semua anggota berganti aktivitas (kerja, rapat, istirahat)');
  broadcast({ type: 'STATE_UPDATE', state });
}

function setAutoActivity(enabled) {
  state.autoActivityEnabled = Boolean(enabled);
  if (autoActivityTimer) {
    clearInterval(autoActivityTimer);
    autoActivityTimer = null;
  }

  if (state.autoActivityEnabled) {
    runMixedActivityRound();
    autoActivityTimer = setInterval(runMixedActivityRound, 10000);
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/auto-activity/toggle', (req, res) => {
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !state.autoActivityEnabled;
  setAutoActivity(next);
  res.json({ ok: true, enabled: state.autoActivityEnabled, cycle: state.autoActivityCycle });
});

app.post('/hook', (req, res) => {
  const { agentId = 'admin-1', event = 'working', hook_event_name, focus, task, message } = req.body || {};
  const resolvedEvent = hook_event_name || event;
  const mapped = mapEventToStatus(resolvedEvent) || { status: 'working', location: 'desk' };
  const updated = updateAgentStatus(agentId, mapped.status, {
    location: mapped.location,
    task: task || message,
    focus,
    eventName: resolvedEvent,
  });

  if (!updated) {
    return res.status(404).json({ error: `Anggota '${agentId}' tidak ditemukan` });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/agents/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, task } = req.body || {};
  const mapped = mapEventToStatus(status) || { status: 'idle', location: 'desk' };
  const updated = updateAgentStatus(id, mapped.status, {
    location: mapped.location,
    task,
    eventName: status,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Anggota tidak ditemukan' });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/tasks', (req, res) => {
  const { title, assigneeId = 'admin-1' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Judul tugas wajib diisi' });

  const newTask = {
    id: `t-${Date.now()}`,
    title: String(title).slice(0, 80),
    assigneeId,
    status: 'todo',
  };
  state.tasks.unshift(newTask);
  broadcast({ type: 'STATE_UPDATE', state });
  res.json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tugas tidak ditemukan' });

  task.status = status || task.status;
  if (task.status === 'done') {
    updateAgentStatus(task.assigneeId, 'done', {
      location: 'desk',
      task: `Selesai: ${task.title}`,
      eventName: 'Selesai',
    });
  } else if (task.status === 'in_progress') {
    updateAgentStatus(task.assigneeId, 'working', {
      location: 'desk',
      task: task.title,
      eventName: 'Bekerja',
    });
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
  res.json(task);
});

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_UPDATE', state }));
});

server.listen(PORT, () => {
  console.log(`[Server] Berjalan di http://localhost:${PORT}`);
  console.log(`[WebSocket] Aktif di ws://localhost:${PORT}/ws`);
});
import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Koordinat 12 Kursi Meeting (6 sisi belakang + 6 sisi depan)
const ADMIN_CHAIR_XS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const MEETING_CENTER_X = -1.2;
const MEETING_CENTER_Z = -6.5;

// Koordinat 12 Ranjang Tidur (3 kolom x 4 baris)
const BED_COLS = [7.1, 9.6, 12.1];
const BED_ROWS = [-6.8, -3.1, 0.6, 4.3];

function getAdminLocations(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const deskX = -11.0 + col * 4.0;
  const deskZ = -0.5 + row * 3.5;

  const isBackRow = index < 6;
  const chairX = MEETING_CENTER_X + ADMIN_CHAIR_XS[isBackRow ? index : index - 6];
  const chairZ = MEETING_CENTER_Z + (isBackRow ? -0.95 : 1.15);
  const chairRot = isBackRow ? Math.PI : 0;

  const bedCol = index % 3;
  const bedRow = Math.floor(index / 3);
  const bedX = BED_COLS[bedCol];
  const bedZ = BED_ROWS[bedRow];

  return {
    deskPosition: [deskX, 0, deskZ],
    deskRotation: 0,
    meetingPosition: [chairX, 0, chairZ],
    meetingRotation: chairRot,
    bedPosition: [bedX, 0, bedZ],
    bedRotation: 0,
  };
}

const ADMIN_DEFS = [
  { id: 'admin-1', name: 'Doohan', role: 'Admin 1', focus: 'Sistem Informasi Bisnis', shirtColor: '#2563eb', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-2', name: 'Masrur', role: 'Admin 2', focus: 'Kriptografi', shirtColor: '#0284c7', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-3', name: 'Fikri', role: 'Admin 3', focus: 'Penambangan Data', shirtColor: '#0d9488', hairColor: '#18181b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-4', name: 'Febri', role: 'Admin 4', focus: 'Pemrogaman GIM', shirtColor: '#7c3aed', hairColor: '#3f2e21', skinColor: '#ffdbac', status: 'done' },
  { id: 'admin-5', name: 'Dwi', role: 'Admin 5', focus: 'Pengembangan Antar Muka Pengguna', shirtColor: '#db2777', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'working' },
  { id: 'admin-6', name: 'Satria', role: 'Admin 6', focus: 'Manajemen Proyek Perangkat Lunak', shirtColor: '#ea580c', hairColor: '#27272a', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-7', name: 'Yavie', role: 'Admin 7', focus: 'Deep Learning', shirtColor: '#4f46e5', hairColor: '#18181b', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-8', name: 'Aril', role: 'Admin 8', focus: 'Pengembangan Aplikasi Web', shirtColor: '#059669', hairColor: '#292524', skinColor: '#f1c27d', status: 'idle' },
  { id: 'admin-9', name: 'Enggi', role: 'Admin 9', focus: 'Pengolahan Citra Digital', shirtColor: '#0891b2', hairColor: '#1c1917', skinColor: '#e0ac69', status: 'idle' },
  { id: 'admin-10', name: 'Suryo', role: 'Admin 10', focus: 'Pendidikan Patriotisme', shirtColor: '#b91c1c', hairColor: '#18181b', skinColor: '#f1c27d', status: 'done' },
  { id: 'admin-11', name: 'Radian', role: 'Admin 11', focus: 'Praktikum Pengembangan Aplikasi Web', shirtColor: '#1d4ed8', hairColor: '#3b2f2f', skinColor: '#ffdbac', status: 'working' },
  { id: 'admin-12', name: 'Nathan', role: 'Admin 12', focus: 'Praktikum Pengolahan Citra Digital', shirtColor: '#6d28d9', hairColor: '#1e293b', skinColor: '#f1c27d', status: 'idle' },
];

const state = {
  workspaceName: 'Kantor Operasional',
  autoActivityEnabled: false,
  autoActivityCycle: 0,
  agents: [
    {
      id: 'riko',
      name: 'Riko',
      role: 'CEO',
      focus: 'Saya yang mengatur penuh kendali perusahaan',
      status: 'working',
      location: 'desk', // 'desk' | 'meeting' | 'bed'
      currentTask: 'Mengawasi jalannya seluruh divisi & proyek',
      shirtColor: '#1e293b',
      hairColor: '#111827',
      skinColor: '#f1c27d',
      isCeo: true,
      deskPosition: [-10.5, 0, -6.6],
      deskRotation: 0,
      meetingPosition: [-5.55, 0, -6.4],
      meetingRotation: Math.PI / 2,
      bedPosition: null,
      bedRotation: 0,
    },
    ...ADMIN_DEFS.map((admin, idx) => ({
      ...admin,
      isCeo: false,
      location: 'desk',
      currentTask: `Fokus ke ${admin.focus}`,
      ...getAdminLocations(idx),
    })),
  ],
  tasks: [
    { id: 't1', title: 'Review kendali & target perusahaan', assigneeId: 'riko', status: 'in_progress' },
    { id: 't2', title: 'Materi Sistem Informasi Bisnis', assigneeId: 'admin-1', status: 'in_progress' },
    { id: 't3', title: 'Modul Kriptografi & enkripsi', assigneeId: 'admin-2', status: 'todo' },
    { id: 't4', title: 'Dataset Penambangan Data', assigneeId: 'admin-3', status: 'in_progress' },
    { id: 't5', title: 'Prototype Pemrogaman GIM', assigneeId: 'admin-4', status: 'done' },
    { id: 't6', title: 'Wireframe Antar Muka Pengguna', assigneeId: 'admin-5', status: 'in_progress' },
    { id: 't7', title: 'Praktikum Pengembangan Web', assigneeId: 'admin-11', status: 'in_progress' },
  ],
  hookLogs: [
    {
      id: 'log-init',
      timestamp: new Date().toISOString(),
      agentId: 'riko',
      event: 'Aktif',
      message: 'Riko (CEO) memantau seluruh divisi',
    },
  ],
};

function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

function addHookLog(agentId, event, message) {
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    agentId,
    event,
    message,
  };
  state.hookLogs.unshift(entry);
  if (state.hookLogs.length > 50) {
    state.hookLogs.length = 50;
  }
}

function mapEventToStatus(event) {
  const normalized = String(event || '').toLowerCase();
  if (['pretooluse', 'posttooluse', 'working', 'userpromptsubmit', 'bekerja'].includes(normalized)) {
    return { status: 'working', location: 'desk' };
  }
  if (['notification', 'permissionrequest', 'need_you', 'needs_input', 'butuh_arahan'].includes(normalized)) {
    return { status: 'need_you', location: 'desk' };
  }
  if (['stop', 'subagentstop', 'done', 'completed', 'selesai'].includes(normalized)) {
    return { status: 'done', location: 'desk' };
  }
  if (['meeting', 'rapat'].includes(normalized)) {
    return { status: 'meeting', location: 'meeting' };
  }
  if (['resting', 'sleep', 'tidur', 'istirahat'].includes(normalized)) {
    return { status: 'resting', location: 'bed' };
  }
  if (['idle', 'reset', 'siaga'].includes(normalized)) {
    return { status: 'idle', location: 'desk' };
  }
  return null;
}

function updateAgentStatus(agentId, newStatus, { location, task, focus, eventName, silentBroadcast = false } = {}) {
  const agent = state.agents.find(
    (a) => a.id === agentId || a.name.toLowerCase() === String(agentId).toLowerCase()
  );
  if (!agent) return null;

  agent.status = newStatus;
  if (location) {
    if (location === 'bed' && !agent.bedPosition) {
      agent.location = 'desk';
    } else {
      agent.location = location;
    }
  }
  if (task) agent.currentTask = task;
  if (focus) agent.focus = focus;

  addHookLog(agent.id, eventName || newStatus, task || `${agent.name}: ${newStatus}`);

  if (!silentBroadcast) {
    broadcast({
      type: 'STATE_UPDATE',
      state,
      alert:
        newStatus === 'need_you'
          ? { agentId: agent.id, agentName: agent.name, message: agent.currentTask }
          : null,
    });
  }

  return agent;
}

/**
 * Menjalankan satu putaran aktivitas beragam untuk semua admin (dan CEO).
 * Setiap putaran (setiap 10 detik) memastikan setiap admin berpindah ke kegiatan yang berbeda dari sebelumnya.
 */
const ACTIVITY_POOL = [
  { status: 'working', location: 'desk', label: (f) => `Mengerjakan tugas ${f}` },
  { status: 'meeting', location: 'meeting', label: (f) => `Rapat koordinasi (${f})` },
  { status: 'resting', location: 'bed', label: () => 'Istirahat tidur di kasur' },
  { status: 'need_you', location: 'desk', label: (f) => `Butuh arahan: ${f}` },
  { status: 'done', location: 'desk', label: (f) => `Menyelesaikan modul ${f}` },
];

let autoActivityTimer = null;

function runMixedActivityRound() {
  state.autoActivityCycle += 1;
  const cycle = state.autoActivityCycle;

  state.agents.forEach((agent, idx) => {
    if (agent.isCeo) {
      // CEO bergantian antara ruang kerja CEO dan memimpin rapat di ruang meeting
      const ceoInMeeting = cycle % 2 === 1;
      agent.status = ceoInMeeting ? 'meeting' : 'working';
      agent.location = ceoInMeeting ? 'meeting' : 'desk';
      agent.currentTask = ceoInMeeting
        ? 'Memimpin rapat tim di ruang meeting'
        : 'Mengawasi kendali perusahaan di ruang CEO';
      return;
    }

    // Pastikan kegiatan setiap admin berbeda-beda dan berubah tiap 10 detik
    const poolIdx = (idx + cycle * 2) % ACTIVITY_POOL.length;
    let chosen = ACTIVITY_POOL[poolIdx];
    // Jika kebetulan sama dengan status & lokasi sebelumnya, geser 1 langkah
    if (chosen.status === agent.status && chosen.location === agent.location) {
      chosen = ACTIVITY_POOL[(poolIdx + 1) % ACTIVITY_POOL.length];
    }

    agent.status = chosen.status;
    agent.location = chosen.location;
    agent.currentTask = chosen.label(agent.focus);
  });

  addHookLog('tim', `Putaran #${cycle}`, 'Semua anggota berganti aktivitas (kerja, rapat, istirahat)');
  broadcast({ type: 'STATE_UPDATE', state });
}

function setAutoActivity(enabled) {
  state.autoActivityEnabled = Boolean(enabled);
  if (autoActivityTimer) {
    clearInterval(autoActivityTimer);
    autoActivityTimer = null;
  }

  if (state.autoActivityEnabled) {
    runMixedActivityRound();
    autoActivityTimer = setInterval(runMixedActivityRound, 10000);
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/auto-activity/toggle', (req, res) => {
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !state.autoActivityEnabled;
  setAutoActivity(next);
  res.json({ ok: true, enabled: state.autoActivityEnabled, cycle: state.autoActivityCycle });
});

app.post('/hook', (req, res) => {
  const { agentId = 'admin-1', event = 'working', hook_event_name, focus, task, message } = req.body || {};
  const resolvedEvent = hook_event_name || event;
  const mapped = mapEventToStatus(resolvedEvent) || { status: 'working', location: 'desk' };
  const updated = updateAgentStatus(agentId, mapped.status, {
    location: mapped.location,
    task: task || message,
    focus,
    eventName: resolvedEvent,
  });

  if (!updated) {
    return res.status(404).json({ error: `Anggota '${agentId}' tidak ditemukan` });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/agents/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, task } = req.body || {};
  const mapped = mapEventToStatus(status) || { status: 'idle', location: 'desk' };
  const updated = updateAgentStatus(id, mapped.status, {
    location: mapped.location,
    task,
    eventName: status,
  });

  if (!updated) {
    return res.status(404).json({ error: 'Anggota tidak ditemukan' });
  }
  return res.json({ ok: true, agent: updated });
});

app.post('/api/tasks', (req, res) => {
  const { title, assigneeId = 'admin-1' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Judul tugas wajib diisi' });

  const newTask = {
    id: `t-${Date.now()}`,
    title: String(title).slice(0, 80),
    assigneeId,
    status: 'todo',
  };
  state.tasks.unshift(newTask);
  broadcast({ type: 'STATE_UPDATE', state });
  res.json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ error: 'Tugas tidak ditemukan' });

  task.status = status || task.status;
  if (task.status === 'done') {
    updateAgentStatus(task.assigneeId, 'done', {
      location: 'desk',
      task: `Selesai: ${task.title}`,
      eventName: 'Selesai',
    });
  } else if (task.status === 'in_progress') {
    updateAgentStatus(task.assigneeId, 'working', {
      location: 'desk',
      task: task.title,
      eventName: 'Bekerja',
    });
  } else {
    broadcast({ type: 'STATE_UPDATE', state });
  }
  res.json(task);
});

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'STATE_UPDATE', state }));
});

server.listen(PORT, () => {
  console.log(`[Server] Berjalan di http://localhost:${PORT}`);
  console.log(`[WebSocket] Aktif di ws://localhost:${PORT}/ws`);
});
