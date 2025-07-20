import React from 'react'
import { useToast } from '@/hooks/use-toast'
import { useSubTodo } from "@/Contexts/SubTodoContext";
import { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import { Button } from "@/components/ui/button"
import TextField from '@mui/material/TextField';
import useThemeMUI from '@/hooks/useThemeMUI';
import { Loader2 } from 'lucide-react';

function SubTodoForm({ onClickAskAi , loading  }) {
    const { toast } = useToast()
    const [subTodoInput, setSubTodoInput] = useState('')
    const { addSubTodoLocal } = useSubTodo()
    const theme = useThemeMUI()
    // console.log(theme.palette,"time");
    

    const addSubTodoLocalForm = (subtodo) => {
        if (subTodoInput.trim() === '') {
            toast({
                title: "Empty!",
                description: "Please enter a sub-todo before adding.",
                variant: "destructive",
            })
        } else {
            const newSubTodo = {
                title: subtodo,
                completed: false
            }
            addSubTodoLocal(newSubTodo);

            setSubTodoInput('');
        }
    }


    return (
        <>
            <div className="w-[340px] space-y-6">
                {/* Input and Add Button */}
                <div className="flex flex-row  w-full items-end gap-2">
                    <ThemeProvider theme={theme}>
                        <Box
                            component="form"
                            sx={{ '& > :not(style)': { m: 0, width: '100%' } }}
                            noValidate
                            autoComplete="off"
                            className="w-full md:w-[400px]"
                        >
                            <TextField
                                id="standard-basic"
                                label="Enter SubTodos!"
                                variant="standard"
                                fullWidth
                                value={subTodoInput}
                                onChange={(e) => setSubTodoInput(e.target.value)}
                            />
                        </Box>
                    </ThemeProvider>

                    <Button
                        onClick={() => addSubTodoLocalForm(subTodoInput)}
                        variant="outline"
                        className="border-green-500 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900"
                    >
                        Add
                    </Button>
                </div>

                {/* SubTodo Heading and Ask AI */}
                <div className="flex flex-wrap justify-between items-start gap-4">
                    <div className="flex flex-col">
                        <h2 className="text-md font-medium text-gray-800 dark:text-gray-200">
                            Your Sub-Todos!
                        </h2>
                    </div>

                    <Button
                        variant="outline"
                        className="border-blue-500 mb-3 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900"
                        onClick={onClickAskAi}
                    >
                       {loading ? <Loader2 className='animate-spin' /> : "Ask AI"}
                    </Button>
                </div>
            </div>

        </>
    )
}

export default SubTodoForm
