import { useState, useEffect, ReactElement } from "react";
import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router";

interface Poll {
  id: number;
  title: string;
  creatorUsername: string;
  totalVotes: number;
}

function Home() {
  const user = useAuth().user;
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

  let greeting = "Welcome, Stranger!";
  let createPollLink;
  if (user) {
    greeting = `Welcome, ${user.username}!`;
    createPollLink = <Link to="/polls/new">Create Poll</Link>;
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
      <div key={poll.id} className="poll-card">
        <h3>
          <Link to={`/polls/${poll.id}`}>{poll.title}</Link>
        </h3>
        <p>
          Created by {poll.creatorUsername} · {poll.totalVotes} votes
        </p>
      </div>
    );
  }

  let pollList = <p>No polls yet.</p>;
  if (pollItems.length > 0) {
    pollList = <div>{pollItems}</div>;
  }

  return (
    <div>
      <h2>{greeting}</h2>
      {createPollLink}
      {errorBanner}
      {pollList}
    </div>
  );
}

export default Home;
