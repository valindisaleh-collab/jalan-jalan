import { Redis } from "@upstash/redis";
import { promises as fs } from "fs";
import path from "path";
import { seed } from "./seed";

const KEY = "jalanjalan:data";
const CLICKS = "jalanjalan:clicks";
const FILE = path.join(process.cwd(), "data", "db.json");

function redis() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function storageMode() {
  return redis() ? "redis" : "file";
}

export async function getData() {
  const r = redis();
  let data;
  if (r) {
    data = await r.get(KEY);
  } else {
    try {
      data = JSON.parse(await fs.readFile(FILE, "utf8"));
    } catch {
      data = null;
    }
  }
  data = data || structuredClone(seed);
  data.profile = { ...seed.profile, ...(data.profile || {}) };
  data.products ||= [];
  data.destinations ||= [];
  return data;
}

export async function saveData(data) {
  const r = redis();
  if (r) {
    await r.set(KEY, data);
    return;
  }
  if (process.env.VERCEL) {
    throw new Error(
      "Database belum terhubung. Di Vercel buka tab Storage → tambahkan Upstash for Redis → Connect ke project ini, lalu redeploy."
    );
  }
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
}

export async function addClick(id) {
  const r = redis();
  if (r) await r.hincrby(CLICKS, id, 1);
}

export async function getClicks() {
  const r = redis();
  if (!r) return {};
  return (await r.hgetall(CLICKS)) || {};
}
