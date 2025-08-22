
import Pi from 'pi-backend';

export function initPi() {
  const {
    PI_API_KEY,
    PI_APP_ID,
    PI_PRIVATE_SEED,
    PI_USE_SANDBOX
  } = process.env;

  if (!PI_API_KEY || !PI_APP_ID || !PI_PRIVATE_SEED) {
    throw new Error('Missing Pi credentials in environment');
  }

  const pi = new Pi({
    apiKey: PI_API_KEY,
    appId: PI_APP_ID,
    walletPrivateSeed: PI_PRIVATE_SEED,
    network: (PI_USE_SANDBOX === 'true') ? 'sandbox' : 'mainnet',
  });

  return pi;
}
