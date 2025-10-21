import React, { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSubTodo } from "@/Contexts/SubTodoContext";
import useThemeMUI from "@/hooks/useThemeMUI";
import { useSubTodoOperations } from "@/hooks/useSubTodoOperation";
import useToken from "@/hooks/useToken";
import { Loader2 } from "lucide-react";

function SubTodoItem({ subTodo, todoId, initialSubTodos, refreshSubTodos }) {
    const [isSubTodoEditable, setIsSubTodoEditable] = useState(false);
    const [subTodoMsg, setSubTodoMsg] = useState(subTodo.title);
    const { deleteSubTodo, updateSubTodo, toggleComplete } = useSubTodo();
    const theme = useThemeMUI();
    const { getToken } = useToken();
    const {
        editSubTodo,
        toggleSubTodo,
        deleteServerSubTodo,
        doing
    } = useSubTodoOperations(getToken, initialSubTodos, refreshSubTodos);

    const { setNodeRef, attributes, listeners, transition, transform } = useSortable({
        id: subTodo?.id,
    });

    const style = {
        transition,
        transform: CSS.Transform.toString(transform),
    };

    const handleEditSubTodo = async () => {
        updateSubTodo(subTodo?.id, { ...subTodo, title: subTodoMsg });

        if (todoId) {
            await editSubTodo(todoId, subTodo?.id, subTodoMsg);
        }

        setIsSubTodoEditable(false);
    };

    const handleToggleCompleted = async () => {
        toggleComplete(subTodo?.id);

        if (todoId) {
            await toggleSubTodo(todoId, subTodo?.id, subTodo.completed);
        }
    };

    const handleDeleteSubTodo = async () => {
        deleteSubTodo(subTodo?.id);

        if (todoId) {
            await deleteServerSubTodo(todoId, subTodo?.id);
        }
    };

    return (
        <div
            className={`flex items-center border border-black/10 rounded-lg w-full px-3 py-1.5 gap-x-3 shadow-sm shadow-white/50 duration-300  text-black ${subTodo.completed ? "bg-[#c6e9a7]" : "bg-[#ccbed7]"
                }`}
            ref={setNodeRef}
            style={style}
        >
            <button
                {...attributes}
                {...listeners}
                className="drag-handle p-2"
                aria-label="Drag to reorder"
                type="button"
                style={{ touchAction: 'none', WebkitUserDrag: 'none', userSelect: 'none' }}
            >
                🟰
            </button>

            {
                doing.toggle[subTodo.id] ? <Loader2 className="animate-spin" /> :
                    <input
                        type="checkbox"
                        className="cursor-pointer"
                        checked={subTodo.completed}
                        onChange={handleToggleCompleted}
                        disabled={isSubTodoEditable}
                    />
            }

            <input
                type="text"
                className={`border outline-none w-full bg-transparent rounded-lg ${isSubTodoEditable ? "border-black/10 px-2" : "border-transparent"
                    } ${subTodo.completed ? "line-through" : ""}`}
                value={subTodoMsg}
                onChange={(e) => setSubTodoMsg(e.target.value)}
                readOnly={!isSubTodoEditable}
            />

            <button
                className="inline-flex w-8 h-8 rounded-lg text-sm border border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0 disabled:opacity-50"
                onClick={() => {
                    if (subTodo.completed) return alert("This todo is already completed");

                    if (isSubTodoEditable) {
                        handleEditSubTodo();
                    } else {
                        setIsSubTodoEditable((prev) => !prev);
                    }
                }}
                disabled={subTodo.completed}
            >
                {isSubTodoEditable ? doing.update[subTodo.id] ? <Loader2 className="animate-spin" /> : "📁" : "✏️"}
            </button>

            <button
                className="inline-flex w-8 h-8 rounded-lg text-sm border border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0"
                onClick={handleDeleteSubTodo}
            >
                { doing.delete[subTodo.id] ? <Loader2 className="animate-spin" /> : "❌" }
            </button>
        </div>
    );
}

export default SubTodoItem;
