export type RootTabParamList = {
  Home: undefined;
  Wallet: undefined;
  Services: undefined;
  Transactions: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  SendMoney: undefined;
  ReceiveMoney: undefined;
  QrPay: undefined;
  ScanQr: undefined;
  BankTransfer: undefined;
  Notifications: undefined;
  TransactionDetails: { id: string };
  SpendingAnalytics: undefined;
  Promotions: undefined;
  Rewards: undefined;
};

export type WalletStackParamList = {
  WalletMain: undefined;
  SendMoney: undefined;
  ReceiveMoney: undefined;
  QrPay: undefined;
  ScanQr: undefined;
  BankTransfer: undefined;
};

export type ServicesStackParamList = {
  ServicesMain: undefined;
  BillPayments: undefined;
  AirtimeData: undefined;
  Electricity: undefined;
  Water: undefined;
  Internet: undefined;
  Tv: undefined;
  MerchantPayment: undefined;
};

export type TransactionsStackParamList = {
  TransactionsMain: undefined;
  TransactionDetails: { id: string };
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  PersonalInfo: undefined;
  Security: undefined;
  ChangePassword: undefined;
  Notifications: undefined;
  Language: undefined;
  Privacy: undefined;
  Help: undefined;
  About: undefined;
  Settings: undefined;
};

export type Transaction = {
  id: string;
  name: string;
  detail: string;
  amount: number;
  time: string;
  type: 'income' | 'expense' | 'send' | 'receive';
};