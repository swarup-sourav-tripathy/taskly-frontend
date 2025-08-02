import React, { useState, useEffect } from 'react'
import TodoCalendar from './Calendar'
import axios, { AxiosError } from 'axios';
import useToken from '@/hooks/useToken';
import { useToast } from '@/hooks/use-toast';
import { useTodoManager } from '@/hooks/useTodoManager';
import { useTodoOperations } from '@/hooks/useTodoOperation';
import TodoItem from './TodoItem';
import { Skeleton } from '@/components/ui/skeleton';
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import useDrag from '@/hooks/useDragServer'
import { API_BASE_URL } from '@/lib/constant';

export default function CalendarTodo() {
    const [loading, setLoading] = useState(false)
    const [unCompletedTask, setUncompletedTask] = useState([])
    const [selectedDateString, setSelectedDateString] = useState(null)
    const [refreshTrigger, setRefreshTrigger] = useState(0)
    const [currentMonth, setCurrentMonth] = useState(null)
    const { getToken } = useToken()
    const { toast } = useToast()
    const { todos = [], refreshTodos } = useTodoManager()
    const { optimisticTodos, setOptimisticTodos } = useTodoOperations(getToken, todos, refreshTodos)
    const [lastValidState, setLastValidState] = useState([])

    const handleDateClick = async (dateString) => {
        console.log('Date clicked:', dateString);
        setSelectedDateString(dateString)

        try {
            setLoading(true)
            const token = await getToken()
            const response = await axios.get(`${API_BASE_URL}/api/v1/taskly/todo/uncompletedtododate?date=${dateString}`,
                { headers: { Authorization: `Bearer ${token}` } }
            )
            const fetchedTasks = response.data.data
            setUncompletedTask(fetchedTasks)
            setLastValidState(fetchedTasks)
            setLoading(false)
        } catch (error) {
            console.error('Failed to fetch uncompleted todos:', error);

            const axiosError = error instanceof AxiosError;
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        } finally {
            setLoading(false)
        }
    };

    const handleMonthChange = (monthString) => {
        setCurrentMonth(monthString)
        setUncompletedTask([])
        setSelectedDateString(null)
        setLastValidState([])
    }

    const { handleDragEnd, sensors, updating } = useDrag(
        'todo',
        getToken,
        null,
        unCompletedTask,
        setUncompletedTask,
        lastValidState,
        setLastValidState
    );

    const handleTodoChange = async () => {
        refreshTodos()

        setRefreshTrigger(prev => prev + 1)

        if (selectedDateString) {
            try {
                const token = await getToken()
                const response = await axios.get(`${API_BASE_URL}/api/v1/taskly/todo/uncompletedtododate?date=${selectedDateString}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                )
                const updatedTasks = response.data.data
                setUncompletedTask(updatedTasks)
                setLastValidState(updatedTasks)
            } catch (error) {
                console.error('Failed to refresh selected date todos:', error);
            }
        }
    };

    useEffect(() => {
        if (!selectedDateString) {
            setUncompletedTask([])
            setLastValidState([])
        }
    }, [selectedDateString])

    return (
        <div className='text-black'>
            <div className="bg-[#f0f0f0] dark:bg-[#203a74] h-full min-h-screen py-8 transition-colors">
                <div className="w-full max-w-6xl mx-auto px-4 py-3 text-gray-900 dark:text-white">
                    <h1 className="text-2xl font-bold text-center mb-8 mt-2">Task Calendar</h1>
                    <TodoCalendar
                        onDateClick={handleDateClick}
                        refreshTrigger={refreshTrigger}
                        onMonthChange={handleMonthChange}
                    />
                    <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCorners}>
                        <SortableContext items={unCompletedTask.map(task => task.id)} strategy={verticalListSortingStrategy}>
                            {loading ?
                                <>
                                    <div className='flex flex-col space-y-3 items-center justify-center'>
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                    </div>
                                </>
                                :
                                unCompletedTask.map((task) =>
                                    <div key={task.id} className='my-2'>
                                        <TodoItem
                                            todo={task}
                                            initialTodos={optimisticTodos}
                                            refreshTodos={handleTodoChange}
                                        />
                                    </div>
                                )
                            }
                        </SortableContext>
                    </DndContext>
                </div>
            </div>
        </div>
    )
}