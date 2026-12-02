import { useState, useEffect } from "react";

export interface PollOption {
  id: number;
  text: string;
  voteCount: number;
}

export interface Poll {
  id: number;
  title: string;
  description: string | null;
  allowAnonymous: boolean;
  createdAt: string;
  userId: number;
  creatorUsername: string;
  userVoteOptionId: number | null;
  totalVotes: number;
  options: PollOption[];
}

export function usePolls() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPolls() {
      try {
        const res = await fetch("/api/polls");
        const data = await res.json();
        if (!res.ok) {
          setError(data.error);
        } else {
          setPolls(data.polls);
        }
      } catch {
        setError("Failed to load polls.");
      }
      setLoading(false);
    }

    fetchPolls();
  }, []);

  function removePoll(pollId: number) {
    setPolls((currentPolls) => {
      const remaining: Poll[] = [];
      for (const poll of currentPolls) {
        if (poll.id !== pollId) {
          remaining.push(poll);
        }
      }
      return remaining;
    });
  }

  return { polls, loading, error, removePoll };
}
