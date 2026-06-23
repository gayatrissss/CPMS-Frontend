import { useParams } from "react-router-dom";
import TaskDiscussionPage from "./TaskDiscussionPage";

export default function TaskDiscussionWrapper() {
  const { taskId } = useParams();
  return <TaskDiscussionPage taskId={taskId} />;
}