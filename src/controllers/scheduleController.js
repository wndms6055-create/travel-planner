const db = require('../config/db');

exports.createSchedule = async (req, res) => {
    const { city, days } = req.body;
    
    console.log(`📅 일정 생성 요청: ${city}, ${days}일`);

    try {
        const [places] = await db.query('SELECT * FROM places WHERE city_name = ?', [city]);

        if (places.length === 0) {
            return res.status(404).json({ message: '해당 도시의 관광지 정보가 없습니다.' });
        }

        for (let i = places.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [places[i], places[j]] = [places[j], places[i]];
        }

        const itinerary = [];
        const spotsPerDay = 3;
        
        for (let i = 0; i < days; i++) {
            const dailySpots = places.slice(i * spotsPerDay, (i + 1) * spotsPerDay);
            
            if (dailySpots.length > 0) {
                itinerary.push({
                    day: i + 1,
                    spots: dailySpots
                });
            }
        }

        res.json({
            success: true,
            weather: { 
                temp: 24, 
                desc: '맑음', 
                icon: '01d' 
            },
            itinerary: itinerary
        });

    } catch (error) {
        console.error("일정 생성 중 에러:", error);
        res.status(500).json({ message: '일정 생성 중 서버 오류가 발생했습니다.' });
    }
};