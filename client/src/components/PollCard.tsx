import { ReactNode } from "react";
import { Link } from "react-router";

interface PollCardProps {
  poll: {
    id: number;
    title: string;
    creatorUsername: string;
    totalVotes: number;
  };
  children?: ReactNode;
}

function PollCard(props: PollCardProps) {
  return (
    <div className="poll-card">
      <h3>
        <Link to={`/polls/${props.poll.id}`}>{props.poll.title}</Link>
      </h3>
      <p>
        Created by {props.poll.creatorUsername} · {props.poll.totalVotes} votes
      </p>
      {props.children}
    </div>
  );
}

export default PollCard;
