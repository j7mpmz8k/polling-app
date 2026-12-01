import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import PollResults from "../components/PollResults";
import LoginPrompt from "../components/LoginPrompt";
import VoteForm from "../components/VoteForm";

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

function PollDetail() {
  const id = useParams().id;
  const navigate = useNavigate();
  const user = useAuth().user;

  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [votedOptionId, setVotedOptionId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchPoll() {
      try {
        const res = await fetch(`/api/polls/${id}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error);
        } else {
          setPoll(data.poll);
        }
      } catch {
        setError("Failed to load poll.");
      }
      setLoading(false);
    }

    fetchPoll();
  }, [id]);

  async function handleDelete() {
    try {
      const res = await fetch(`/api/polls/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      navigate("/");
    } catch {
      setError("Failed to delete poll.");
    }
  }

  function handleVoted(updatedPoll: Poll, optionId: number) {
    setPoll(updatedPoll);
    setVotedOptionId(optionId);
  }

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!poll) {
    return <p className="error-message">{error || "Poll not found."}</p>;
  }

  let errorBanner = null;
  if (error) {
    errorBanner = <p className="error-message">{error}</p>;
  }

  let descriptionBlock = null;
  if (poll.description) {
    descriptionBlock = <p className="poll-description">{poll.description}</p>;
  }

  let deleteButton = null;
  if (user && user.id === poll.userId) {
    deleteButton = (
      <button onClick={handleDelete} className="btn btn-danger">
        Delete Poll
      </button>
    );
  }

  const chosenOptionId = poll.userVoteOptionId || votedOptionId;
  let pollBody;
  if (chosenOptionId !== null) {
    pollBody = (
      <PollResults
        options={poll.options}
        totalVotes={poll.totalVotes}
        chosenOptionId={chosenOptionId}
      />
    );
  } else if (!user && !poll.allowAnonymous) {
    pollBody = <LoginPrompt pollId={poll.id} options={poll.options} />;
  } else {
    pollBody = (
      <VoteForm
        pollId={poll.id}
        options={poll.options}
        onVoted={handleVoted}
      />
    );
  }

  const createdDate = new Date(poll.createdAt).toLocaleDateString();

  return (
    <div className="poll-detail">
      <h2>{poll.title}</h2>
      {descriptionBlock}
      <p className="poll-meta">
        Created by {poll.creatorUsername} on {createdDate}
      </p>
      {errorBanner}
      {pollBody}
      {deleteButton}
    </div>
  );
}

export default PollDetail;
