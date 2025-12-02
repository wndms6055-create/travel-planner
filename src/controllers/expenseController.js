
const exchangeService = require('../services/exchangeService');
const expenseModel = require('../models/expenseModel');

// 가계부 작성 요청 처리 (POST /api/expenses)
const addExpense = async (req, res) => {
    try {
        // 1. 프론트엔드가 보낸 데이터 받기
        const { user_id, travel_id, title, currency, amount, date } = req.body;

        // 2. 환율 API 호출해서 원화 계산하기
        const exchangeResult = await exchangeService.calculateKrw(currency, amount);
        
        if (!exchangeResult.success) {
            return res.status(500).json({ message: "환율 정보를 가져오는데 실패했습니다." });
        }

        // 3. DB에 저장할 데이터 정리
        const expenseData = {
            user_id: user_id || 1, 
            travel_id: travel_id || 1, 
            title: title,
            currency: currency,
            amount_foreign: amount,
            amount_krw: exchangeResult.krwAmount,  // 계산된 원화 값
            exchange_rate: exchangeResult.rate,      // 적용된 환율
            date: date
        };

        // 4. DB 저장
        await expenseModel.createExpense(expenseData);

        // 5. 성공 응답 보내기
        res.status(201).json({
            message: "가계부가 성공적으로 저장되었습니다!",
            savedData: expenseData
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "서버 에러 발생" });
    }
};

// 지출 내역 목록 조회
const getExpenses = async (req, res) => {
    try {
        const userId = req.headers['mock-user-id'] || 1;

        // 1. 주소창 파라미터(Query String)에서 travel_id를 꺼냅니다.
        const { travel_id } = req.query;

        // 2. 모델에게 "1번 유저의, (만약 있다면) 1번 여행 내역 줘" 라고 요청
        const expenses = await expenseModel.getAllExpenses(userId, travel_id);

        // 3. 총 지출액 계산
        const totalKrw = expenses.reduce((sum, item) => sum + item.amount_krw, 0);

        return res.status(200).json({
            message: "지출 내역을 불러왔습니다.",
            filter: travel_id ? `${travel_id}번 여행` : "전체 보기",
            count: expenses.length,
            total_spent_krw: totalKrw,
            data: expenses
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "서버 에러 발생" });
    }
};

// 지출 내역 수정
const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id, title, currency, amount, date } = req.body;

        // 1. DB에 저장된 내용을 가져옴.
        const oldData = await expenseModel.getExpenseById(id);

        if (!oldData) {
            return res.status(404).json({ message: "해당 지출 내역이 없습니다." });
        }

        // 2. 환율 결정 로직
        let finalRate;
        let finalKrw;

        // 만약 화폐 종류(USD -> KRW 등)가 바뀌었다면? -> 새 환율
        if (oldData.currency !== currency) {
            console.log("🔄 화폐가 변경되어 환율을 새로 조회합니다.");
            const exchangeResult = await exchangeService.calculateKrw(currency, amount);
            
            if (!exchangeResult.success) {
                return res.status(500).json({ message: "환율 정보를 가져오는데 실패했습니다." });
            }
            finalRate = exchangeResult.rate;
            finalKrw = exchangeResult.krwAmount;
        } 
        // 금액이나 제목만 바꿨다면? -> 기존 환율 유지
        else {
            console.log("✅ 화폐가 같으므로 기존 환율을 유지합니다.");
            finalRate = oldData.exchange_rate; // DB에 있던 옛날 환율
            finalKrw = Math.round(amount * finalRate); // 금액만 다시 계산
        }

        // 3. 업데이트할 데이터 정리
        const updateData = {
            title, 
            currency, 
            amount_foreign: amount,
            amount_krw: finalKrw,    // 새로 계산된 원화
            exchange_rate: finalRate,// 결정된 환율
            date
        };

        // 4. DB 업데이트
        await expenseModel.updateExpense(id, user_id || 1, updateData);

        res.status(200).json({ 
            message: "성공적으로 수정되었습니다.", 
            method: oldData.currency !== currency ? "새 환율 적용" : "기존 환율 유지",
            data: updateData 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "서버 에러" });
    }
};

// 지출 내역 삭제 (DELETE /api/expenses/:id)
const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = 1; // 테스트용 ID

        const result = await expenseModel.deleteExpense(id, user_id);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "삭제할 데이터가 없습니다." });
        }

        res.status(200).json({ message: "삭제되었습니다." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "서버 에러" });
    }
};

module.exports = { 
    addExpense, 
    getExpenses,
    updateExpense, 
    deleteExpense  
};
