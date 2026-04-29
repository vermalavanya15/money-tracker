console.log("Server file started");
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let expenses = [];

// Add expense
app.post('/add', (req, res) => {
    const { category, amount } = req.body;
    expenses.push({ category, amount, date: new Date() });
    res.json({ message: "Expense added" });
});

// Get all expenses
app.get('/expenses', (req, res) => {
    res.json(expenses);
});

// Category summary
app.get('/summary', (req, res) => {
    let summary = {};
    expenses.forEach(e => {
        summary[e.category] = (summary[e.category] || 0) + e.amount;
    });
    res.json(summary);
});

app.listen(5001, () => {
    console.log("Backend running on http://localhost:5001");
});