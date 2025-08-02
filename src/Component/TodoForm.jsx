import React, { useState } from "react";
import { Calendar1 } from "lucide-react";
import { Fab } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogClose,
} from "@/components/ui/dialog"
import { useForm } from "react-hook-form";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer"
import { Button } from "@/components/ui/button"
import PolylineIcon from '@mui/icons-material/Polyline';
import { DatePickerWithPresets } from "./DatePicker";
import ResponsiveTimePickers from "./TimePicker";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Clock } from "lucide-react";
import { PopoverClose } from "@radix-ui/react-popover";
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

import { ThemeProvider, createTheme } from '@mui/material/styles';
import axios, { AxiosError } from "axios";
import { useEffect } from "react";
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import SubTodoItem from "./SubTodoItem";
import { category } from "./AppSidebar";
import { SubTodoProvider } from "@/Contexts/SubTodoContext";
import SubTodoForm from "./SubTodoForm";
import useThemeMUI from "@/hooks/useThemeMUI";
import useDrag from "@/hooks/useDragLocal";
import { StarIcon, StarOffIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import dayjs from "dayjs";
import useToken from "@/hooks/useToken";
import { useTodoOperations } from "@/hooks/useTodoOperation";
import { Skeleton } from "@/components/ui/skeleton";
import { API_BASE_URL } from "@/lib/constant";

function TodoForm({ todos, refreshTodos, categorytype, starredTask }) {
    const [todo, setTodo] = useState('')
    const [date, setDate] = useState(null)
    const [time, setTime] = useState(null)
    const [starred, setStarred] = useState(starredTask || false)
    const [localsubtodos, setlocalsubtodos] = useState([])
    const [Category, setCategory] = useState(categorytype ? [categorytype] : [])
    const { register, handleSubmit } = useForm()
    const theme = useThemeMUI()
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const { getToken } = useToken()
    const { createTodo } = useTodoOperations(getToken, todos, refreshTodos)
    const [fetching, setFetching] = useState(false)

    console.log(date, time, "date and time");
    console.log(Category);

    useEffect(() => {
        if (categorytype) {
            setCategory([categorytype])
        } else {
            setCategory([])
        }
    }, [categorytype])

    const handleAskSubTodosToAi = async () => {
        console.log("handleAskSubTodosToAi called with todo:", todo);

        if (!todo || todo.trim() === '') {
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
            console.log("Making API request with todo:", todo);

            const response = await axios.post(`${API_BASE_URL}/api/v1/taskly/todo/suggestsubtodo`, {
                todo: todo.trim()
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

            if (todo.trim() === '') {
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

    const addSubTodoLocal = (subtodo) => {
        setlocalsubtodos((prev) => [...prev, { id: Date.now(), ...subtodo }])
    }

    console.log(localsubtodos, "subtodos");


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


    const { handleDragEndLocal, sensorsLocal } = useDrag(localsubtodos, setlocalsubtodos)

    // const todoDate = dayjs(date).format('YYYY-MM-DD');
    // console.log(todoDate, "todoDate");


    const submit = async (e) => {

        setLoading(true)

        if (todo.trim() === "" || date === null || time === null || Category.length === 0) {
            toast({
                title: "Empty Fields",
                description: "Please fill in all required fields before submitting.",
                variant: "destructive",
            })
            setLoading(false)
            return;
        }

        const todoDateStr = `${time?.toISOString()}`
        const todoTimeDate = todoDateStr.split("T")[0]
        const todoTime = `${time?.$H}:${time?.$m}:${time?.$s}`
        const todoDate = dayjs(date).format('YYYY-MM-DD');

        const dateObj = new Date(Date.now());
        const todaysDate = dayjs(dateObj.toLocaleDateString()).format('YYYY-MM-DD');
        const todaysTime = dayjs().format('HH:mm:ss');

        if (todoDate === todaysDate) {
            const todosTime = new Date(`${todoTimeDate}T${todoTime}`)
            const currentTime = new Date(`${todaysDate}T${todaysTime}`)

            if (todosTime < currentTime) {
                toast({
                    title: "Invalid Time",
                    description: "The selected time is in the past. Please choose a future time.",
                    variant: "destructive",
                });
                setLoading(false)
                return;
            }
        }

        try {

            const response = await createTodo({
                todo,
                date,
                time,
                category: Category,
                subtodos: localsubtodos,
                starred,
            });

            console.log(response.data, "Todo added successfully");

            setLoading(false)
            setTodo('')
            setlocalsubtodos([])
            starredTask ? setStarred(starredTask) : setStarred(false)
            setDate(null)
            setTime(null)
            categorytype ? [categorytype] : setCategory([])
            toast({
                title: "Todo updated!!",
                description: "Todo added successfully!",
                variant: "success",
            })
        } catch (error) {
            console.log(error, "Error while adding todo");
            const axiosError = error instanceof AxiosError
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <Drawer modal={false}>
                {/* Floating Action Button (FAB) - Optimized Size */}
                <DrawerTrigger>
                    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 lg:bottom-6 lg:right-6 animate-bounce z-50">
                        <Fab
                            size="medium"
                            color="primary"
                            aria-label="add"
                            className="bg-blue-500 text-white hover:bg-blue-600 w-11 h-11 sm:w-12 sm:h-12 lg:w-14 lg:h-14 shadow-lg"
                        >
                            <AddIcon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
                        </Fab>
                    </div>
                </DrawerTrigger>

                {/* Drawer Content - Optimized Responsive */}
                <DrawerContent className="px-3 py-3 sm:px-4 sm:py-4 lg:px-6 lg:py-6 bg-white dark:bg-gray-900 rounded-t-2xl shadow-lg w-full max-w-full sm:max-w-md lg:max-w-xl xl:max-w-2xl mx-auto">
                    {/* Drawer Header - Optimized Spacing */}
                    <DrawerHeader className="text-left p-0 mb-3 sm:mb-4">
                        <DrawerTitle className="text-base sm:text-lg lg:text-xl font-semibold text-blue-600 dark:text-blue-400 mb-1.5">
                            Add Your Todo!
                        </DrawerTitle>
                        <DrawerDescription className="text-gray-600 dark:text-gray-300 text-sm">
                            Organize your tasks efficiently.
                        </DrawerDescription>
                    </DrawerHeader>

                    {/* Input Field - Optimized Responsive Layout */}
                    <form onSubmit={handleSubmit(submit)} className="space-y-3 sm:space-y-4">
                        <div className="space-y-2.5 sm:space-y-3">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block">
                                <article className="text-sm font-light mb-2.5 sm:mb-3">
                                    Select categories for your todo.
                                </article>

                                {/* Categories and Star - Justify Between Layout */}
                                <div className="flex justify-between items-start mb-3 sm:mb-4">
                                    <div className="flex flex-wrap gap-1.5 sm:gap-2 flex-1 mr-3">
                                        {category.map((item, id) =>
                                            <span
                                                key={id}
                                                onClick={() => addCategory(item.title)}
                                                className={`inline-block px-2.5 py-1.5 sm:px-3 sm:py-2 lg:px-4 lg:py-2.5 text-xs sm:text-sm rounded-full cursor-pointer transition-all duration-200 hover:bg-blue-200 dark:hover:bg-blue-700 hover:text-blue-900 dark:hover:text-white hover:scale-105 ${Category.includes(item.title) ? `bg-blue-200 dark:bg-blue-700 text-blue-900 border-2 border-blue-900 dark:text-white dark:border-white` : `bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-600`}`}
                                            >
                                                {item.title}
                                            </span>
                                        )}
                                    </div>
                                    {/* Star Icon - Aligned to the right */}
                                    <div className="flex-shrink-0">
                                        {starred ? (
                                            <StarIcon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-yellow-400 cursor-pointer hover:scale-110 transition-transform duration-200" onClick={() => setStarred(false)} />
                                        ) : (
                                            <StarOffIcon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-gray-400 cursor-pointer hover:scale-110 hover:text-yellow-400 transition-all duration-200" onClick={() => setStarred(true)} />
                                        )}
                                    </div>
                                </div>
                            </label>
                        </div>

                        {/* Text Field - Optimized Responsive */}
                        <div className="w-full">
                            <ThemeProvider theme={theme}>
                                <Box
                                    component="form"
                                    sx={{
                                        '& > :not(style)': {
                                            width: '100%',
                                            maxWidth: '100%'
                                        }
                                    }}
                                    noValidate
                                    autoComplete="off"
                                >
                                    <TextField
                                        type="text"
                                        id="outlined-basic"
                                        label="Add your task"
                                        value={todo}
                                        onChange={(e) => setTodo(e.target.value)}
                                        variant="outlined"
                                        fullWidth
                                        size="small"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                fontSize: { xs: '14px', sm: '15px' },
                                                padding: { xs: '6px 10px', sm: '8px 12px' }
                                            }
                                        }}
                                    />
                                </Box>
                            </ThemeProvider>
                        </div>
                    </form>

                    {/* Action Buttons - Optimized Layout */}
                    <div className="flex flex-col space-y-3 mt-4 sm:mt-5">
                        {/* Calendar & Sub-Todos Container */}
                        <div className="flex justify-center items-center space-x-2.5 sm:space-x-3">
                            {/* Calendar Dialog - Optimized Responsive */}
                            <Dialog modal={false}>
                                <DialogTrigger>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="border-blue-500 text-blue-500 hover:bg-blue-100 dark:hover:bg-gray-700 h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 p-0 hover:scale-105 transition-transform duration-200"
                                    >
                                        <Calendar1 className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="p-3 flex flex-col items-center sm:p-4 lg:p-5 mt-16 sm:mt-32 bg-white dark:bg-gray-800 rounded-lg shadow-xl w-[320px] sm:w-auto max-w-sm sm:max-w-md lg:max-w-lg mx-auto">
                                    <DialogHeader className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                                        <DialogTitle className="text-base sm:text-lg lg:text-xl font-semibold text-blue-600 dark:text-blue-400">
                                            Scheduler
                                        </DialogTitle>
                                        <DialogDescription className="text-sm text-gray-600 dark:text-gray-300">
                                            <div className="flex flex-col space-y-3 sm:space-y-4">
                                                <div className="flex flex-col space-y-1.5 sm:space-y-2">
                                                    <span className="text-sm font-medium">Date:</span>
                                                    <div className="w-full">
                                                        <DatePickerWithPresets date={date} setDate={setDate} />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col space-y-1.5 sm:space-y-2">
                                                    <span className="text-sm font-medium">Time:</span>
                                                    <Popover>
                                                        <PopoverTrigger asChild>
                                                            <Button
                                                                variant="outline"
                                                                className="border-gray-300 w-full flex font-normal justify-start text-sm h-8 sm:h-9 px-2.5 sm:px-3"
                                                            >
                                                                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2" />
                                                                {time ? time.format('HH:mm') : 'Select Time'}
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-auto p-2.5 sm:p-3">
                                                            <ResponsiveTimePickers time={time} setTime={setTime} />
                                                            <PopoverClose asChild>
                                                                <Button variant="ghost" className="mt-2.5 sm:mt-3 text-sm w-full">Close</Button>
                                                            </PopoverClose>
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                            </div>
                                        </DialogDescription>
                                    </DialogHeader>
                                    <DialogFooter className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mt-3 sm:mt-4">
                                        <DialogClose asChild>
                                            <Button
                                                variant="outline"
                                                className="border-gray-400 text-gray-700 dark:border-gray-600 dark:text-gray-300 text-sm w-[100px] sm:w-auto h-8 sm:h-9 px-3 sm:px-4"
                                            >
                                                Done
                                            </Button>
                                        </DialogClose>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>

                            {/* Sub-Todos Dialog - Optimized for Mobile */}
                            <Dialog>
                                <DialogTrigger>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="border-green-500 text-green-500 hover:bg-green-100 dark:hover:bg-gray-700 h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 p-0 hover:scale-105 transition-transform duration-200"
                                    >
                                        <PolylineIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="p-3 sm:p-4 lg:p-5 bg-white dark:bg-gray-800 rounded-lg shadow-xl w-[400px] sm:w-auto max-w-sm sm:max-w-xl lg:max-w-2xl max-h-[75vh] overflow-y-auto mx-auto">
                                    <DialogHeader className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                                        <DialogTitle className="text-base sm:text-lg lg:text-xl font-semibold text-green-600 dark:text-green-400">
                                            Sub-todos!
                                        </DialogTitle>
                                        <DialogDescription className="text-sm text-gray-600 dark:text-gray-300">
                                            <SubTodoProvider value={{ localsubtodos, addSubTodoLocal, updateSubTodo, deleteSubTodo, toggleComplete }}>
                                                <Card className="border w-full mt-2.5 sm:mt-3 border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 shadow-lg rounded-lg p-2.5 sm:p-3 lg:p-4">
                                                    <CardHeader className="p-0 mb-3 sm:mb-4">
                                                        <CardContent className="p-0">
                                                            <SubTodoForm loading={fetching} onClickAskAi={handleAskSubTodosToAi} />
                                                            <div className="flex flex-col space-y-2.5 sm:space-y-3 mt-3 sm:mt-4">
                                                                <DndContext sensors={sensorsLocal} onDragEnd={handleDragEndLocal} collisionDetection={closestCorners}>
                                                                    <SortableContext items={localsubtodos} strategy={verticalListSortingStrategy}>
                                                                        {fetching && localsubtodos.length === 0 ? (
                                                                            <>
                                                                                {[...Array(6)].map((_, i) => (
                                                                                    <Skeleton key={i} className="h-[36px] sm:h-[40px] w-full rounded-md" />
                                                                                ))}
                                                                            </>
                                                                        ) : fetching && localsubtodos.length > 0 ? (
                                                                            <>
                                                                                {localsubtodos.map((item, index) => (
                                                                                    <SubTodoItem key={item.id} subTodo={item} />
                                                                                ))}
                                                                                {[...Array(3)].map((_, i) => (
                                                                                    <Skeleton key={i} className="h-[36px] sm:h-[40px] w-full rounded-md" />
                                                                                ))}
                                                                            </>
                                                                        ) : localsubtodos.length > 0 ? (
                                                                            localsubtodos.map((item, index) => (
                                                                                <SubTodoItem key={item.id} subTodo={item} />
                                                                            ))
                                                                        ) : (
                                                                            <div className="text-center py-6 sm:py-8">
                                                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                                                    No Sub-todos added yet!
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                    </SortableContext>
                                                                </DndContext>
                                                            </div>
                                                        </CardContent>
                                                    </CardHeader>
                                                </Card>
                                            </SubTodoProvider>
                                        </DialogDescription>
                                    </DialogHeader>
                                    <DialogFooter className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mt-4 sm:mt-5">
                                        <DialogClose>
                                            <Button
                                                variant="outline"
                                                className="border-green-500 text-green-500 hover:bg-green-100 dark:hover:bg-gray-700 text-sm w-[100px] sm:w-auto h-8 sm:h-9 px-3 sm:px-4"
                                            >
                                                Done
                                            </Button>
                                        </DialogClose>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>

                        {/* Add and Close Buttons - Justify Between Layout */}
                        <div className="flex justify-between items-center space-x-3">
                            <Button
                                variant="outline"
                                onClick={submit}
                                className="border-blue-700 text-blue-700 dark:border-blue-600 dark:text-blue-300 w-[140px] sm:w-32 md:w-36 text-sm h-8 sm:h-9 px-3 sm:px-4 hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors duration-200"
                            >
                                {loading ? <Loader2 className="animate-spin w-3.5 h-3.5 sm:w-4 sm:h-4" /> : "Add Todo"}
                            </Button>

                            <DrawerClose asChild>
                                <Button
                                    variant="outline"
                                    className="border-red-500 text-red-500 hover:bg-red-50 dark:border-red-600 dark:text-red-400 dark:hover:bg-gray-800 w-[140px] sm:w-28 md:w-32 text-sm h-8 sm:h-9 px-3 sm:px-4 transition-colors duration-200"
                                >
                                    Close
                                </Button>
                            </DrawerClose>
                        </div>
                    </div>

                    {/* Removed the separate footer section since buttons are now inline */}
                </DrawerContent>
            </Drawer>
        </>

    );
}

export default TodoForm;

