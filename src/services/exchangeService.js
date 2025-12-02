// src/services/exchangeService.js
const axios = require('axios');
require('dotenv').config();

// 1. .env 파일에서 API 키 가져오기
const API_KEY = process.env.EXCHANGE_RATE_API_KEY;
const BASE_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/pair`;

// 2. 환율 계산 함수 (핵심 로직)
// calculateKrw('USD', 100) -> 100달러를 원화로 계산해줌
const calculateKrw = async (currencyCode, foreignAmount) => {
    try {
        // 입력받은 화폐(currencyCode)에서 한국 원화(KRW)로 변환하는 요청
        // API 주소 예시: .../pair/USD/KRW/100
        const url = `${BASE_URL}/${currencyCode}/KRW/${foreignAmount}`;

        console.log(`🌐 환율 API 호출 중... (${currencyCode} -> KRW)`);

        // 실제 API 호출 (axios 사용)
        const response = await axios.get(url);

        // 결과 데이터 추출
        const rate = response.data.conversion_rate;     // 적용된 환율 
        const krwAmount = response.data.conversion_result; // 변환된 금액 

        // 결과 반환
        return {
            success: true,
            rate: rate,
            krwAmount: Math.round(krwAmount) // 소수점 반올림
        };

    } catch (error) {
        console.error('❌ 환율 API 에러:', error.message);
        // 에러 처리 
        return { success: false, rate: 0, krwAmount: 0 };
    }
};

module.exports = {
    calculateKrw
};