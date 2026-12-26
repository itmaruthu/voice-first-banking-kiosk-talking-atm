// Made-up customers. Nothing here connects to a real bank.
const customers = {
  'DEMO-1001': { name: 'Lakshmi Devi', account: '000000001001', balance: 18500 },
  'DEMO-1002': { name: 'Raman K', account: '000000001002', balance: 900 },
};
export const findCustomer = (id) => (Object.hasOwn(customers, id) ? customers[id] : null);
export const maskAccount = (a) => 'XXXXXXXX' + a.slice(-4);
