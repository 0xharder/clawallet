const { Connection, PublicKey } = require("@solana/web3.js");
const { TOKEN_PROGRAM_ID } = require("@solana/spl-token");

const connection = new Connection("https://api.mainnet-beta.solana.com");
const walletAddress = "REKT7KtF38fGoCxaCfusaZq1tVk9CUCDAiDdZdz186L";

async function testWallet() {
    try {
        console.log("Testing wallet:", walletAddress);
        const publicKey = new PublicKey(walletAddress);

        // Get SOL balance
        const solBalance = await connection.getBalance(publicKey);
        console.log("\nSOL Balance:", solBalance / 1e9, "SOL");

        // Get token accounts
        const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
            programId: TOKEN_PROGRAM_ID,
        });

        console.log("\nTotal token accounts:", tokenAccounts.value.length);

        // Show all accounts
        tokenAccounts.value.forEach((account, index) => {
            const info = account.account.data.parsed.info;
            console.log(`\n${index + 1}. Mint: ${info.mint}`);
            console.log(`   Balance: ${info.tokenAmount.uiAmount}`);
            console.log(`   Decimals: ${info.tokenAmount.decimals}`);
        });

        // Filter only with balance > 0
        const withBalance = tokenAccounts.value.filter(
            (account) => account.account.data.parsed.info.tokenAmount.uiAmount > 0
        );
        console.log("\n\nTokens with balance > 0:", withBalance.length);

    } catch (error) {
        console.error("Error:", error);
    }
}

testWallet();
