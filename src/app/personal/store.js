import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const key = "personal:study-sessions:v1";
const empty = '{"slots":[],"invites":[]}';
let database;

function redisSettings() {
  return [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN];
}

export function storageConfigured() {
  const [url, token] = redisSettings();
  if (url || token) return Boolean(url && token);
  return Boolean(process.env.PERSONAL_DB_FILE || process.env.NODE_ENV === "development");
}

async function redis(command) {
  const [url, token] = redisSettings();
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Upstash-Encoding": "base64" },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  const { result, error } = await response.json();
  if (!response.ok || error) throw new Error("Study session storage request failed");
  return typeof result === "string" ? Buffer.from(result, "base64").toString("utf8") : result;
}

function localDatabase() {
  if (!database) {
    const filename = resolve(process.env.PERSONAL_DB_FILE || ".personal/study-sessions.sqlite");
    mkdirSync(dirname(filename), { recursive: true });
    const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
    const db = new DatabaseSync(filename);
    db.exec("PRAGMA busy_timeout = 5000");
    db.exec("CREATE TABLE IF NOT EXISTS personal_schedule (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL)");
    db.prepare("INSERT OR IGNORE INTO personal_schedule VALUES (1, ?)").run(empty);
    database = db;
  }
  return database;
}

async function readRaw() {
  if (!storageConfigured()) throw new Error("Study session storage is not configured");
  if (redisSettings()[0]) return (await redis(["GET", key])) ?? empty;
  return localDatabase().prepare("SELECT data FROM personal_schedule WHERE id = 1").get().data;
}

async function writeIfCurrent(previous, next) {
  if (!redisSettings()[0]) {
    const result = localDatabase()
      .prepare("UPDATE personal_schedule SET data = ? WHERE id = 1 AND data = ?")
      .run(next, previous);
    return result.changes === 1;
  }
  const script = `
    local current = redis.call('GET', KEYS[1]) or ARGV[3]
    if current ~= ARGV[1] then return 0 end
    redis.call('SET', KEYS[1], ARGV[2])
    return 1
  `;
  return (await redis(["EVAL", script, 1, key, previous, next, empty])) === 1;
}

export async function readSchedule() {
  return JSON.parse(await readRaw());
}

// Recheck the mutation against the newest schedule if another request wrote first.
export async function changeSchedule(mutate) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const previous = await readRaw();
    const state = JSON.parse(previous);
    const error = await mutate(state);
    if (error) return error;
    if (await writeIfCurrent(previous, JSON.stringify(state))) return null;
  }
  return "busy";
}
