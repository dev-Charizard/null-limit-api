require('dotenv').config();
const { Connection, PublicKey } = require('@solana/web3.js');

// TODO v2: $AEYE token payment at discounted rate

const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

const PACKAGES = {
  starter: { credits: 100, usd: 9, usdc: 9, sol: 0.045 },
  pro: { credits: 500, usd: 35, usdc: 35, sol: 0.175 },
  scale: { credits: 2000, usd: 99, usdc: 99, sol: 0.495 }
};

const connection = new Connection(
  process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com',
  'confirmed'
);

async function verifySolanaPayment(txSignature, expectedAmount, currency) {
  try {
    const tx = await connection.getTransaction(txSignature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0
    });

    if (!tx) {
      return { verified: false, error: 'Transaction not found' };
    }

    // Get API wallet address
    const apiWallet = new PublicKey(process.env.API_WALLET);

    // Check if transaction involves our wallet
    const accountKeys = tx.transaction.message.getAccountKeys();
    const hasOurWallet = accountKeys.staticAccountKeys.some(
      key => key.equals(apiWallet)
    );

    if (!hasOurWallet) {
      return { verified: false, error: 'Transaction does not involve API wallet' };
    }

    // For SOL payments, check post balances
    if (currency === 'sol') {
      const preBalance = tx.meta.preBalances[0];
      const postBalance = tx.meta.postBalances[0];
      const amountReceived = (postBalance - preBalance) / 1e9; // lamports to SOL

      if (Math.abs(amountReceived - expectedAmount) > 0.001) {
        return { 
          verified: false, 
          error: `Amount mismatch. Expected ${expectedAmount} SOL, got ${amountReceived} SOL` 
        };
      }
    }

    // For USDC payments, check token transfers
    if (currency === 'usdc') {
      // Simplified USDC verification - in production, parse token instructions properly
      const hasTokenTransfer = tx.meta.logMessages?.some(
        log => log.includes('Transfer') && log.includes('Token')
      );

      if (!hasTokenTransfer) {
        return { verified: false, error: 'No USDC token transfer found' };
      }
    }

    return { 
      verified: true, 
      txSignature,
      amount: expectedAmount,
      currency 
    };

  } catch (err) {
    return { verified: false, error: err.message };
  }
}

function getQuote() {
  return {
    wallet: process.env.API_WALLET,
    usdc_mint: USDC_MINT,
    packages: PACKAGES,
    note: '$AEYE token discount coming in v2'
  };
}

module.exports = { verifySolanaPayment, getQuote, PACKAGES, USDC_MINT };
