import React from 'react'
import { useState, useEffect } from 'react'
import TodoForm from './TodoForm'
import TodoItem from './TodoItem'
import Container from './conatiner/Container'
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useTheme } from '@emotion/react'
import useDrag from '@/hooks/useDragServer'
import useToken from '@/hooks/useToken'
import { useTodoManager } from '@/hooks/useTodoManager'
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'
import { useTodoOperations } from '@/hooks/useTodoOperation'

function CategoryTodo({ category }) {
    const [isLoading, setIsLoading] = useState(false);
    const [lastValidState, setLastValidState] = useState([]);
    const { getToken } = useToken();
    const { theme } = useTheme();
    const { toast } = useToast();

    const { todos,
        loading,
        error,
        refreshTodos, } = useTodoManager(getToken);

    const {  fetchCategoryTodos, categoryTodos, setCategoryTodos } = useTodoOperations(getToken, todos, refreshTodos)

    const fetchCategoryTask = async () => {
        try {
            setIsLoading(true);
            await fetchCategoryTodos(category);

            setLastValidState(categoryTodos || []);

        } catch (err) {
            toast({
                title: "Error",
                description: "Failed to fetch starred todos",
                variant: "destructive",
            });
            setLastValidState([]);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchCategoryTask();
    }, [todos , category]);

    const { handleDragEnd, sensors, updating } = useDrag(
        'todo',
        getToken,
        null,
        categoryTodos,
        setCategoryTodos,
        lastValidState,
        setLastValidState
    );

    useEffect(() => {
            setIsLoading((loading && !categoryTodos.length) );
        }, [loading, categoryTodos.length]);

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
            <div className="bg-[#f0f0f0] dark:bg-[#203a74] h-full min-h-screen py-8 transition-colors">
                <div className="w-full max-w-2xl mx-auto px-4 py-3 text-gray-900 dark:text-white">
                    <h1 className="text-2xl font-bold text-center mb-8 mt-2">{`${category} Tasks`}</h1>
                    <div className="flex flex-wrap gap-y-3">
                        <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCorners}>
                            <SortableContext items={categoryTodos} strategy={verticalListSortingStrategy}>
                                {isLoading ? (
                                    <>
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />
                                        <Skeleton className="md:h-[40px] md:w-[600px] h-[80px] w-[600px] rounded-md" />                                        
                                    </>
                                ) : categoryTodos.length > 0 ? (
                                    categoryTodos.map((todo) => (
                                        <TodoItem
                                            key={todo.id}
                                            initialTodos={categoryTodos}
                                            refreshTodos={refreshTodos}
                                            todo={todo}
                                        />
                                    ))
                                ) : (
                                    <p className="text-center w-full text-gray-500 dark:text-gray-400">
                                        {`No ${category} todos found.`}
                                    </p>
                                )}
                            </SortableContext>
                        </DndContext>
                        <TodoForm categorytype={category} todos={todos} refreshTodos={refreshTodos} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CategoryTodo