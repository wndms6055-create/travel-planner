
const db = require('../config/db'); // DB 연결 설정 가져오기

// 지출 내역을 DB에 저장하는 함수
const createExpense = async (data) => {
    try {
        const sql = `
            INSERT INTO expenses 
            (user_id, travel_id, title, currency, amount_foreign, amount_krw, exchange_rate, expense_date) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        // 물음표(?) 자리에 들어갈 데이터 순서대로 나열
        const params = [
            data.user_id, 
            data.travel_id,
            data.title, 
            data.currency, 
            data.amount_foreign, 
            data.amount_krw, 
            data.exchange_rate, 
            data.date
        ];

        // 쿼리 실행
        const [result] = await db.execute(sql, params);
        return result;

    } catch (error) {
        throw new Error('DB 저장 실패: ' + error.message);
    }
};

// 지출 내역 조회 (여행별 필터링 추가)
const getAllExpenses = async (userId, travelId) => {
    try {
        let sql = `SELECT * FROM expenses WHERE user_id = ?`;
        const params = [userId];

        //  만약 travel_id가 들어왔다면? -> 그 여행 것만 검색 조건 추가
        if (travelId) {
            sql += ` AND travel_id = ?`;
            params.push(travelId);
        }

        sql += ` ORDER BY expense_date DESC, id DESC`;

        const [rows] = await db.execute(sql, params);
        return rows;
    } catch (error) {
        throw new Error('DB 조회 실패: ' + error.message);
    }
};

// 지출 내역 수정 (UPDATE)
const updateExpense = async (id, userId, data) => {
    try {
        // 제목, 금액, 날짜 등을 수정. (본인 것만 수정 가능하게 user_id도 체크)
        const sql = `
            UPDATE expenses 
            SET title = ?, currency = ?, amount_foreign = ?, amount_krw = ?, exchange_rate = ?, expense_date = ?
            WHERE id = ? AND user_id = ?
        `;
        const params = [
            data.title, data.currency, data.amount_foreign, 
            data.amount_krw, data.exchange_rate, data.date, 
            id, userId
        ];
        const [result] = await db.execute(sql, params);
        return result;
    } catch (error) {
        throw new Error('DB 수정 실패: ' + error.message);
    }
};

// 지출 내역 삭제 (DELETE)
const deleteExpense = async (id, userId) => {
    try {
        const sql = `DELETE FROM expenses WHERE id = ? AND user_id = ?`;
        const [result] = await db.execute(sql, [id, userId]);
        return result;
    } catch (error) {
        throw new Error('DB 삭제 실패: ' + error.message);
    }
};

// ID로 특정 지출 내역 하나만 가져오기 (수정 전 확인용)
const getExpenseById = async (id) => {
    try {
        const sql = `SELECT * FROM expenses WHERE id = ?`;
        const [rows] = await db.execute(sql, [id]);
        return rows[0]; // 배열의 첫 번째 요소(데이터 객체)만 반환
    } catch (error) {
        throw new Error('데이터 조회 실패: ' + error.message);
    }
};

module.exports = { 
    createExpense, 
    getAllExpenses, 
    updateExpense, 
    deleteExpense, 
    getExpenseById
};
