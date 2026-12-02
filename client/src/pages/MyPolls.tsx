import { useState, ReactElement } from "react";
import { useRequireUser } from "../hooks/useRequireUser";
import { usePolls } from "../hooks/usePolls";
import { Poll } from "./PollDetail";
import PollCard from "../components/PollCard";

function MyPolls() {
  const user = useRequireUser();
  const pollData = usePolls();
  const [deleteError, setDeleteError] = useState("");

  if (!user) {
    return null;
  }

  async function handleDelete(pollId: number) {
    setDeleteError("");
    try {
      const res = await fetch(`/api/polls/${pollId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error);
        return;
      }

      const remaining: Poll[] = [];
      for (const poll of pollData.polls) {
        if (poll.id !== pollId) {
          remaining.push(poll);
        }
      }
      pollData.setPolls(remaining);
    } catch {
      setDeleteError("Failed to delete poll.");
    }
  }

  if (pollData.loading) {
    return <p>Loading...</p>;
  }

  const error = deleteError || pollData.error;
  let errorBanner = null;
  if (error) {
    errorBanner = <p className="error-message">{error}</p>;
  }

  const pollItems: ReactElement[] = [];
  for (const poll of pollData.polls) {
    if (poll.userId === user.id) {
      pollItems.push(
        <PollCard key={poll.id} poll={poll}>
          <button onClick={() => handleDelete(poll.id)} className="btn btn-danger">
            Delete
          </button>
        </PollCard>
      );
    }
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
