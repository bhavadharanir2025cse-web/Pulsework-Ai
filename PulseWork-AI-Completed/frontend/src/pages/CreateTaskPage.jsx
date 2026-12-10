import { useNavigate } from "react-router-dom";
import TaskForm from "../components/tasks/TaskForm";

const CreateTaskPage = () => {
  const navigate = useNavigate();

  const handleTaskCreated = () => {
    navigate("/tasks");
  };

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">
          Create a New Task
        </h1>

        <TaskForm onTaskCreated={handleTaskCreated} />
      </div>
    </div>
  );
};

export default CreateTaskPage;