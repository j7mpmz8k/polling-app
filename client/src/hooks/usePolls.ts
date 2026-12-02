import { useState, useEffect } from "react";
import { Poll } from "../pages/PollDetail";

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

  return { polls, setPolls, loading, error };
}
