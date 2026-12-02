import { useState, SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useRequireUser } from "../hooks/useRequireUser";
import ErrorBanner from "../components/ErrorBanner";
import OptionInputs from "../components/OptionInputs";

function CreatePoll() {
  const user = useRequireUser();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [allowAnonymous, setAllowAnonymous] = useState(false);
  const [options, setOptions] = useState(["", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!user) {
    return null;
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    setError("");

    if (title.trim() === "") {
      setError("Title is required.");
      return;
    }

    const validOptions: string[] = [];
    for (const option of options) {
      const trimmed = option.trim();
      if (trimmed !== "") {
        validOptions.push(trimmed);
      }
    }

    if (validOptions.length < 2) {
      setError("You must provide at least 2 options.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description.trim(),
          allow_anonymous: allowAnonymous,
          options: validOptions,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        setSubmitting(false);
        return;
      }

      navigate(`/polls/${data.id}`);
    } catch {
      setError("Failed to create poll.");
      setSubmitting(false);
    }
  }

  return (
    <div className="form-page">
      <h2>Create Poll</h2>
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Question</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description (optional)</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={allowAnonymous}
              onChange={(e) => setAllowAnonymous(e.target.checked)}
            />
            <span>Allow anonymous voting</span>
          </label>
        </div>
        <OptionInputs options={options} onChange={setOptions} />
        <button type="submit" disabled={submitting} className="btn btn-primary">
          Create Poll
        </button>
      </form>
    </div>
  );
}

export default CreatePoll;
