import { ReactElement } from "react";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { PollOption } from "../pages/PollDetail";

interface LoginPromptProps {
  pollId: number;
  options: PollOption[];
}

function LoginPrompt(props: LoginPromptProps) {
  const setRedirectUrl = useAuth().setRedirectUrl;

  const optionList: ReactElement[] = [];
  for (const option of props.options) {
    optionList.push(<li key={option.id}>{option.text}</li>);
  }

  return (
    <div>
      <ul className="poll-options-readonly">{optionList}</ul>
      <p className="info-message">
        You must log in to vote on this poll.{" "}
        <Link to="/login" onClick={() => setRedirectUrl(`/polls/${props.pollId}`)}>
          Log in
        </Link>
      </p>
    </div>
  );
}

export default LoginPrompt;
