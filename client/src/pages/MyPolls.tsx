import { useState, useEffect, ReactElement } from "react";
import { useRequireUser } from "../hooks/useRequireUser";
import PollCard from "../components/PollCard";

interface Poll {
  id: number;
  title: string;
  userId: number;
  creatorUsername: string;
  totalVotes: number;
}

function MyPolls() {
  const user = useRequireUser();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      return;
    }

    const currentUserId = user.id;
    async function fetchMyPolls() {
      try {
        const res = await fetch("/api/polls");
        const data = await res.json();
        if (!res.ok) {
          setError(data.error);
        } else {
          const mine: Poll[] = [];
          for (const poll of data.polls) {
            if (poll.userId === currentUserId) {
              mine.push(poll);
            }
          }
          setPolls(mine);
        }
      } catch {
        setError("Failed to load polls.");
      }
      setLoading(false);
    }

    fetchMyPolls();
  }, [user]);

  if (!user) {
    return null;
  }

  async function handleDelete(pollId: number) {
    setError("");
    try {
      const res = await fetch(`/api/polls/${pollId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }

      const remaining: Poll[] = [];
      for (const poll of polls) {
        if (poll.id !== pollId) {
          remaining.push(poll);
        }
      }
      setPolls(remaining);
    } catch {
      setError("Failed to delete poll.");
    }
  }

  if (loading) {
    return <p>Loading...</p>;
  }

  let errorBanner = null;
  if (error) {
    errorBanner = <p className="error-message">{error}</p>;
  }

  const pollItems: ReactElement[] = [];
  for (const poll of polls) {
    pollItems.push(
      <PollCard key={poll.id} poll={poll}>
        <button
          onClick={() => handleDelete(poll.id)}
          className="btn btn-danger"
        >
          Delete
        </button>
      </PollCard>
    );
  }

  let pollList = <p>You haven't created any polls yet.</p>;
  if (pollItems.length > 0) {
    pollList = <div>{pollItems}</div>;
  }

  return (
    <div>
      <h2>My Polls</h2>
      {errorBanner}
      {pollList}
    </div>
  );
}

export default MyPolls;
