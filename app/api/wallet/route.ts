import { NextRequest, NextResponse } from "next/server";
import { Connection, PublicKey } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";

// Helius RPC for better metadata support
const HELIUS_API_KEY = process.env.NEXT_PUBLIC_HELIUS_API_KEY;
const RPC_URL = HELIUS_API_KEY && HELIUS_API_KEY !== "your_helius_api_key_here"
    ? `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`
    : "https://api.mainnet-beta.solana.com";

const connection = new Connection(RPC_URL);

// Jupiter Token List
const TOKEN_LIST_URL = "https://token.jup.ag/strict";
let tokenListCache: Map<string, any> | null = null;

async function getTokenList() {
    if (tokenListCache) return tokenListCache;

    try {
        const response = await fetch(TOKEN_LIST_URL);
        const tokens = await response.json();

        tokenListCache = new Map();
        for (const token of tokens) {
            tokenListCache.set(token.address, token);
        }

        console.log(`✅ Loaded ${tokenListCache.size} tokens from Jupiter`);
        return tokenListCache;
    } catch (error) {
        console.error("❌ Failed to load token list:", error);
        return new Map();
    }
}

// Get on-chain metadata using Metaplex
async function getOnChainMetadata(mint: string) {
    try {
        const mintPubkey = new PublicKey(mint);

        // Get metadata account address (Metaplex standard)
        const METADATA_PROGRAM_ID = new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");
        const [metadataAddress] = PublicKey.findProgramAddressSync(
            [
                Buffer.from("metadata"),
                METADATA_PROGRAM_ID.toBuffer(),
                mintPubkey.toBuffer(),
            ],
            METADATA_PROGRAM_ID
        );

        const accountInfo = await connection.getAccountInfo(metadataAddress);
        if (!accountInfo) return null;

        // Parse metadata (simplified - just get name and symbol)
        const data = accountInfo.data;

        // Skip header (1 + 32 + 32 = 65 bytes)
        let offset = 1 + 32 + 32;

        // Read name length and name
        const nameLen = data.readUInt32LE(offset);
        offset += 4;
        const name = data.slice(offset, offset + nameLen).toString('utf8').replace(/\0/g, '').trim();
        offset += nameLen;

        // Read symbol length and symbol
        const symbolLen = data.readUInt32LE(offset);
        offset += 4;
        const symbol = data.slice(offset, offset + symbolLen).toString('utf8').replace(/\0/g, '').trim();
        offset += symbolLen;

        // Read URI length and URI
        const uriLen = data.readUInt32LE(offset);
        offset += 4;
        const uri = data.slice(offset, offset + uriLen).toString('utf8').replace(/\0/g, '').trim();

        return { name, symbol, uri };
    } catch (error) {
        return null;
    }
}

// Fetch metadata from URI (IPFS or Arweave)
async function fetchMetadataFromURI(uri: string) {
    try {
        // Convert IPFS URIs
        let fetchUrl = uri;
        if (uri.startsWith('ipfs://')) {
            fetchUrl = uri.replace('ipfs://', 'https://ipfs.io/ipfs/');
        }

        const response = await fetch(fetchUrl, {
            signal: AbortSignal.timeout(5000) // 5 second timeout
        });
        const metadata = await response.json();

        return {
            name: metadata.name,
            symbol: metadata.symbol,
            image: metadata.image?.startsWith('ipfs://')
                ? metadata.image.replace('ipfs://', 'https://ipfs.io/ipfs/')
                : metadata.image,
        };
    } catch (error) {
        return null;
    }
}

