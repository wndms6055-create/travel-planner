// src/config/db.js
const mysql = require('mysql2/promise'); // 비동기 처리를 위해 promise 버전 사용
require('dotenv').config(); // .env 파일 불러오기

// 연결 설정 (환경변수에서 값 가져오기)
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    dateStrings: true
});

module.exports = db;
