import { useRequireUser } from "../hooks/useRequireUser";

function CreatePoll() {
  const user = useRequireUser();
  
  return <h2>Create Poll</h2>;
}

export default CreatePoll;
