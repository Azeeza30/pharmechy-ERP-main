import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSeeds() {
  const seedsDir = path.join(__dirname, '../../../database/seeds');
  try {
    const files = fs.readdirSync(seedsDir).sort();
    
    for (const file of files) {
      if (file.endsWith('.sql')) {
        const filePath = path.join(seedsDir, file);
        const sql = fs.readFileSync(filePath, 'utf8');
        
        console.log(`Executing seed: ${file}`);
        
        const statements = sql.split(';').filter(stmt => stmt.trim());
        for (const statement of statements) {
          await pool.query(statement);
        }
        
        console.log(`Seed ${file} completed.`);
      }
    }
    console.log('All seeds executed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seed execution failed:', error);
    process.exit(1);
  }
}

runSeeds();
