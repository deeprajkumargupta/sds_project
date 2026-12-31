const { Parser } = require('json2csv');

const toCsv = (rows, fields) => {
  const parser = new Parser({ fields });
  return parser.parse(rows);
};

module.exports = { toCsv };
