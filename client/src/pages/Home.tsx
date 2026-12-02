import { ReactElement } from "react";
import { useAuth } from "../hooks/useAuth";
import { usePolls } from "../hooks/usePolls";
import { Link } from "react-router";
import PollCard from "../components/PollCard";

function Home() {
  const user = useAuth().user;
  const pollData = usePolls();

  let greeting = "Welcome, Stranger!";
  let createPollLink = null;
  if (user) {
    greeting = `Welcome, ${user.username}!`;
    createPollLink = <Link to="/polls/new">Create Poll</Link>;
  }

  if (pollData.loading) {
    return <p>Loading...</p>;
  }

  let errorBanner = null;
  if (pollData.error) {
    errorBanner = <p className="error-message">{pollData.error}</p>;
  }

  const pollItems: ReactElement[] = [];
  for (const poll of pollData.polls) {
    pollItems.push(<PollCard key={poll.id} poll={poll} />);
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
