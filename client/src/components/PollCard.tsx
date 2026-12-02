import { ReactNode } from "react";
import { Link } from "react-router";
import { Poll } from "../hooks/usePolls";

interface PollCardProps {
  poll: Poll;
  children?: ReactNode;
}

function PollCard(props: PollCardProps) {
  let accessBadge = <span className="badge badge-locked">Login required</span>;
  if (props.poll.allowAnonymous) {
    accessBadge = <span className="badge badge-open">Open to guests</span>;
  }

  return (
    <div className="poll-card">
      <h3>
        <Link to={`/polls/${props.poll.id}`}>{props.poll.title}</Link>
      </h3>
      <div className="poll-card-meta">
        <span>by {props.poll.creatorUsername}</span>
        <span className="badge badge-votes">{props.poll.totalVotes} votes</span>
        {accessBadge}
      </div>
      {props.children}
    </div>
  );
}

export default PollCard;
