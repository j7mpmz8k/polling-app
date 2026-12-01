import { ReactElement } from "react";
import { PollOption } from "../pages/PollDetail";

interface PollResultsProps {
  options: PollOption[];
  totalVotes: number;
  chosenOptionId: number;
}

function PollResults(props: PollResultsProps) {
  const resultRows: ReactElement[] = [];

  for (const option of props.options) {
    let percent = 0;
    if (props.totalVotes > 0) {
      percent = Math.round((option.voteCount / props.totalVotes) * 100);
    }

    let choiceTag = null;
    let rowClass = "result-row";
    if (option.id === props.chosenOptionId) {
      choiceTag = <span className="your-vote"> (Your vote)</span>;
      rowClass = "result-row result-row-chosen";
    }

    resultRows.push(
      <div key={option.id} className={rowClass}>
        <div className="result-header">
          <span>
            {option.text}
            {choiceTag}
          </span>
          <span>
            {option.voteCount} votes ({percent}%)
          </span>
        </div>
        <div className="result-bar-track">
          <div className="result-bar-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>
    );
  }

  return (
    <div className="poll-results">
      {resultRows}
      <p className="total-votes">Total votes: {props.totalVotes}</p>
    </div>
  );
}

export default PollResults;
