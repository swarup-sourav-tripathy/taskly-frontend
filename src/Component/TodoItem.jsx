import React, { useState, useEffect, useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import SubTodoItem from "./SubTodoItem";
import useThemeMUI from "@/hooks/useThemeMUI";
import useDrag from "@/hooks/useDragServer";
import { useTodoOperations } from "@/hooks/useTodoOperation";
import useToken from "@/hooks/useToken";
import { useSubTodoManager } from "@/hooks/useSubTodoManager";
import { useSubTodoOperations } from "@/hooks/useSubTodoOperation";
import { Skeleton } from "@/components/ui/skeleton";
import { AxiosError } from "axios";
import { useToast } from "@/hooks/use-toast";
import dayjs from "dayjs";
import { category } from "./AppSidebar";
import { StarIcon, StarOffIcon, Loader2, MenuSquareIcon } from "lucide-react";
import PolylineIcon from '@mui/icons-material/Polyline';
import DateTimePickerIcon from "./DataAndTimeIcon";
import axios from "axios";
import useDragLocal from "@/hooks/useDragLocal";
import { SubTodoProvider } from "@/Contexts";
import { API_BASE_URL } from "@/lib/constant";

function TodoItem({ todo, initialTodos, refreshTodos }) {
    const [isTodoEditable, setIsTodoEditable] = useState(false)
    const [todoMsg, setTodoMsg] = useState(todo.title)
    const [lastValidState, setLastValidState] = useState([])
    const theme = useThemeMUI()
    const { getToken } = useToken()
    const [subTodoInput, setSubTodoInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const { setNodeRef, attributes, listeners, transition, transform } = useSortable({ id: todo.id });
    const [Category, setCategory] = useState([...todo.categories])
    const [time, setTime] = useState(todo.time)
    const [date, setDate] = useState(todo.date)
    const [saving, setSaving] = useState(false)
    const [starred, setStarred] = useState(todo.starredTask)
    const [localsubtodos, setlocalsubtodos] = useState([])
    const [fetching, setFetching] = useState(false)
    const [adding, setAdding] = useState(false)
    const { toast } = useToast()
    const { toggleTodo, updateStarredTodo, deleteTodo, updateTodo, updateTodoTimeFeatures, updateTodoCategoryFeatures, waiting } = useTodoOperations(getToken, initialTodos, refreshTodos)

    const { subTodos = [],
        loading,
        error,
        refreshSubTodos } = useSubTodoManager(getToken, todo.id)

    useEffect(() => {
        setTime(todo.time ? dayjs(todo.time) : null);
        setDate(todo.date ? new Date(todo.date) : null);
        setCategory([...todo.categories]);
    }, [todo.time, todo.date, todo.categories]);

    useEffect(() => {
        if (subTodos.length > 0 && lastValidState.length === 0) {
            setLastValidState(subTodos);
        }
    }, [subTodos]);

    const { optimisticSubTodos, setOptimisticSubTodos, addSubTodo, addSubTodos } = useSubTodoOperations(getToken, subTodos, refreshSubTodos)

    useEffect(() => {
        if (subTodos.length > 0) {
            setOptimisticSubTodos(subTodos);
        }
    }, [subTodos]);

    console.log(optimisticSubTodos, "opsub");

    const { handleDragEnd, sensors } = useDrag(
        'subtodo',
        getToken,
        todo.id,
        optimisticSubTodos,
        setOptimisticSubTodos,
        lastValidState,
        setLastValidState
    );

    const { handleDragEndLocal, sensorsLocal } = useDragLocal(localsubtodos, setlocalsubtodos)

    const handleAskSubTodosToAi = async () => {
        console.log("handleAskSubTodosToAi called with todo:", todo);

        if (!todoMsg || todoMsg.trim() === '') {
            toast({
                title: "Empty Todo",
                description: "Please enter a todo before asking for AI suggestions.",
                variant: "destructive",
            });
            return;
        }

        setFetching(true);

        try {
            const token = await getToken();
            console.log("Token obtained:", token ? "✓" : "✗");
            console.log("Making API request with todo:", todoMsg);

            const response = await axios.post(`${API_BASE_URL}/api/v1/taskly/todo/suggestsubtodo`, {
                todo: todoMsg.trim()
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            console.log("API Response:", response.data);

            if (response.data && response.data.data) {
                setlocalsubtodos((prev) => [...prev, ...response.data.data]);
                toast({
                    title: "AI Suggestions Generated!",
                    description: `Added ${response.data.data.length} subtodo suggestions.`,
                    variant: "success",
                });
            } else {
                toast({
                    title: "No Suggestions",
                    description: "AI couldn't generate subtodos for this task.",
                    variant: "default",
                });
            }

        } catch (error) {
            console.error("Error details:", error);

            let errorMessage = "An unexpected error occurred.";

            if (error.code === 'ECONNABORTED') {
                errorMessage = "Request timed out. Please try again.";
            } else if (error instanceof AxiosError) {
                if (error.response) {
                    errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
                    console.log("Server error response:", error.response.data);
                } else if (error.request) {
                    errorMessage = "No response from server. Check your connection.";
                    console.log("No response received:", error.request);
                } else {
                    errorMessage = error.message || "Request setup failed.";
                }
            }

            if (todoMsg.trim() === '') {
                errorMessage = "Todo is empty. Please enter a todo first.";
            }

            toast({
                title: "Error Getting AI Suggestions",
                description: errorMessage,
                variant: "destructive",
            });
        } finally {
            setFetching(false);
        }
    };

    const addCategory = (title) => {
        if (Category.includes(title)) {
            setCategory(Category.filter((item) => item !== title));
        } else {
            setCategory([...Category, title]);
        }
    }

    const toggleCompleted = () => {
        toggleTodo(todo.id, todo.completed)
    }

    const editTodo = async () => {
        if (!todoMsg.trim()) return alert("Title cannot be empty");

        await updateTodo(todoMsg, todo.id);
        setIsTodoEditable(false);
    };

    useEffect(() => {
        setTodoMsg(todo.title);
    }, [todo.title]);

    const starredTodoHandle = () => {
        updateStarredTodo(todo.id, starred)
    }

    useEffect(() => {
        setStarred(todo.starredTask);
    }, [todo.starredTask]);

    const deletedTodo = () => {
        deleteTodo(todo.id)
    }

    const saveTodoTimeFeatures = async () => {
        try {
            setSaving(true)
            if (!date || !time) {
                toast({
                    title: "Missing Fields",
                    description: "Both date and time are required.",
                    variant: "destructive",
                });
                return;
            }

            const updatedData = {
                date,
                time
            }

            await updateTodoTimeFeatures(todo.id, updatedData)
            setSaving(false)

            toast({
                title: "Saved!!",
                description: "Date and time of todo are saved.",
                variant: "default",
            });

        } catch (error) {
            console.log(error, "Error while adding date & time.");
            const axiosError = error instanceof AxiosError;
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        } finally {
            setSaving(false)
        }
    }

    const saveTodoCategoryFeatures = async () => {
        try {
            setSaving(true)
            if (Category.length === 0) {
                toast({
                    title: "Categori is null.",
                    description: "You should choose a category.",
                    variant: "destructive",
                });
                return;
            }

            await updateTodoCategoryFeatures(todo.id, { categories: Category })

            toast({
                title: "Saved!!",
                description: "Category of todo updated.",
                variant: "default",
            });
        } catch (error) {
            console.log(error, "Error while adding categories.");
            const axiosError = error instanceof AxiosError;
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        } finally {
            setSaving(false)
        }
    }

    const addOneSubTodo = async () => {
        try {
            if (subTodoInput.trim() === '') {
                toast({
                    title: "Subtodo is empty!!",
                    description: "Subtodo can't be empty.",
                    variant: "destructive",
                });
                return;
            }
            setSaving(true)

            const newSubTodo = await addSubTodo(todo.id, {
                title: subTodoInput,
                completed: false,
            });

            console.log(newSubTodo, "newsub");

            setSubTodoInput('');
            setSaving(false)

        } catch (error) {
            console.log(error, "Error while adding subtodo");
            const axiosError = error instanceof AxiosError;
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        } finally {
            setSaving(false)
        }
    };

    const handleSaveAiSuggestions = async () => {
        try {
            if (localsubtodos.length === 0) {
                toast({
                    title: "AI Subtodos are empty!!",
                    description: "Subtodos can't be empty.",
                    variant: "destructive",
                })

                return;
            }
            setAdding(true)

            await addSubTodos(todo.id, localsubtodos)

            setlocalsubtodos([])
            setAdding(false)
        } catch (error) {
            console.log(error, "Error while adding subtodo");
            const axiosError = error instanceof AxiosError;
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        } finally {
            setAdding(false)
        }
    }

    const style = {
        transition,
        transform: CSS.Transform.toString(transform),
    }

    useEffect(() => {
        setIsLoading((loading && !subTodos.length));
    }, [loading, subTodos.length]);

    useEffect(() => {
        if (error) {
            toast({
                title: "Error",
                description: error,
                variant: "destructive",
            });
        }
    }, [error]);

    const addSubTodoLocal = (subtodo) => {
        setlocalsubtodos((prev) => [...prev, { id: Date.now(), ...subtodo }])
    }

    // console.log(subtodos, "subtodos");


    const updateSubTodo = (id, subtodo) => {
        setlocalsubtodos((prev) => prev.map((prevSubTodo) => (prevSubTodo.id === id ? subtodo : prevSubTodo)))


    }

    const deleteSubTodo = (id) => {
        setlocalsubtodos((prev) => prev.filter((subtodo) => subtodo.id !== id))
    }

    const toggleComplete = (id) => {
        //console.log(id);
        setlocalsubtodos((prev) =>
            prev.map((prevSubTodo) =>
                prevSubTodo.id === id ? {
                    ...prevSubTodo,
                    completed: !prevSubTodo.completed
                } : prevSubTodo))
    }

    return (
        <div
            className={`flex flex-col lg:flex-row border border-black/10 rounded-lg w-full px-2 sm:px-3 py-1.5 gap-y-2 lg:gap-y-0 lg:gap-x-3 lg:items-center shadow-sm shadow-white/50 duration-300 text-black ${todo.completed ? "bg-[#c6e9a7]" : "bg-[#ccbed7]"
                }`}
            ref={setNodeRef}
            style={style}
        >
            {/* Main Todo Content Row */}
            <div className="flex items-center gap-x-2 sm:gap-x-3 flex-1 lg:min-w-0">
                {/* Drag Handle */}
                <button
                    {...attributes}
                    {...listeners}
                    className="drag-handle p-1 sm:p-2 cursor-grab active:cursor-grabbing"
                    aria-label="Drag to reorder"
                    type="button"
                    style={{ touchAction: 'none', WebkitUserDrag: 'none', userSelect: 'none' }}
                >
                    🟰
                </button>

                {/* Checkbox */}
                {
                    waiting.toggle[todo.id] ? <Loader2 className="animate-spin w-4 h-4" />
                        : <input
                            type="checkbox"
                            className="cursor-pointer w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0"
                            checked={todo.completed}
                            onChange={toggleCompleted}
                            disabled={isTodoEditable}
                        />
                }

                {/* Todo Input */}
                <input
                    type="text"
                    className={`border outline-none w-full bg-transparent rounded-lg text-sm sm:text-base lg:min-w-0 flex-1
                    ${isTodoEditable ? "border-black/10 px-1 sm:px-2" : "border-transparent"} 
                    ${todo.completed ? "line-through" : ""}`}
                    value={todoMsg}
                    onChange={(e) => setTodoMsg(e.target.value)}
                    readOnly={!isTodoEditable}
                />

                {/* Edit and Delete Buttons - Always visible */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                    {/* Edit Button */}
                    <button
                        className="inline-flex w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs sm:text-sm border border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0 disabled:opacity-50"
                        onClick={() => {
                            if (todo.completed) return alert("This todo is already completed");

                            if (isTodoEditable) {
                                editTodo();
                            } else {
                                setIsTodoEditable(true);
                            }
                        }}
                        disabled={todo.completed}
                    >
                        {isTodoEditable ? waiting.update[todo.id] ? <Loader2 className="animate-spin w-3 h-3 sm:w-4 sm:h-4" /> : "📁" : "✏️"}
                    </button>

                    {/* Delete Button */}
                    <button
                        className="inline-flex w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs sm:text-sm border border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0"
                        onClick={deletedTodo}
                    >
                        {waiting.delete[todo.id] ? <Loader2 className="animate-spin w-3 h-3 sm:w-4 sm:h-4" /> : "❌"}
                    </button>
                </div>
            </div>

            {/* Action Buttons - Mobile: Second Row, Desktop: Same Row */}
            <div className="flex items-center gap-1.5 lg:gap-2 justify-start lg:justify-end lg:flex-shrink-0 pl-6 lg:pl-0">
                {/* Categories Dialog */}
                <Dialog>
                    <DialogTrigger>
                        <button
                            className="inline-flex w-8 h-8 rounded-md lg:rounded-lg text-xs lg:text-sm border text-violet-500 border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0"
                            disabled={todo.completed}
                        >
                            <MenuSquareIcon className="w-4 h-4" />
                        </button>
                    </DialogTrigger>
                    <DialogContent className="bg-blue-50 dark:bg-gray-800 border-blue-200 dark:border-gray-800 w-[95vw] max-w-md mx-auto">
                        <DialogHeader>
                            <DialogTitle className="text-blue-900 dark:text-blue-100 text-lg">
                                Categories
                            </DialogTitle>
                            <DialogDescription className="space-y-4">
                                <label className="text-sm font-medium text-blue-800 dark:text-blue-200 block">
                                    <p className="text-sm font-light mb-3">Change categories if needed.</p>
                                    <div className="flex flex-wrap gap-2">
                                        {category.map((item, id) =>
                                            <span
                                                key={id}
                                                onClick={() => addCategory(item.title)}
                                                className={`
                                    inline-block px-2 py-1 text-xs sm:text-sm rounded-md cursor-pointer 
                                    transition-colors duration-200 
                                    ${Category.includes(item.title)
                                                        ? 'bg-blue-500 dark:bg-blue-600 text-white border border-blue-600 dark:border-blue-400'
                                                        : 'bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-200 border border-blue-300 dark:border-blue-600 hover:bg-blue-200 dark:hover:bg-blue-700'
                                                    }
                                    `}
                                            >
                                                {item.title}
                                            </span>
                                        )}
                                    </div>
                                </label>

                                <Button
                                    variant="outline"
                                    className="border-blue-500 w-full sm:w-[100px] text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-800 bg-white dark:text-white dark:bg-green-800"
                                    onClick={saveTodoCategoryFeatures}
                                >
                                    {saving ? <Loader2 className="animate-spin w-4 h-4" /> : "Save"}
                                </Button>
                            </DialogDescription>
                        </DialogHeader>
                    </DialogContent>
                </Dialog>

                {/* Date Time Picker */}
                <DateTimePickerIcon
                    todo={todo}
                    onDateTimeUpdate={({ time: newTime, date: newDate }) => {
                        setTime(newTime);
                        setDate(newDate);
                    }}
                    onSave={saveTodoTimeFeatures}
                />

                {/* Sub-todos Dialog */}
                <Dialog>
                    <DialogTrigger asChild>
                        <button
                            className="inline-flex w-8 h-8 rounded-md lg:rounded-lg text-xs lg:text-sm border text-green-500 border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0"
                            disabled={todo.completed}
                        >
                            <PolylineIcon className="w-4 h-4" />
                        </button>
                    </DialogTrigger>
                    <DialogContent className="bg-white dark:bg-gray-800 max-h-[90vh] overflow-y-auto rounded-lg shadow-lg p-0 w-[95vw] max-w-2xl">
                        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
                            <DialogHeader>
                                <DialogTitle className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100">
                                    {todo.title}
                                </DialogTitle>
                            </DialogHeader>
                        </div>

                        <div className="p-4 sm:p-6 space-y-4">
                            <DialogDescription className="text-sm text-gray-600 dark:text-gray-300">
                                <div className="space-y-4 sm:space-y-6">
                                    <div className="text-center">
                                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 -mt-4 sm:-mt-7 dark:text-gray-100">Sub Todos</h2>
                                    </div>

                                    {/* Add Sub-Todo Form */}
                                    <div className="space-y-4">
                                        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between items-stretch sm:items-center">
                                            <div className="flex-1">
                                                <ThemeProvider theme={theme}>
                                                    <Box
                                                        component="form"
                                                        sx={{ '& > :not(style)': { width: '100%' } }}
                                                        noValidate
                                                        autoComplete="off"
                                                    >
                                                        <TextField
                                                            id="standard-basic"
                                                            label="Add Sub-Todos"
                                                            variant="standard"
                                                            className="w-full"
                                                            value={subTodoInput}
                                                            onChange={(e) => setSubTodoInput(e.target.value)}
                                                            size="small"
                                                        />
                                                    </Box>
                                                </ThemeProvider>
                                            </div>
                                            <div className="w-full sm:w-auto">
                                                <Button
                                                    variant="outline"
                                                    className="w-full sm:w-auto min-w-[80px] border-green-500 text-green-500 hover:bg-green-100 dark:hover:bg-gray-700"
                                                    onClick={addOneSubTodo}
                                                >
                                                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add"}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* User Sub-Todos Section */}
                                    <Card className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg shadow-sm">
                                        <CardHeader className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <CardTitle className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-200">
                                                        Your Sub-Todos
                                                    </CardTitle>
                                                    <CardDescription className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                                                        Manage your sub-tasks here
                                                    </CardDescription>
                                                </div>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="p-0">
                                            <div className="max-h-[250px] sm:max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                                                <div className="p-3 sm:p-4 space-y-3">
                                                    <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCorners}>
                                                        <SortableContext items={optimisticSubTodos} strategy={verticalListSortingStrategy}>
                                                            {isLoading ? (
                                                                <div className="space-y-3">
                                                                    <Skeleton className="h-8 sm:h-10 w-full rounded-md" />
                                                                    <Skeleton className="h-8 sm:h-10 w-full rounded-md" />
                                                                    <Skeleton className="h-8 sm:h-10 w-full rounded-md" />
                                                                    <Skeleton className="h-8 sm:h-10 w-full rounded-md" />
                                                                </div>
                                                            ) : optimisticSubTodos.length > 0 ? (
                                                                optimisticSubTodos.map((item) =>
                                                                    <SubTodoItem
                                                                        key={item.id}
                                                                        subTodo={item}
                                                                        todoId={todo.id}
                                                                        initialSubTodos={subTodos}
                                                                        refreshSubTodos={refreshSubTodos}
                                                                    />
                                                                )
                                                            ) : (
                                                                <div className="text-center py-6 sm:py-8 text-gray-500 dark:text-gray-400">
                                                                    <p className="text-xs sm:text-sm">No sub-todos yet. Add one above to get started!</p>
                                                                </div>
                                                            )}
                                                        </SortableContext>
                                                    </DndContext>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* AI Sub-Todos Section */}
                                    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-700 rounded-lg shadow-sm">
                                        <CardHeader className="p-3 border-b border-blue-200 dark:border-blue-700">
                                            <div className="flex justify-between items-center">
                                                <div className="flex-1">
                                                    <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2">
                                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                                                        </svg>
                                                        <span className="hidden sm:inline">AI Suggestions</span>
                                                        <span className="sm:hidden">AI</span>
                                                    </CardTitle>
                                                    <CardDescription className="text-xs text-blue-500 dark:text-blue-400 mt-1">
                                                        Smart suggestions for your task
                                                    </CardDescription>
                                                </div>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-blue-500 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-xs px-2 sm:px-3 py-1"
                                                    onClick={handleAskSubTodosToAi}
                                                >
                                                    Ask AI
                                                </Button>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="p-0">
                                            <div className="max-h-[120px] sm:max-h-[150px] overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 dark:scrollbar-thumb-blue-600 scrollbar-track-transparent">
                                                <div className="p-3 space-y-2">
                                                    <SubTodoProvider value={{ localsubtodos, addSubTodoLocal, updateSubTodo, deleteSubTodo, toggleComplete }}>
                                                        <DndContext sensors={sensorsLocal} onDragEnd={handleDragEndLocal} collisionDetection={closestCorners}>
                                                            <SortableContext items={localsubtodos} strategy={verticalListSortingStrategy}>
                                                                {fetching ? (
                                                                    <div className="space-y-2">
                                                                        <Skeleton className="h-6 sm:h-8 w-full rounded-md bg-blue-100 dark:bg-blue-800/50" />
                                                                        <Skeleton className="h-6 sm:h-8 w-full rounded-md bg-blue-100 dark:bg-blue-800/50" />
                                                                        <Skeleton className="h-6 sm:h-8 w-full rounded-md bg-blue-100 dark:bg-blue-800/50" />
                                                                    </div>
                                                                ) : localsubtodos.length > 0 ? (
                                                                    localsubtodos.map((item) =>
                                                                        <div key={item.id} className="transform scale-95">
                                                                            <SubTodoItem
                                                                                subTodo={item}
                                                                            />
                                                                        </div>
                                                                    )
                                                                ) : (
                                                                    <div className="text-center py-3 sm:py-4 text-blue-500 dark:text-blue-400">
                                                                        <svg className="w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-2 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                                                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                                        </svg>
                                                                        <p className="text-xs">Click "Ask AI" to get suggestions!</p>
                                                                    </div>
                                                                )}
                                                            </SortableContext>
                                                        </DndContext>
                                                    </SubTodoProvider>
                                                </div>
                                            </div>
                                        </CardContent>

                                        {/* Save Button for AI Suggestions */}
                                        {localsubtodos.length > 0 && (
                                            <div className="p-3 border-t border-blue-200 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-900/10">
                                                <div className="flex justify-center">
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        className="bg-green-600 hover:bg-green-700 text-white border-0 shadow-sm font-medium px-4 sm:px-6 text-xs sm:text-sm"
                                                        onClick={handleSaveAiSuggestions}
                                                    >
                                                        {adding ? <Loader2 className="animate-spin w-4 h-4" /> : "Save AI Suggestions"}
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </Card>
                                </div>
                            </DialogDescription>
                        </div>

                        {/* Footer Actions */}
                        <div className="p-4 sm:p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                            <div className="flex justify-center">
                                <DialogClose asChild>
                                    <Button
                                        variant="ghost"
                                        className="min-w-[100px] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600"
                                    >
                                        Close
                                    </Button>
                                </DialogClose>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Star Button */}
                <button
                    className="inline-flex w-8 h-8 rounded-md lg:rounded-lg text-xs lg:text-sm border border-black/10 justify-center items-center bg-gray-50 hover:bg-gray-100 shrink-0 disabled:opacity-50"
                    onClick={starredTodoHandle}
                    disabled={todo.completed}
                >
                    {
                        waiting.star[todo.id] ? <Loader2 className="animate-spin w-4 h-4" />
                            : starred ? (
                                <StarIcon className="w-4 h-4 lg:w-5 lg:h-5 text-yellow-300 cursor-pointer" />
                            ) : (
                                <StarOffIcon className="w-4 h-4 lg:w-5 lg:h-5 text-gray-400 cursor-pointer" />
                            )
                    }
                </button>
            </div>
        </div>
    );
}

export default TodoItem;