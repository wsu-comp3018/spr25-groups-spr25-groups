import { createPool } from 'mysql2/promise';

const pool = createPool({
  host: 'localhost',
  user: 'root', // replace with your MySQL username
  password: 'Password123@', // replace with your MySQL password
  database: 'project_db', // replace with your database name
});

export const createConnection = async () => {
  const connection = await pool.getConnection();
  return connection;
};