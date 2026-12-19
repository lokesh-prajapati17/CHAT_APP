import { EmptyState } from "@/Components/common";
import ForumIcon from "@mui/icons-material/ForumOutlined";

export default function Welcome({ username }) {
  return (
    <EmptyState
      icon={ForumIcon}
      title={`Welcome, ${username}!`}
      description="Select a contact to start messaging."
    />
  );
}
