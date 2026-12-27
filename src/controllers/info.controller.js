function getInfo(req, res) {
  res.json({
    data: {
      student: 'Akmakhan Beksultan',
      group: 'SE-2530',
      variant: 9,
      resource: 'expenses',
      endpoints: [
        'GET /',
        'GET /api/expenses',
        'GET /api/expenses?category=<value>',
        'GET /api/expenses/:id',
        'POST /api/expenses',
        'PUT /api/expenses/:id',
        'PATCH /api/expenses/:id',
        'DELETE /api/expenses/:id',
      ],
    },
  });
}

module.exports = { getInfo };
