const Datastore = require('nedb-promises');
const path = require('path');

const dbPath = path.join(__dirname, '../../data');

const db = {
  users: Datastore.create({ filename: path.join(dbPath, 'users.db'), autoload: true }),
  accounts: Datastore.create({ filename: path.join(dbPath, 'accounts.db'), autoload: true }),
  transactions: Datastore.create({ filename: path.join(dbPath, 'transactions.db'), autoload: true }),
  kyc: Datastore.create({ filename: path.join(dbPath, 'kyc.db'), autoload: true }),
};

module.exports = db;