// Get SOL price
async function getSOLPrice(): Promise<number> {
    try {
        const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd");
        const data = await response.json();
        return data.solana?.usd || 200;
    } catch {
        return 200;
    }
}

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const address = searchParams.get("address");

        if (!address) {
            return NextResponse.json(
                { error: "Wallet address is required" },
                { status: 400 }
            );
        }

        console.log(`\n========================================`);
        console.log(`🔍 Fetching wallet: ${address}`);
        console.log(`========================================`);

        const publicKey = new PublicKey(address);

        // Get token list
        console.log("\n📚 Loading token metadata...");
        const tokenList = await getTokenList();

        // Get SOL price
        console.log("💰 Fetching SOL price...");
        const solPrice = await getSOLPrice();
        console.log(`   SOL Price: $${solPrice.toFixed(2)}`);

        // Get SOL balance
        console.log("\n💎 Fetching SOL balance...");
        const solBalance = await connection.getBalance(publicKey);
        const solBalanceInSOL = solBalance / 1e9;
        console.log(`   Balance: ${solBalanceInSOL.toFixed(4)} SOL`);

        // Get token accounts
        console.log("\n🪙 Fetching token accounts...");
        const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
            programId: TOKEN_PROGRAM_ID,
        });

        console.log(`   Total accounts found: ${tokenAccounts.value.length}`);

        // Build token holdings with enhanced metadata
        console.log("\n📦 Fetching metadata for each token...");
        const tokenHoldings = await Promise.all(
            tokenAccounts.value.map(async (account, index) => {
                const parsedInfo = account.account.data.parsed.info;
                const mint = parsedInfo.mint;
                const balance = parsedInfo.tokenAmount.uiAmount || 0;
                const decimals = parsedInfo.tokenAmount.decimals;

                console.log(`\n   [${index + 1}/${tokenAccounts.value.length}] ${mint.slice(0, 8)}... (Balance: ${balance})`);

                // Try multiple sources for metadata
                let name = "Unknown Token";
                let symbol = mint.slice(0, 4).toUpperCase();
                let logoURI: string | undefined;

                // 1. Try Jupiter token list first (fastest)
                const jupiterToken = tokenList.get(mint);
                if (jupiterToken) {
                    name = jupiterToken.name;
                    symbol = jupiterToken.symbol;
                    logoURI = jupiterToken.logoURI;
                    console.log(`      ✅ Jupiter: ${symbol} - ${name}`);
                } else {
                    console.log(`      ⚠️ Not in Jupiter list, fetching on-chain...`);

                    // 2. Try on-chain metadata
                    const onChainMeta = await getOnChainMetadata(mint);
                    if (onChainMeta && onChainMeta.name) {
                        name = onChainMeta.name;
                        symbol = onChainMeta.symbol || symbol;
                        console.log(`      ✅ On-chain: ${symbol} - ${name}`);

                        // 3. Try to fetch from metadata URI
                        if (onChainMeta.uri) {
                            const uriMeta = await fetchMetadataFromURI(onChainMeta.uri);
                            if (uriMeta) {
                                name = uriMeta.name || name;
                                symbol = uriMeta.symbol || symbol;
                                logoURI = uriMeta.image;
                                console.log(`      ✅ URI metadata: ${symbol} - ${name}`);
                            }
                        }
                    } else {
                        console.log(`      ❌ No metadata found`);
                    }
                }

                return {
                    mint,
                    name,
                    symbol,
                    logoURI,
                    balance,
                    decimals,
                    currentPrice: 0,
                    currentMarketcap: 0,
                    valueUSD: 0,
                    valueSOL: 0,
                };
            })
        );

        console.log(`\n✅ Total tokens processed: ${tokenHoldings.length}`);

        // Simple alpha score
        const tokensWithBalance = tokenHoldings.filter(t => t.balance > 0).length;
        const alphaScore = {
            winrate: tokensWithBalance > 0 ? 50 : 0,
            totalTrades: tokenHoldings.length,
            wins: Math.floor(tokensWithBalance / 2),
            losses: Math.ceil(tokensWithBalance / 2),
            rating: tokensWithBalance > 10 ? "Degen" : tokensWithBalance > 5 ? "Diamond Hands" : "Jeet",
            ratingColor: tokensWithBalance > 10 ? "text-accent" : tokensWithBalance > 5 ? "text-primary" : "text-muted-foreground",
            lastAnalyzed: new Date(),
            trades: [],
        };

        const response = {
            walletAddress: address,
            walletBalance: {
                address,
                solBalance: solBalanceInSOL,
                solBalanceUSD: solBalanceInSOL * solPrice,
                totalNetWorth: solBalanceInSOL,
                totalNetWorthUSD: solBalanceInSOL * solPrice,
                lastUpdated: new Date(),
            },
            tokenHoldings,
            alphaScore,
            transactions: [],
            isLoading: false,
            error: null,
        };

        console.log(`\n========================================`);
        console.log(`✅ SUCCESS - Returning ${tokenHoldings.length} tokens`);
        console.log(`========================================\n`);

        return NextResponse.json(response);
    } catch (error) {
        console.error("\n========================================");
        console.error("❌ ERROR");
        console.error(error);
        console.error("========================================\n");

        return NextResponse.json(
            {
                error: "Failed to fetch wallet data",
                details: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
