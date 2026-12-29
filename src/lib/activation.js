// Workspace activation gate.
//
// The public site and project setup are complete. Client workspace access
// stays restricted until the outstanding activation balance is cleared.
// Once payment clears, set VITE_IWW_ACTIVATION_CLEARED=true in the hosting
// environment and redeploy to open the workspace. No code change needed.
export const isWorkspaceActivationCleared =
  import.meta.env.VITE_IWW_ACTIVATION_CLEARED === 'true';

export const ACTIVATION_BALANCE = '$330';
export const ACTIVATION_INVOICE = 'ZQAYSFMR-0004';
export const CLIENT_ACCOUNT_URL =
  'https://www.gemcybersecurityassist.com/client/leonard';
