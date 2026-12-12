import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, '../data/demoDatabase.json');

/**
 * Reads the file-based demo JSON database.
 */
export const readDemoDB = () => {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
};

/**
 * Writes updated data back to the file-based demo JSON database.
 */
export const writeDemoDB = (data) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
};
