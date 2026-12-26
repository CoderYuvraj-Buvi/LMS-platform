import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_DB_PATH = path.resolve(__dirname, '../data/demoDatabase.json');
const RUNTIME_DB_PATH = process.env.VERCEL
    ? path.join(os.tmpdir(), 'edemy-demo-db.json')
    : SEED_DB_PATH;

let memoryCache = null;

/**
 * Reads the file-based demo JSON database (serverless-safe via /tmp + memory cache).
 */
export const readDemoDB = () => {
    if (memoryCache) {
        return JSON.parse(JSON.stringify(memoryCache));
    }

    const sourcePath = fs.existsSync(RUNTIME_DB_PATH) ? RUNTIME_DB_PATH : SEED_DB_PATH;
    const raw = fs.readFileSync(sourcePath, 'utf-8');
    memoryCache = JSON.parse(raw);
    return JSON.parse(JSON.stringify(memoryCache));
};

/**
 * Writes updated data back to the runtime demo JSON database.
 */
export const writeDemoDB = (data) => {
    memoryCache = JSON.parse(JSON.stringify(data));
    try {
        fs.writeFileSync(RUNTIME_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch {
        // Fallback to /tmp if the seed directory is read-only
        fs.writeFileSync(path.join(os.tmpdir(), 'edemy-demo-db.json'), JSON.stringify(data, null, 2), 'utf-8');
    }
};
