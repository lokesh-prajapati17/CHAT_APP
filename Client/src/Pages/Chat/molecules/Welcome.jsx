import { EmptyState } from "@/Components/common";
import welcomeImage from "@/assets/welcome.gif";

export default function Welcome({ username }) {
  return (
    <EmptyState
      image={welcomeImage}
      title={`Welcome, ${username}!`}
      description="Select a contact to start messaging."
    />
  );
}
