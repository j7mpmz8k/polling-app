import { useState, SubmitEvent, ReactElement } from "react";
import { Poll, PollOption } from "../hooks/usePolls";
import ErrorBanner from "./ErrorBanner";

interface VoteFormProps {
  pollId: number;
  options: PollOption[];
  onVoted: (updatedPoll: Poll) => void;
}

function VoteForm(props: VoteFormProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setError("");

    if (selectedOptionId === null) {
      setError("Please select an option.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/polls/${props.pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ option_id: selectedOptionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
      } else {
        // Fill in userVoteOptionId so anonymous voters also see their choice in results
        props.onVoted({ ...data.poll, userVoteOptionId: selectedOptionId });
      }
    } catch {
      setError("Failed to submit vote.");
    }
    setSubmitting(false);
  }

  const radioOptions: ReactElement[] = [];
  for (const option of props.options) {
    radioOptions.push(
      <label key={option.id} className="vote-option">
        <input
          type="radio"
          name="poll-option"
          checked={selectedOptionId === option.id}
          onChange={() => setSelectedOptionId(option.id)}
        />
        {option.text}
      </label>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="vote-form">
      <ErrorBanner message={error} />
      {radioOptions}
      <button type="submit" disabled={submitting} className="btn btn-primary">
        Vote
      </button>
    </form>
  );
}

export default VoteForm;
