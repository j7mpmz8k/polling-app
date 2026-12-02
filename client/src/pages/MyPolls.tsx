import { ReactElement } from "react";
import { useRequireUser } from "../hooks/useRequireUser";
import { usePolls } from "../hooks/usePolls";
import PollCard from "../components/PollCard";
import DeletePollButton from "../components/DeletePollButton";
import ErrorBanner from "../components/ErrorBanner";

function MyPolls() {
  const user = useRequireUser();
  const { polls, loading, error, removePoll } = usePolls();

  if (!user) {
    return null;
  }

  if (loading) {
    return <p className="loading-state">Loading...</p>;
  }

  const pollItems: ReactElement[] = [];
  for (const poll of polls) {
    if (poll.userId === user.id) {
      pollItems.push(
        <PollCard key={poll.id} poll={poll}>
          <DeletePollButton
            pollId={poll.id}
            onDeleted={() => removePoll(poll.id)}
          />
        </PollCard>
      );
    }
  }

  let pollList = <p className="empty-state">You haven't created any polls yet.</p>;
  if (pollItems.length > 0) {
    pollList = <div className="poll-grid">{pollItems}</div>;
  }

  return (
    <div>
      <h2>My Polls</h2>
      <ErrorBanner message={error} />
      {pollList}
    </div>
  );
}

export default MyPolls;
