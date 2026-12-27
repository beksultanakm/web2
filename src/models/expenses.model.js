const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'expenses.json');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function isPositiveNumber(value) {
  return Number.isFinite(value) && value > 0;
}

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const FIELDS = {
  description: {
    required: true,
    isValid: isNonEmptyString,
    message: 'description must be a non-empty string',
  },
  amount: {
    required: true,
    isValid: isPositiveNumber,
    message: 'amount must be a number greater than 0',
  },
  category: {
    required: true,
    isValid: isNonEmptyString,
    message: 'category must be a non-empty string',
  },
  date: {
    required: false,
    isValid: isDate,
    message: 'date must be a valid date in YYYY-MM-DD format',
  },
};

// Returns every problem found. With partial = true only the sent fields are checked.
function validateExpense(body, { partial = false } = {}) {
  const problems = [];
  for (const [name, rule] of Object.entries(FIELDS)) {
    if (body[name] === undefined) {
      if (rule.required && !partial) {
        problems.push(`${name} is required`);
      }
    } else if (!rule.isValid(body[name])) {
      problems.push(rule.message);
    }
  }
  return problems;
}

// Keeps only the fields of the variant, so id and timestamps from the client are ignored.
function pickFields(body) {
  const fields = {};
  for (const name of Object.keys(FIELDS)) {
    if (body[name] !== undefined) {
      fields[name] = body[name];
    }
  }
  return fields;
}

async function writeAll(records) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, `${JSON.stringify(records, null, 2)}\n`);
  await fs.rename(tempFile, DATA_FILE);
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
    await writeAll([]);
    return [];
  }
}

async function findAll(category) {
  const records = await readAll();
  if (category === undefined) {
    return records;
  }
  const wanted = String(category).toLowerCase();
  return records.filter((record) => record.category.toLowerCase() === wanted);
}

async function findById(id) {
  const records = await readAll();
  return records.find((record) => record.id === id);
}

async function create(body) {
  const records = await readAll();
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    ...pickFields(body),
    createdAt: now,
    updatedAt: now,
  };
  records.push(record);
  await writeAll(records);
  return record;
}

// Saves a new version of a record. buildFields receives the old record.
async function save(id, buildFields) {
  const records = await readAll();
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) {
    return undefined;
  }
  const old = records[index];
  records[index] = {
    id: old.id,
    ...buildFields(old),
    createdAt: old.createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(records);
  return records[index];
}

function replace(id, body) {
  return save(id, () => pickFields(body));
}

function update(id, body) {
  return save(id, (old) => ({ ...pickFields(old), ...pickFields(body) }));
}

async function remove(id) {
  const records = await readAll();
  const remaining = records.filter((record) => record.id !== id);
  if (remaining.length === records.length) {
    return false;
  }
  await writeAll(remaining);
  return true;
}

module.exports = {
  validateExpense,
  findAll,
  findById,
  create,
  replace,
  update,
  remove,
};
