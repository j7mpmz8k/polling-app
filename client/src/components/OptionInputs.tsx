import { ReactElement } from "react";

interface OptionInputsProps {
  options: string[];
  onChange: (options: string[]) => void;
}

function OptionInputs(props: OptionInputsProps) {
  function handleOptionChange(index: number, value: string) {
    const updated = [...props.options];
    updated[index] = value;
    props.onChange(updated);
  }

  const inputs: ReactElement[] = [];
  for (const [index, option] of props.options.entries()) {
    inputs.push(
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
    <>
      {inputs}
      <div className="form-group">
        <button
          type="button"
          onClick={() => props.onChange([...props.options, ""])}
          className="btn"
        >
          + Add Option
        </button>
      </div>
    </>
  );
}

export default OptionInputs;
