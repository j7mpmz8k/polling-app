import { ReactElement } from "react";
import { useAuth } from "../hooks/useAuth";
import { usePolls } from "../hooks/usePolls";
import { Link } from "react-router";
import PollCard from "../components/PollCard";
import ErrorBanner from "../components/ErrorBanner";

function Home() {
  const user = useAuth().user;
  const { polls, loading, error } = usePolls();

  let greeting = "Welcome, Stranger!";
  let createPollLink = null;
  if (user) {
    greeting = `Welcome, ${user.username}!`;
    createPollLink = (
      <Link to="/polls/new" className="btn btn-primary">
        Create Poll
      </Link>
    );
  }

  if (loading) {
    return <p className="loading-state">Loading...</p>;
  }

  const pollItems: ReactElement[] = [];
  for (const poll of polls) {
    pollItems.push(<PollCard key={poll.id} poll={poll} />);
  }

  let pollList = <p className="empty-state">No polls yet. Be the first to create one!</p>;
  if (pollItems.length > 0) {
    pollList = <div className="poll-grid">{pollItems}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>{greeting}</h2>
        {createPollLink}
      </div>
      <ErrorBanner message={error} />
      {pollList}
    </div>
  );
}

export default Home;
