import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { CREDICAST_ABI, CONTRACT_ADDRESS, SHARDEUM_CHAIN } from "../utils/contract";

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [provider, setProvider]     = useState(null);
  const [signer, setSigner]         = useState(null);
  const [contract, setContract]     = useState(null);
  const [account, setAccount]       = useState(null);
  const [chainId, setChainId]       = useState(null);
  const [isAdmin, setIsAdmin]       = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError]           = useState(null);
  const [userStats, setUserStats]   = useState(null);

  const setupContract = useCallback((signerOrProvider) => {
    if (CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") return null;
    return new ethers.Contract(CONTRACT_ADDRESS, CREDICAST_ABI, signerOrProvider);
  }, []);

  const checkAdmin = useCallback(async (contractInstance, userAddress) => {
    try {
      const adminAddr = await contractInstance.admin();
      setIsAdmin(adminAddr.toLowerCase() === userAddress.toLowerCase());
    } catch { setIsAdmin(false); }
  }, []);

  const loadUserStats = useCallback(async (contractInstance, address) => {
    try {
      const stats = await contractInstance.getUserStats(address);
      setUserStats({
        credibilityScore: stats.credibilityScore.toString(),
        totalBets:        stats.totalBets.toString(),
        correctBets:      stats.correctBets.toString(),
        totalWon:         ethers.formatEther(stats.totalWon),
        totalLost:        ethers.formatEther(stats.totalLost),
        joinedAt:         stats.joinedAt.toString(),
      });
    } catch { setUserStats(null); }
  }, []);

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setError("No wallet detected. Please install MetaMask.");
      return;
    }
    setConnecting(true);
    setError(null);
    try {
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await web3Provider.send("eth_requestAccounts", []);
      const network  = await web3Provider.getNetwork();
      const web3Signer = await web3Provider.getSigner();
      const addr = accounts[0];

      setProvider(web3Provider);
      setSigner(web3Signer);
      setAccount(addr);
      setChainId(Number(network.chainId));

      const c = setupContract(web3Signer);
      setContract(c);

      if (c) {
        await checkAdmin(c, addr);
        await loadUserStats(c, addr);
      }
    } catch (e) {
      setError(e.message || "Failed to connect wallet");
    } finally {
      setConnecting(false);
    }
  }, [setupContract, checkAdmin, loadUserStats]);

  const disconnectWallet = useCallback(() => {
    setProvider(null); setSigner(null); setContract(null);
    setAccount(null); setChainId(null); setIsAdmin(false);
    setUserStats(null);
  }, []);

  const switchToShardeum = useCallback(async () => {
    try {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [SHARDEUM_CHAIN],
      });
    } catch (e) { setError(e.message); }
  }, []);

  // Listen to wallet events
  useEffect(() => {
    if (!window.ethereum) return;
    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) disconnectWallet();
      else { setAccount(accounts[0]); connectWallet(); }
    };
    const handleChainChanged = () => window.location.reload();

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [connectWallet, disconnectWallet]);

  // Auto-connect if previously connected
  useEffect(() => {
    if (window.ethereum?.selectedAddress) connectWallet();
  }, []);

  const refreshUserStats = useCallback(async () => {
    if (contract && account) await loadUserStats(contract, account);
  }, [contract, account, loadUserStats]);

  return (
    <Web3Context.Provider value={{
      provider, signer, contract, account, chainId,
      isAdmin, connecting, error, userStats,
      connectWallet, disconnectWallet, switchToShardeum, refreshUserStats,
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export const useWeb3 = () => {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error("useWeb3 must be used within Web3Provider");
  return ctx;
};
