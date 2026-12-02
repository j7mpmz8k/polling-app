import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { Poll } from "../hooks/usePolls";
import PollResults from "../components/PollResults";
import LoginPrompt from "../components/LoginPrompt";
import VoteForm from "../components/VoteForm";
import DeletePollButton from "../components/DeletePollButton";

function PollDetail() {
  const pollId = useParams().id;
  const navigate = useNavigate();
  const user = useAuth().user;

  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPoll() {
      setPoll(null);
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/polls/${pollId}`);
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
  }, [pollId]);

  if (loading) {
    return <p className="loading-state">Loading...</p>;
  }

  if (!poll) {
    return <p className="error-message">{error || "Poll not found."}</p>;
  }

  let descriptionBlock = null;
  if (poll.description) {
    descriptionBlock = <p className="poll-description">{poll.description}</p>;
  }

  let deleteButton = null;
  if (user && user.id === poll.userId) {
    deleteButton = (
      <DeletePollButton pollId={poll.id} onDeleted={() => navigate("/")} />
    );
  }

  let pollBody;
  if (poll.userVoteOptionId !== null) {
    pollBody = (
      <PollResults
        options={poll.options}
        totalVotes={poll.totalVotes}
        votedOptionId={poll.userVoteOptionId}
      />
    );
  } else if (!user && !poll.allowAnonymous) {
    pollBody = <LoginPrompt pollId={poll.id} options={poll.options} />;
  } else {
    pollBody = (
      <VoteForm
        pollId={poll.id}
        options={poll.options}
        onVoted={setPoll}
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
      {pollBody}
      {deleteButton}
    </div>
  );
}

export default PollDetail;
