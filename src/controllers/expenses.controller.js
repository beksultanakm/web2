const expenses = require('../models/expenses.model');
const sendError = require('../utils/sendError');

function sendExpenseNotFound(res) {
  sendError(res, 404, 'Expense not found');
}

async function list(req, res) {
  const records = await expenses.findAll(req.query.category);
  res.json({ count: records.length, data: records });
}

async function getById(req, res) {
  const expense = await expenses.findById(req.params.id);
  if (!expense) {
    return sendExpenseNotFound(res);
  }
  res.json({ data: expense });
}

async function create(req, res) {
  const expense = await expenses.create(req.body);
  res.status(201)
    .set('Location', `${req.baseUrl}/${expense.id}`)
    .json({ data: expense });
}

async function replace(req, res) {
  const expense = await expenses.replace(req.params.id, req.body);
  if (!expense) {
    return sendExpenseNotFound(res);
  }
  res.json({ data: expense });
}

async function update(req, res) {
  const expense = await expenses.update(req.params.id, req.body);
  if (!expense) {
    return sendExpenseNotFound(res);
  }
  res.json({ data: expense });
}

async function remove(req, res) {
  const isRemoved = await expenses.remove(req.params.id);
  if (!isRemoved) {
    return sendExpenseNotFound(res);
  }
  res.status(204).end();
}

module.exports = { list, getById, create, replace, update, remove };
