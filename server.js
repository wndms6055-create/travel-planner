// server.js
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// 라우트 파일 불러오기
const expenseRoutes = require('./src/routes/expenseRoutes');
const scheduleRoutes = require('./src/routes/scheduleRoutes');

const app = express();
const port = process.env.PORT || 3000;

// 미들웨어 설정
app.use(cors());
app.use(express.json());

// 정적 파일 제공 (프론트엔드 화면)
app.use(express.static(path.join(__dirname, 'public')));

// API 라우트 등록
app.use('/api/expenses', expenseRoutes);
app.use('/api/schedule', scheduleRoutes);

// 메인 페이지 접속 처리
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
    console.log(`🚀 서버가 http://localhost:${port} 에서 실행 중입니다.`);
});