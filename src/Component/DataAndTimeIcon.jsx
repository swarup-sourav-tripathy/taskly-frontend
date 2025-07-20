import React, { useState, useEffect } from 'react';
import { Clock, Calendar } from 'lucide-react';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import dayjs from "dayjs";
import DateTimePickerViewRenderers from "./DateAndTimePicker";
import { useTheme } from "@/components/theme-provider";

const DateTimePickerIcon = ({
    todo,
    onDateTimeUpdate,
    onSave
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [localDateTime, setLocalDateTime] = useState(null);
    const { theme } = useTheme();


    useEffect(() => {
        if (todo.time || todo.date) {
            let combined = todo.date ? dayjs(todo.date) : dayjs();
            if (todo.time) {
                const time = dayjs(todo.time);
                combined = combined
                    .hour(time.hour())
                    .minute(time.minute())
                    .second(time.second());
            }
            setLocalDateTime(combined);
        } else {
            setLocalDateTime(null);
        }
    }, [todo.time, todo.date]);

    const handleDateTimeChange = (newDateTime) => {
        setLocalDateTime(newDateTime);

        if (onDateTimeUpdate) {
            onDateTimeUpdate({
                time: newDateTime,
                date: newDateTime ? newDateTime.toDate() : null
            });
        }
    };

    const handleClear = () => {
        setLocalDateTime(null);
        if (onDateTimeUpdate) {
            onDateTimeUpdate({
                time: null,
                date: null
            });
        }
    };

    const formatDisplayText = () => {
        if (!localDateTime) return 'No date set';
        return localDateTime.format('MMM DD, YYYY HH:mm');
    };

    const handleDoneClick = () => {
        setIsOpen(false);
        if (onSave) {
            onSave();
        }
    };

    return (
        <div className={theme === "dark" ? "dark" : ""}>
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <button
                        className={`
                            inline-flex w-8 h-8 rounded-lg text-sm border justify-center items-center 
                            shrink-0 transition-colors
                                border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-700
                        `}
                        type="button"
                        title={formatDisplayText()}
                        disabled={todo.completed}
                    >
                        {localDateTime ? (
                            <Calendar className={`w-4 h-4  dark:text-blue-400 text-blue-600 `} />
                        ) : (
                            <Clock className={`w-4 h-4  dark:text-gray-400  text-gray-500`} />
                        )}
                    </button>
                </PopoverTrigger>
                <PopoverContent
                    className={`
                        border rounded-lg shadow-lg p-0 w-auto
                            dark:bg-gray-800 dark:border-gray-700
                            bg-white border-gray-200
                    `}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className={theme === 'dark' ? 'dark' : ''}>
                        <DateTimePickerViewRenderers
                            value={localDateTime}
                            onChange={handleDateTimeChange}
                        />
                    </div>

                    {localDateTime && (
                        <div className={`
                            px-4 py-2 border-t 
                            
                                 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-200
                                border-gray-200 bg-gray-50 text-gray-700
                            }
                        `}>
                            <div className="text-xs mb-1 opacity-70">Selected:</div>
                            <div className="text-sm font-medium">
                                {formatDisplayText()}
                            </div>
                        </div>
                    )}

                    <div className={`
                        flex gap-2 p-4 border-t 
                         dark:border-gray-700 border-gray-200
                    `}>
                        <button
                            onClick={handleDoneClick}
                            className={`
                                px-3 py-1 text-xs rounded transition-colors
                                     dark:bg-blue-700 dark:text-white dark:hover:bg-blue-600
                                    bg-blue-600 text-white hover:bg-blue-700
                            `}
                        >
                            Done
                        </button>
                        <button
                            onClick={handleClear}
                            className={`
                                px-3 py-1 text-xs rounded transition-colors
                                     dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600
                                    bg-gray-300 text-gray-700 hover:bg-gray-400
                            `}
                        >
                            Clear
                        </button>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
};

export default DateTimePickerIcon;