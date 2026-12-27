const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const methodNotAllowed = require('./middleware/methodNotAllowed');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const infoController = require('./controllers/info.controller');
const expenseRoutes = require('./routes/expenses.routes');

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.route('/')
  .get(infoController.getInfo)
  .all(methodNotAllowed('GET'));
app.use('/api/expenses', expenseRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
