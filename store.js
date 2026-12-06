const fs = require("node:fs/promises");
const path = require("node:path");

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "store.json");

let state = { users: {}, sessions: {} };

async function loadStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    state = JSON.parse(raw);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await saveStore();
  }
}

async function saveStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${DB_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(state, null, 2), "utf8");
  await fs.rename(temp, DB_FILE);
}

function ensureUser(id, from = {}) {
  const key = String(id);
  if (!state.users[key]) {
    state.users[key] = {
      id: key,
      firstName: from.first_name || "",
      username: from.username || "",
      language: "ar",
      createdAt: new Date().toISOString()
    };
    void saveStore();
  } else {
    state.users[key].firstName = from.first_name || state.users[key].firstName;
    state.users[key].username = from.username || state.users[key].username;
  }
  return state.users[key];
}

function getUser(id) {
  return state.users[String(id)] || null;
}

function setLanguage(id, language) {
  const user = ensureUser(id);
  user.language = language;
  return saveStore();
}

function getUserSessions(id) {
  return Object.values(state.sessions).filter((s) => s.userId === String(id));
}

function getStats() {
  return {
    users: Object.keys(state.users).length,
    sessions: Object.keys(state.sessions).length
  };
}

module.exports = { loadStore, ensureUser, getUser, setLanguage, getUserSessions, getStats };
