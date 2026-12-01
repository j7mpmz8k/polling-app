import { useState, SubmitEvent, ReactElement } from "react";
import { useNavigate } from "react-router";
import { useRequireUser } from "../hooks/useRequireUser";

function CreatePoll() {
  const user = useRequireUser();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [allowAnonymous, setAllowAnonymous] = useState(false);
  const [options, setOptions] = useState(["", ""]);
  const [error, setError] = useState("");

  if (!user) {
    return null;
  }

  function handleOptionChange(index: number, value: string) {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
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

    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          allow_anonymous: allowAnonymous,
          options: validOptions,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }

      navigate(`/polls/${data.id}`);
    } catch {
      setError("Failed to create poll.");
    }
  }

  let errorBanner = null;
  if (error) {
    errorBanner = <p className="error-message">{error}</p>;
  }

  const optionInputs: ReactElement[] = [];
  for (const [index, option] of options.entries()) {
    optionInputs.push(
      <div key={index} className="form-group">
        <label htmlFor={`option-${index}`}>Option {index + 1}</label>
        <input
          id={`option-${index}`}
          type="text"
          value={option}
          onChange={(e) => handleOptionChange(index, e.target.value)}
        />
      </div>
    );
  }

  return (
    <div className="form-page">
      <h2>Create Poll</h2>
      {errorBanner}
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
          <label>
            <input
              type="checkbox"
              checked={allowAnonymous}
              onChange={(e) => setAllowAnonymous(e.target.checked)}
            />
            Allow anonymous voting
          </label>
        </div>
        {optionInputs}
        <div className="form-group">
          <button
            type="button"
            onClick={() => setOptions([...options, ""])}
            className="btn"
          >
            + Add Option
          </button>
        </div>
        <button type="submit" className="btn btn-primary">
          Create Poll
        </button>
      </form>
    </div>
  );
}

export default CreatePoll;
