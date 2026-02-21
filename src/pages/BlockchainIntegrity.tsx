import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Shield, ExternalLink, Copy, CheckCircle2, Loader2, Link2, AlertTriangle, RefreshCw, ShieldCheck, ShieldX } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../firebaseConfig';
import { ref, onValue, push, set, query, orderByChild, limitToLast } from 'firebase/database';
import { toast } from 'sonner';

// API Base URL - Use environment variable for production (ngrok/tunnel), fallback to local for dev
const API_BASE = import.meta.env.VITE_API_URL || 'http://192.168.1.14:5001/api';

// Types
interface HashRecord {
    current_hash: string;
    last_updated: string;
    trigger_source: string;
    batch_size?: number;
    parameters_hashed?: number;
    blockchain_tx?: string;
    etherscan_url?: string;
    restored_from_blockchain?: boolean;
}

interface HistoryEntry extends HashRecord {
    id: string;
    saved_at?: string;
    validation_status?: 'valid' | 'invalid' | 'pending';
}

interface ValidationResult {
    is_valid: boolean;
    exists_on_blockchain: boolean;
    blockchain_timestamp?: number;
}

export function BlockchainIntegrity() {
    const [currentHash, setCurrentHash] = useState<HashRecord | null>(null);
    const [hashHistory, setHashHistory] = useState<HistoryEntry[]>([]);
    const [copiedHash, setCopiedHash] = useState<string | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    // Validation states
    const [isValidating, setIsValidating] = useState(false);
    const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
    const [isRestoring, setIsRestoring] = useState(false);
    const [blockchainHash, setBlockchainHash] = useState<string | null>(null);

    // Auto-validate hash against blockchain
    const autoValidateHash = async (hashToValidate: string) => {
        if (!hashToValidate) return;

        setIsValidating(true);
        try {
            const response = await fetch(`${API_BASE}/validate/${hashToValidate}`);
            const data = await response.json();

            setValidationResult({
                is_valid: data.is_valid,
                exists_on_blockchain: data.exists_on_blockchain,
                blockchain_timestamp: data.blockchain_timestamp
            });

            // Get latest blockchain hash for comparison
            const latestRes = await fetch(`${API_BASE}/latest-blockchain-hash`);
            const latestData = await latestRes.json();
            if (latestData.success) {
                setBlockchainHash(latestData.hash);
            }

            // Show toast notification
            if (!data.is_valid) {
                toast.error('TAMPERING DETECTED! Hash does not match blockchain record.');
            }
        } catch (error) {
            console.error('Auto-validation error:', error);
            // Don't show error toast for auto-validation to avoid spam
        } finally {
            setIsValidating(false);
        }
    };

    // Listen to Firebase /hasiling node for current hash
    useEffect(() => {
        const hashRef = ref(db, '/hasiling');
        const unsubscribe = onValue(hashRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setCurrentHash(data);
                setIsConnected(true);

                // AUTO-VALIDATE: Check hash against blockchain whenever it changes
                autoValidateHash(data.current_hash);

                // Save to history in Firebase (if new)
                const historyRef = ref(db, '/hasiling_history');
                const newHistoryRef = push(historyRef);

                const checkRef = ref(db, '/hasiling_history');
                onValue(checkRef, (histSnap) => {
                    const histData = histSnap.val();
                    if (histData) {
                        const exists = Object.values(histData).some(
                            (entry: any) => entry.last_updated === data.last_updated
                        );
                        if (!exists) {
                            set(newHistoryRef, {
                                ...data,
                                saved_at: new Date().toISOString()
                            });
                        }
                    } else {
                        set(newHistoryRef, {
                            ...data,
                            saved_at: new Date().toISOString()
                        });
                    }
                }, { onlyOnce: true });
            }
        }, () => {
            setIsConnected(false);
        });

        return () => unsubscribe();
    }, []);

    // Listen to Firebase /hasiling_history for persistent history
    useEffect(() => {
        const historyRef = query(
            ref(db, '/hasiling_history'),
            orderByChild('saved_at'),
            limitToLast(10)
        );

        const unsubscribe = onValue(historyRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const entries: HistoryEntry[] = Object.entries(data).map(([key, value]: [string, any]) => ({
                    id: key,
                    ...value
                }));
                entries.sort((a, b) => {
                    const aTime = new Date(a.saved_at || a.last_updated).getTime();
                    const bTime = new Date(b.saved_at || b.last_updated).getTime();
                    return bTime - aTime;
                });
                setHashHistory(entries.slice(0, 10));
            }
        });

        return () => unsubscribe();
    }, []);

    // Validate hash against blockchain
    const validateHash = async () => {
        if (!currentHash?.current_hash) return;

        setIsValidating(true);
        try {
            const response = await fetch(`${API_BASE}/validate/${currentHash.current_hash}`);
            const data = await response.json();

            setValidationResult({
                is_valid: data.is_valid,
                exists_on_blockchain: data.exists_on_blockchain,
                blockchain_timestamp: data.blockchain_timestamp
            });

            // Also get latest blockchain hash for comparison
            const latestRes = await fetch(`${API_BASE}/latest-blockchain-hash`);
            const latestData = await latestRes.json();
            if (latestData.success) {
                setBlockchainHash(latestData.hash);
            }

            if (data.is_valid) {
                toast.success('Hash is valid! Matches blockchain record.');
            } else {
                toast.error('Hash mismatch detected! Data may have been tampered.');
            }
        } catch (error) {
            toast.error('Failed to validate. Make sure validation API is running.');
            console.error('Validation error:', error);
        } finally {
            setIsValidating(false);
        }
    };

    // Restore correct hash from blockchain
    const restoreHash = async () => {
        setIsRestoring(true);
        try {
            const response = await fetch(`${API_BASE}/restore-hash`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await response.json();

            if (data.success) {
                toast.success('Hash restored from blockchain!');
                setValidationResult(null);
            } else {
                toast.error('Failed to restore hash: ' + data.error);
            }
        } catch (error) {
            toast.error('Failed to restore. Make sure validation API is running.');
            console.error('Restore error:', error);
        } finally {
            setIsRestoring(false);
        }
    };

    // Copy hash to clipboard
    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedHash(text);
            toast.success('Hash copied to clipboard!');
            setTimeout(() => setCopiedHash(null), 2000);
        } catch {
            toast.error('Failed to copy');
        }
    };

    // Truncate hash for display
    const truncateHash = (hash: string, start = 10, end = 8) => {
        if (!hash) return '';
        if (hash.length <= start + end) return hash;
        return `${hash.slice(0, start)}...${hash.slice(-end)}`;
    };

    // Format date
    const formatDate = (dateStr: string) => {
        if (!dateStr) return 'N/A';
        return dateStr;
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Header */}
            <div>
                <h1 className="flex items-center gap-2">
                    <Shield className="h-7 w-7 text-blue-600 dark:text-primary" />
                    Blockchain Integrity
                </h1>
                <p className="text-gray-600 dark:text-muted-foreground">
                    Real-time data integrity verification using SHA-256 hashing and Ethereum blockchain
                </p>
            </div>

            {/* Tamper Warning Alert */}
            {validationResult && !validationResult.is_valid && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Alert className="border-red-500 bg-red-50 dark:bg-red-950/30">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        <AlertDescription className="ml-2">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <p className="font-semibold text-red-800 dark:text-red-400">
                                        Data Tampering Detected!
                                    </p>
                                    <p className="text-sm text-red-700 dark:text-red-300">
                                        The hash in Firebase does not match the blockchain record.
                                        Someone may have edited the data manually.
                                    </p>
                                    {blockchainHash && (
                                        <p className="text-xs text-red-600 dark:text-red-400 mt-1 font-mono">
                                            Blockchain hash: {truncateHash(blockchainHash, 12, 10)}
                                        </p>
                                    )}
                                </div>
                                <Button
                                    variant="destructive"
                                    onClick={restoreHash}
                                    disabled={isRestoring}
                                    className="shrink-0"
                                >
                                    {isRestoring ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Restoring...
                                        </>
                                    ) : (
                                        <>
                                            <RefreshCw className="h-4 w-4 mr-2" />
                                            Restore Correct Hash
                                        </>
                                    )}
                                </Button>
                            </div>
                        </AlertDescription>
                    </Alert>
                </motion.div>
            )}

            {/* Valid Confirmation Alert */}
            {validationResult && validationResult.is_valid && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Alert className="border-green-500 bg-green-50 dark:bg-green-950/30">
                        <ShieldCheck className="h-5 w-5 text-green-600" />
                        <AlertDescription className="ml-2">
                            <p className="font-semibold text-green-800 dark:text-green-400">
                                Data Integrity Verified
                            </p>
                            <p className="text-sm text-green-700 dark:text-green-300">
                                The hash matches the immutable blockchain record. Data has not been tampered with.
                            </p>
                        </AlertDescription>
                    </Alert>
                </motion.div>
            )}

            {/* Status Card */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.4 }}
            >
                <Card className="overflow-hidden">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <div className="relative">
                                    <Shield className="h-5 w-5 text-blue-600 dark:text-primary" />
                                    {isConnected && (
                                        <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                                    )}
                                </div>
                                Data Integrity Status
                            </CardTitle>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={validateHash}
                                    disabled={isValidating || !currentHash}
                                    className="border-blue-300 dark:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                                >
                                    {isValidating ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Validating...
                                        </>
                                    ) : (
                                        <>
                                            <ShieldCheck className="h-4 w-4 mr-2" />
                                            Validate
                                        </>
                                    )}
                                </Button>
                                <Badge
                                    variant={isConnected ? "default" : "secondary"}
                                    className={isConnected ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100" : ""}
                                >
                                    {isConnected ? "Connected" : "Disconnected"}
                                </Badge>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* Explanation Box */}
                            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                                <h4 className="font-medium mb-2 flex items-center gap-2 text-blue-800 dark:text-green-400">
                                    <CheckCircle2 className="h-4 w-4" />
                                    How It Works
                                </h4>
                                <p className="text-sm text-blue-700 dark:text-muted-foreground leading-relaxed">
                                    Every 10 seconds, sensor data from your gas generator is hashed using SHA-256 algorithm.
                                    This cryptographic fingerprint is then stored on the Ethereum Sepolia blockchain,
                                    creating an immutable record that proves your data has not been tampered with.
                                </p>
                            </div>

                            {/* Current Hash Display */}
                            {currentHash && (
                                <motion.div
                                    initial={{ scale: 0.95, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className={`relative overflow-hidden rounded-lg border ${validationResult
                                        ? validationResult.is_valid
                                            ? 'border-green-300 dark:border-green-700'
                                            : 'border-red-300 dark:border-red-700'
                                        : 'border-gray-200 dark:border-gray-700'
                                        } bg-gradient-to-r from-blue-50 via-white to-blue-50 dark:from-blue-950/20 dark:via-gray-900 dark:to-blue-950/20`}
                                >
                                    {/* Mining Animation Background */}
                                    <div className="absolute inset-0 overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-100/50 dark:via-blue-500/10 to-transparent animate-[shimmer_2s_infinite]"
                                            style={{ backgroundSize: '200% 100%' }} />
                                    </div>

                                    <div className="relative p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700 dark:text-muted-foreground">Latest Hash</span>
                                            <div className="flex items-center gap-2">
                                                {validationResult ? (
                                                    validationResult.is_valid ? (
                                                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                                                            <ShieldCheck className="h-3 w-3 mr-1" />
                                                            Valid
                                                        </Badge>
                                                    ) : (
                                                        <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100">
                                                            <ShieldX className="h-3 w-3 mr-1" />
                                                            Invalid
                                                        </Badge>
                                                    )
                                                ) : (
                                                    <>
                                                        <Loader2 className="h-3 w-3 animate-spin text-blue-600 dark:text-primary" />
                                                        <span className="text-xs text-gray-600 dark:text-muted-foreground">Live</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Hash Value with Mining Effect */}
                                        <div className="flex items-center gap-2">
                                            <code className={`flex-1 font-mono text-sm sm:text-base px-3 py-2 rounded border overflow-x-auto ${validationResult && !validationResult.is_valid
                                                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-800 dark:text-red-400'
                                                : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-green-400'
                                                }`}>
                                                {truncateHash(currentHash.current_hash, 16, 12)}
                                            </code>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9 shrink-0 hover:bg-blue-600 hover:text-white transition-colors border-gray-300 dark:border-gray-600"
                                                onClick={() => copyToClipboard(currentHash.current_hash)}
                                            >
                                                {copiedHash === currentHash.current_hash ? (
                                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                ) : (
                                                    <Copy className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>

                                        {/* Meta Info */}
                                        <div className="flex flex-wrap gap-4 text-xs text-gray-600 dark:text-gray-400">
                                            <span>Time: {currentHash.last_updated}</span>
                                            <span>Source: {currentHash.trigger_source}</span>
                                            {currentHash.parameters_hashed && (
                                                <span>Params: {currentHash.parameters_hashed}</span>
                                            )}
                                            {currentHash.restored_from_blockchain && (
                                                <Badge variant="outline" className="text-xs border-blue-300 text-blue-600 dark:text-blue-400">
                                                    Restored from Blockchain
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Blockchain Link */}
                                        {currentHash.etherscan_url && (
                                            <a
                                                href={currentHash.etherscan_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-primary hover:underline font-medium"
                                            >
                                                <Link2 className="h-4 w-4" />
                                                View on Etherscan
                                                <ExternalLink className="h-3 w-3" />
                                            </a>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Hash History Table */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
            >
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>Hash History (Persistent)</span>
                            <Badge variant="outline" className="font-normal border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300">
                                Last {hashHistory.length} records
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {hashHistory.length === 0 ? (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                <p>Waiting for hash data...</p>
                                <p className="text-sm">Data will appear when sensor readings are hashed</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto -mx-6 px-6">
                                <table className="w-full min-w-[600px]">
                                    <thead>
                                        <tr className="border-b border-gray-200 dark:border-gray-700">
                                            <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Hash</th>
                                            <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Timestamp</th>
                                            <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Source</th>
                                            <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Blockchain</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {hashHistory.map((entry, index) => (
                                            <motion.tr
                                                key={entry.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
                                            >
                                                {/* Hash Column */}
                                                <td className="py-3 px-2">
                                                    <div className="flex items-center gap-2">
                                                        <code className="font-mono text-xs sm:text-sm bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors text-gray-800 dark:text-green-400">
                                                            {truncateHash(entry.current_hash, 8, 6)}
                                                        </code>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                                            onClick={() => copyToClipboard(entry.current_hash)}
                                                        >
                                                            {copiedHash === entry.current_hash ? (
                                                                <CheckCircle2 className="h-3 w-3 text-green-500" />
                                                            ) : (
                                                                <Copy className="h-3 w-3" />
                                                            )}
                                                        </Button>
                                                    </div>
                                                </td>

                                                {/* Timestamp Column */}
                                                <td className="py-3 px-2 text-sm text-gray-600 dark:text-gray-400">
                                                    {formatDate(entry.last_updated)}
                                                </td>

                                                {/* Source Column */}
                                                <td className="py-3 px-2">
                                                    <Badge variant="outline" className="text-xs border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300">
                                                        {entry.trigger_source}
                                                    </Badge>
                                                </td>

                                                {/* Blockchain Link Column */}
                                                <td className="py-3 px-2">
                                                    {entry.etherscan_url ? (
                                                        <a
                                                            href={entry.etherscan_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-primary hover:underline font-medium"
                                                        >
                                                            <ExternalLink className="h-3 w-3" />
                                                            <span className="hidden sm:inline">View Tx</span>
                                                        </a>
                                                    ) : (
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">Local only</span>
                                                    )}
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card className="h-full hover:shadow-md transition-shadow border-blue-200 dark:border-primary/30">
                        <CardContent className="pt-6">
                            <div className="text-3xl font-bold text-blue-600 dark:text-primary">SHA-256</div>
                            <p className="text-sm text-gray-600 dark:text-muted-foreground mt-1">Cryptographic Algorithm</p>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.35 }}
                >
                    <Card className="h-full hover:shadow-md transition-shadow border-green-200 dark:border-primary/30">
                        <CardContent className="pt-6">
                            <div className="text-3xl font-bold text-green-600 dark:text-primary">8</div>
                            <p className="text-sm text-gray-600 dark:text-muted-foreground mt-1">Parameters Monitored</p>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    <Card className="h-full hover:shadow-md transition-shadow border-purple-200 dark:border-primary/30">
                        <CardContent className="pt-6">
                            <div className="text-3xl font-bold text-purple-600 dark:text-primary">10s</div>
                            <p className="text-sm text-gray-600 dark:text-muted-foreground mt-1">Batch Interval</p>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* CSS Animation for shimmer effect */}
            <style>{`
                @keyframes shimmer {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
            `}</style>
        </motion.div>
    );
}
