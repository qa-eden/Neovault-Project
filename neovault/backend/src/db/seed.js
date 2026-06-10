const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('./database');
const fs = require('fs');
const path = require('path');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

async function seed() {
  console.log('🌱 Seeding NeoVault database...');

  // Clear existing data
  await db.users.remove({}, { multi: true });
  await db.accounts.remove({}, { multi: true });
  await db.transactions.remove({}, { multi: true });
  await db.kyc.remove({}, { multi: true });

  // --- USERS ---
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const adminHash = await bcrypt.hash('AdminPass456!', 10);

  const users = [
    {
      _id: 'user_001',
      userId: 'user_001',
      email: 'john.doe@neovault.io',
      password: passwordHash,
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1-555-010-0001',
      role: 'customer',
      status: 'active',
      createdAt: new Date('2024-01-10').toISOString(),
    },
    {
      _id: 'user_002',
      userId: 'user_002',
      email: 'jane.smith@neovault.io',
      password: passwordHash,
      firstName: 'Jane',
      lastName: 'Smith',
      phone: '+1-555-010-0002',
      role: 'customer',
      status: 'active',
      createdAt: new Date('2024-01-15').toISOString(),
    },
    {
      _id: 'user_003',
      userId: 'user_003',
      email: 'locked.user@neovault.io',
      password: passwordHash,
      firstName: 'Locked',
      lastName: 'User',
      phone: '+1-555-010-0003',
      role: 'customer',
      status: 'locked',
      createdAt: new Date('2024-02-01').toISOString(),
    },
    {
      _id: 'admin_001',
      userId: 'admin_001',
      email: 'ella.admin@neovault.io',
      password: adminHash,
      firstName: 'Ella',
      lastName: 'Torres',
      phone: '+1-555-010-0099',
      role: 'admin',
      status: 'active',
      createdAt: new Date('2024-01-01').toISOString(),
    },
  ];

  for (const user of users) await db.users.insert(user);
  console.log(`✅ ${users.length} users seeded`);

  // --- ACCOUNTS ---
  const accounts = [
    {
      _id: 'acc_001',
      accountId: 'acc_001',
      userId: 'user_001',
      accountNumber: 'NV-10000001',
      type: 'checking',
      balance: 5420.75,
      currency: 'USD',
      status: 'active',
      createdAt: new Date('2024-01-10').toISOString(),
    },
    {
      _id: 'acc_002',
      accountId: 'acc_002',
      userId: 'user_001',
      accountNumber: 'NV-10000002',
      type: 'savings',
      balance: 12800.00,
      currency: 'USD',
      status: 'active',
      createdAt: new Date('2024-01-10').toISOString(),
    },
    {
      _id: 'acc_003',
      accountId: 'acc_003',
      userId: 'user_002',
      accountNumber: 'NV-10000003',
      type: 'checking',
      balance: 3100.50,
      currency: 'USD',
      status: 'active',
      createdAt: new Date('2024-01-15').toISOString(),
    },
    {
      _id: 'acc_004',
      accountId: 'acc_004',
      userId: 'user_003',
      accountNumber: 'NV-10000004',
      type: 'checking',
      balance: 0.00,
      currency: 'USD',
      status: 'frozen',
      createdAt: new Date('2024-02-01').toISOString(),
    },
  ];

  for (const acc of accounts) await db.accounts.insert(acc);
  console.log(`✅ ${accounts.length} accounts seeded`);

  // --- TRANSACTIONS ---
  const transactions = [
    {
      transactionId: uuidv4(),
      fromAccountId: 'acc_001',
      toAccountId: 'acc_003',
      amount: 250.00,
      currency: 'USD',
      type: 'transfer',
      status: 'completed',
      description: 'Rent split - January',
      createdAt: new Date('2024-02-14').toISOString(),
    },
    {
      transactionId: uuidv4(),
      fromAccountId: 'acc_003',
      toAccountId: 'acc_001',
      amount: 85.50,
      currency: 'USD',
      type: 'transfer',
      status: 'completed',
      description: 'Dinner reimbursement',
      createdAt: new Date('2024-02-20').toISOString(),
    },
    {
      transactionId: uuidv4(),
      fromAccountId: 'acc_001',
      toAccountId: 'acc_002',
      amount: 1000.00,
      currency: 'USD',
      type: 'transfer',
      status: 'completed',
      description: 'Monthly savings deposit',
      createdAt: new Date('2024-03-01').toISOString(),
    },
    {
      transactionId: uuidv4(),
      fromAccountId: 'acc_001',
      toAccountId: 'acc_003',
      amount: 10000.00,
      currency: 'USD',
      type: 'transfer',
      status: 'failed',
      description: 'Failed - insufficient funds',
      createdAt: new Date('2024-03-05').toISOString(),
    },
  ];

  for (const tx of transactions) await db.transactions.insert(tx);
  console.log(`✅ ${transactions.length} transactions seeded`);

  // --- KYC ---
  const kycRecords = [
    {
      kycId: uuidv4(),
      userId: 'user_001',
      status: 'approved',
      documentType: 'passport',
      documentNumber: 'US-P-00123456',
      submittedAt: new Date('2024-01-10').toISOString(),
      reviewedAt: new Date('2024-01-11').toISOString(),
      reviewedBy: 'admin_001',
      notes: 'Document verified successfully',
    },
    {
      kycId: uuidv4(),
      userId: 'user_002',
      status: 'pending',
      documentType: 'drivers_license',
      documentNumber: 'DL-NY-987654',
      submittedAt: new Date('2024-01-16').toISOString(),
      reviewedAt: null,
      reviewedBy: null,
      notes: null,
    },
  ];

  for (const kyc of kycRecords) await db.kyc.insert(kyc);
  console.log(`✅ ${kycRecords.length} KYC records seeded`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('  Customer : john.doe@neovault.io  / Password123!');
  console.log('  Customer : jane.smith@neovault.io / Password123!');
  console.log('  Locked   : locked.user@neovault.io / Password123!');
  console.log('  Admin    : ella.admin@neovault.io  / AdminPass456!');
  process.exit(0);
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
