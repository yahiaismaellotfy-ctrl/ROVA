
const fs = require("node:fs/promises");
const path = require("node:path");

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "store.json");

let state = {
  users: {},
  sessions: {}
};

let writeQueue = Promise.resolve();

async function loadStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw);

    state = {
      users: parsed.users || {},
      sessions: parsed.sessions || {}
    };
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw new Error(`Database could not be loaded: ${error.message}`);
    }

    await saveStore();
  }
}

function saveStore() {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });

    const tempFile = `${DB_FILE}.tmp`;
    const content = JSON.stringify(state, null, 2);

    await fs.writeFile(tempFile, content, "utf8");
    await fs.rename(tempFile, DB_FILE);
  });

  return writeQueue;
}

function ensureUser(id, from = {}) {
  const key = String(id);
  let changed = false;

  if (!state.users[key]) {
    state.users[key] = {
      id: key,
      firstName: from.first_name || "",
      username: from.username || "",
      language: "ar",
      createdAt: new Date().toISOString()
    };

    changed = true;
  } else {
    const user = state.users[key];

    if (from.first_name && user.firstName !== from.first_name) {
      user.firstName = from.first_name;
      changed = true;
    }

    if (from.username && user.username !== from.username) {
      user.username = from.username;
      changed = true;
    }
  }

  if (changed) {
    saveStore().catch((error) => {
      console.error("User save error:", error);
    });
  }

  return state.users[key];
}

function getUser(id) {
  return state.users[String(id)] || null;
}

async function setLanguage(id, language) {
  const user = ensureUser(id);

  if (!["ar", "en"].includes(language)) {
    throw new Error("Unsupported language");
  }

  user.language = language;
  await saveStore();
}

function getUserSessions(id) {
  return Object.values(state.sessions).filter(
    (session) => session.userId === String(id)
  );
}

function getStats() {
  return {
    users: Object.keys(state.users).length,
    sessions: Object.keys(state.sessions).length
  };
}

module.exports = {
  loadStore,
  saveStore,
  ensureUser,
  getUser,
  setLanguage,
  getUserSessions,
  getStats
};
