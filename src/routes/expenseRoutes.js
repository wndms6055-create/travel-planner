// src/routes/expenseRoutes.js
const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');

// POST 요청이 오면 addExpense 함수 실행
router.post('/', expenseController.addExpense);
// GET 요청이 오면 getExpenses 함수 실행
router.get('/', expenseController.getExpenses);
router.put('/:id', expenseController.updateExpense);   // 수정하기
router.delete('/:id', expenseController.deleteExpense); // 삭제하기
module.exports = router;