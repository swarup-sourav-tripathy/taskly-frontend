import {createContext , useContext} from 'react';

export const SubTodoContext = createContext({
    localsubtodos: [
        {
            id:1,
            subtodo: "Todo msg",
            completed: false,
        } 
    ],
    addSubTodoLocal : (subtodo) => {},
    updateSubTodo : (id, subtodo) => {},
    deleteSubTodo: (id) => {},
    toggleComplete: (id) => {}
})


export const useSubTodo = () => {
    return useContext(SubTodoContext)
}

export const SubTodoProvider = SubTodoContext.Provider