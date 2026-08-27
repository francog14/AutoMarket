import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const sqlPath = fileURLToPath(new URL('../database.sql', import.meta.url));
const sql = await readFile(sqlPath, 'utf8');

const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
});

try {
    await connection.query(sql);
    console.log(`Base de datos ${process.env.DB_NAME || 'db_tienda_autos'} inicializada correctamente.`);
} finally {
    await connection.end();
}
