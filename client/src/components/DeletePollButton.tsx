import { useState } from "react";
import ErrorBanner from "./ErrorBanner";

interface DeletePollButtonProps {
  pollId: number;
  onDeleted: () => void;
}

function DeletePollButton(props: DeletePollButtonProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    setError("");
    setDeleting(true);
    try {
      const res = await fetch(`/api/polls/${props.pollId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        setDeleting(false);
        return;
      }
      props.onDeleted();
    } catch {
      setError("Failed to delete poll.");
      setDeleting(false);
    }
  }

  return (
    <div>
      <ErrorBanner message={error} />
      <button onClick={handleClick} disabled={deleting} className="btn btn-danger">
        Delete Poll
      </button>
    </div>
  );
}

export default DeletePollButton;
