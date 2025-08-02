import * as React from 'react';
import dayjs from 'dayjs';
import Badge from '@mui/material/Badge';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { PickersDay } from '@mui/x-date-pickers/PickersDay';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { DayCalendarSkeleton } from '@mui/x-date-pickers/DayCalendarSkeleton';
import axios, { AxiosError } from 'axios';
import { useToast } from '@/hooks/use-toast';
import useToken from '@/hooks/useToken';
import useThemeMUI from '@/hooks/useThemeMUI';
import { ThemeProvider } from '@mui/material/styles';
import { API_BASE_URL } from '@/lib/constant';

function ServerDay(props) {
    const { uncompletedDays = [], day, outsideCurrentMonth, onDayClick, ...other } = props;

    const normalizedDay = day.format('YYYY-MM-DD');
    const hasUncompletedTodos = !outsideCurrentMonth &&
        uncompletedDays.some(todoDate => {
            const normalizedTodoDate = dayjs(todoDate).format('YYYY-MM-DD');
            return normalizedTodoDate === normalizedDay;
        });

    return (
        <div onClick={() => onDayClick(day)} style={{ cursor: 'pointer' }}>
            <Badge
                key={day.toString()}
                overlap="circular"
                badgeContent={hasUncompletedTodos ? '🔴' : undefined}
            >
                <PickersDay {...other} outsideCurrentMonth={outsideCurrentMonth} day={day} />
            </Badge>
        </div>
    );
}

export default function TodoCalendar({ onDateClick, refreshTrigger, onMonthChange }) {
    const [isLoading, setIsLoading] = React.useState(false);
    const [uncompletedDays, setUncompletedDays] = React.useState([]);
    const [currentMonth, setCurrentMonth] = React.useState(dayjs());
    const today = dayjs();
    const { toast } = useToast()
    const { getToken } = useToken()
    const muiTheme = useThemeMUI()

    
    const getCalendarValue = () => {
        const isCurrentMonth = currentMonth.isSame(today, 'month') && currentMonth.isSame(today, 'year');
        return isCurrentMonth ? today : currentMonth.startOf('month');
    };

    const fetchUncompletedDays = async (date) => {
        setIsLoading(true);
        try {
            const year = date.year();
            const month = date.month() + 1;
            const token = await getToken()
            const response = await axios.get(`${API_BASE_URL}/api/v1/taskly/todo/uncompletedtododate?year=${year}&month=${month}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const todos = response.data.data;

            setUncompletedDays(todos.map(todo => todo.date));
        } catch (error) {
            console.error('Failed to fetch uncompleted todos:', error);

            const axiosError = error instanceof AxiosError;
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDayClick = (day) => {
        onDateClick(day.toISOString());
    };

    const handleMonthChange = (date) => {
        setCurrentMonth(date);
        
        if (onMonthChange) {
            onMonthChange(date.format('YYYY-MM'));
        }
    };

    React.useEffect(() => {
        fetchUncompletedDays(currentMonth);
    }, [currentMonth, refreshTrigger]);

    return (
        <ThemeProvider theme={muiTheme}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateCalendar
                    value={getCalendarValue()}
                    loading={isLoading}
                    onMonthChange={handleMonthChange}
                    renderLoading={() => <DayCalendarSkeleton />}
                    slots={{
                        day: ServerDay,
                    }}
                    slotProps={{
                        day: {
                            uncompletedDays,
                            onDayClick: handleDayClick,
                        },
                    }}
                />
            </LocalizationProvider>
        </ThemeProvider>
    );
}