# AI Agent Room — 3D Isometric Workspace

Proyek starter visualisasi kantor 3D *low-poly isometric* untuk memantau AI coding agents secara *real-time* melalui WebSocket & Live Hooks.

## Cara Menjalankan

```bash
npm install
npm run dev
```

- **Frontend 3D:** `http://localhost:5173`
- **Live Hooks & WebSocket Server:** `http://localhost:3001`

## Menghubungkan ke AI Agent (Live Hooks)

Kirim `POST http://localhost:3001/hook` dengan payload JSON:

```json
{
  "agentId": "sarah",
  "event": "PreToolUse",
  "project": "hris-app",
  "task": "Menulis unit test",
  "xp": 150
}
```

### Mapping Event
- `PreToolUse` / `PostToolUse` / `working` → Agent mengetik di meja (`working`)
- `Notification` / `need_you` → Agent melambai + memicu Desktop Alert (`need_you`)
- `Stop` / `SubagentStop` / `done` → Monitor menampilkan centang hijau `✓` + menambah XP & Level (`done`)
- `idle` → Agent kembali santai (`idle`)
