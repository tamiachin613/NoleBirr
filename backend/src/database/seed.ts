import { connectDatabase, disconnectDatabase } from '../config/database';
import { Bank, Merchant } from '../models';
import { logger } from '../utils/logger';

const banks = [
  { code: 'CBE', name: 'Commercial Bank of Ethiopia', shortName: 'CBE' },
  { code: 'DASH', name: 'Dashen Bank S.C.', shortName: 'Dashen' },
  { code: 'AWASH', name: 'Awash Bank S.C.', shortName: 'Awash' },
  { code: 'CBO', name: 'Cooperative Bank of Oromia', shortName: 'CBO' },
  { code: 'AMOLE', name: 'Amole', shortName: 'Amole' },
  { code: 'MPESA', name: 'M-PESA Ethiopia', shortName: 'M-PESA' },
  { code: 'EEU', name: 'Ethiopian Electric Utility', shortName: 'EEU' },
  { code: 'AAWSA', name: 'Addis Ababa Water & Sewerage Authority', shortName: 'AAWSA' },
  { code: 'ZAIN', name: 'Zain Ethiopia', shortName: 'Zain' },
  { code: 'ETHMOBILE', name: 'Ethio Mobile', shortName: 'Ethio Mobile' },
  { code: 'NIB', name: 'National Investment Bank', shortName: 'NIB' },
  { code: 'HABESHA', name: 'Habesha Bank', shortName: 'Habesha' },
  { code: 'RAB', name: 'Rift Valley University Community Bank', shortName: 'RAB' },
  { code: 'SIB', name: 'Society for International Bank', shortName: 'SIB' },
  { code: 'GCB', name: 'Gedeo Commercial Bank', shortName: 'GCB' },
];

const merchants = [
  { name: 'Shoa Supermarket', businessName: 'Shoa Supermarket', merchantCode: 'SHOA001', category: 'Retail' },
  { name: 'Bole Cafe', businessName: 'Bole Cafe', merchantCode: 'BOLE001', category: 'Food & Beverage' },
  { name: 'Addis Pharmacy', businessName: 'Addis Pharmacy', merchantCode: 'PHAR001', category: 'Healthcare' },
  { name: 'Total Gas Station', businessName: 'Total Gas Station', merchantCode: 'TOTAL001', category: 'Fuel' },
  { name: 'Lemi Mall', businessName: 'Lemi Mall', merchantCode: 'LEMI001', category: 'Retail' },
  { name: 'Ethiopian Airlines', businessName: 'Ethiopian Airlines', merchantCode: 'ETH001', category: 'Travel' },
];

const seed = async (): Promise<void> => {
  try {
    await connectDatabase();
    logger.info('Seeding database...');

    await Bank.deleteMany({});
    await Bank.insertMany(banks);
    logger.info(`Seeded ${banks.length} banks`);

    await Merchant.deleteMany({});
    await Merchant.insertMany(merchants);
    logger.info(`Seeded ${merchants.length} merchants`);

    logger.info('Database seeding completed successfully.');
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Seeding failed', { error: (error as Error).message });
    await disconnectDatabase();
    process.exit(1);
  }
};

seed();