import React from 'react'
import { useState, useEffect } from 'react'
import TodoForm from './TodoForm'
import TodoItem from './TodoItem'
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useTheme } from '@emotion/react'
import useDrag from '@/hooks/useDragServer'
import useToken from '@/hooks/useToken'
import { useTodoManager } from '@/hooks/useTodoManager'
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'
import { useTodoOperations } from '@/hooks/useTodoOperation'

function Todo() {
    const [isLoading, setIsLoading] = useState(false);
    const [lastValidState, setLastValidState] = useState([]);
    const { getToken } = useToken();
    const { theme } = useTheme();
    const { toast } = useToast();

    const {
        todos = [],
        loading,
        error,
        refreshTodos,
    } = useTodoManager(getToken);

    useEffect(() => {
        if (todos.length > 0 && lastValidState.length === 0) {
            setLastValidState(todos);
        }
    }, [todos]);

    const { optimisticTodos, setOptimisticTodos } = useTodoOperations(getToken, todos, refreshTodos)

    const { handleDragEnd, sensors, updating } = useDrag(
        'todo',
        getToken,
        null,
        optimisticTodos,
        setOptimisticTodos,
        lastValidState,
        setLastValidState
    );

    useEffect(() => {
        if (todos.length > 0) {
            setOptimisticTodos(todos);
        }
    }, [todos]);

    console.log(todos, "todos from todo manager");
    console.log(optimisticTodos, "optimistic todos from todo operations");



    useEffect(() => {
        setIsLoading((loading && !todos.length));
    }, [loading, todos.length]);

    useEffect(() => {
        if (error) {
            toast({
                title: "Error",
                description: error,
                variant: "destructive",
            });
        }
    }, [error]);

    return (
        <div className={`${theme === "dark" ? "dark" : ""}`}>
            <div className="bg-[#f0f0f0] dark:bg-[#203a74] h-full min-h-screen py-4 sm:py-6 lg:py-8 transition-colors">
                <div className="w-full max-w-sm sm:max-w-lg md:max-w-2xl lg:max-w-4xl xl:max-w-5xl mx-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-3 text-gray-900 dark:text-white">
                    <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-center mb-4 sm:mb-6 lg:mb-8 mt-1 sm:mt-2">
                        Manage Your Tasks
                    </h1>
                    <div className="flex flex-wrap justify-center items-center gap-y-2 sm:gap-y-3">
                        <DndContext 
                            sensors={sensors} 
                            onDragEnd={handleDragEnd} 
                            collisionDetection={closestCorners}
                        >
                            <SortableContext 
                                items={optimisticTodos.map(todo => todo.id)} 
                                strategy={verticalListSortingStrategy}
                            >
                                {
                                    isLoading ? <>
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                    </>
                                        : optimisticTodos.map((todo) => <TodoItem key={todo.id} initialTodos={todos} refreshTodos={refreshTodos} todo={todo} />)
                                }
                            </SortableContext>
                        </DndContext>
                        <TodoForm todos={todos} refreshTodos={refreshTodos} />
                    </div>
                </div>
            </div>
        </div>
    )
}


export default Todo
