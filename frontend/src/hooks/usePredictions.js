import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { useWeb3 } from "../context/Web3Context";

export function usePredictions() {
  const { contract, account } = useWeb3();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);

  const formatPrediction = (p) => ({
    id:        p.id.toString(),
    creator:   p.creator,
    question:  p.question,
    category:  p.category,
    deadline:  Number(p.deadline) * 1000,  // to ms
    totalYes:  ethers.formatEther(p.totalYes),
    totalNo:   ethers.formatEther(p.totalNo),
    resolved:  p.resolved,
    outcome:   p.outcome,
    cancelled: p.cancelled,
    createdAt: Number(p.createdAt) * 1000,
    totalPool: ethers.formatEther(p.totalYes + p.totalNo),
    yesPercent: (p.totalYes + p.totalNo) > 0n
      ? Math.round(Number(p.totalYes * 100n / (p.totalYes + p.totalNo)))
      : 50,
  });

  const fetchAll = useCallback(async () => {
    if (!contract) return;
    setLoading(true);
    setError(null);
    try {
      const raw = await contract.getAllPredictions();
      setPredictions(raw.map(formatPrediction));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [contract]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { predictions, loading, error, refresh: fetchAll };
}

export function usePrediction(id) {
  const { contract, account } = useWeb3();
  const [prediction, setPrediction] = useState(null);
  const [userBet, setUserBet]       = useState(null);
  const [loading, setLoading]       = useState(false);

  const fetch = useCallback(async () => {
    if (!contract || !id) return;
    setLoading(true);
    try {
      const p   = await contract.getPrediction(id);
      const raw = {
        id:        p.id.toString(),
        creator:   p.creator,
        question:  p.question,
        category:  p.category,
        deadline:  Number(p.deadline) * 1000,
        totalYes:  ethers.formatEther(p.totalYes),
        totalNo:   ethers.formatEther(p.totalNo),
        resolved:  p.resolved,
        outcome:   p.outcome,
        cancelled: p.cancelled,
        createdAt: Number(p.createdAt) * 1000,
        totalPool: ethers.formatEther(p.totalYes + p.totalNo),
        yesPercent: (p.totalYes + p.totalNo) > 0n
          ? Math.round(Number(p.totalYes * 100n / (p.totalYes + p.totalNo)))
          : 50,
      };
      setPrediction(raw);

      if (account) {
        const bet = await contract.getUserBet(id, account);
        if (bet.amount > 0n) {
          setUserBet({
            amount:  ethers.formatEther(bet.amount),
            choice:  bet.choice,
            claimed: bet.claimed,
          });
        } else {
          setUserBet(null);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [contract, id, account]);

  useEffect(() => { fetch(); }, [fetch]);

  return { prediction, userBet, loading, refresh: fetch };
}

export function useLeaderboard() {
  const { contract } = useWeb3();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!contract) return;
    setLoading(true);
    contract.getTopUsers(20)
      .then(([addrs, scores]) => {
        setLeaders(addrs.map((a, i) => ({
          address: a,
          score: scores[i].toString(),
          rank: i + 1,
        })));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [contract]);

  return { leaders, loading };
}

export function usePlatformStats() {
  const { contract } = useWeb3();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!contract) return;
    contract.getPlatformStats()
      .then(s => setStats({
        totalPredictions: s.totalPredictions.toString(),
        totalUsers:       s.totalUsers.toString(),
        totalVolume:      ethers.formatEther(s.totalVolume),
        fees:             ethers.formatEther(s.fees),
      }))
      .catch(console.error);
  }, [contract]);

  return stats;
}
