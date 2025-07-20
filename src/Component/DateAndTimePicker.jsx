import * as React from 'react';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { renderTimeViewClock } from '@mui/x-date-pickers/timeViewRenderers';
import dayjs from 'dayjs';
import useThemeMUI from '@/hooks/useThemeMUI';
import { ThemeProvider } from '@mui/material/styles';

export default function DateTimePickerViewRenderers({ value, onChange }) {
    const theme = useThemeMUI()
    const handleDateTimeChange = (newValue) => {
        
        if (onChange) onChange(newValue);
    };

    // Convert the value to a Dayjs object if it exists
    const dateValue = React.useMemo(() => {
        if (value) return dayjs(value);
        return null;
    }, [value]);

    return (
        <ThemeProvider theme={theme}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={['DateTimePicker']}>
                    <DateTimePicker
                        label="With Time Clock"
                        value={dateValue}
                        onChange={handleDateTimeChange}
                        disablePast={true}
                        viewRenderers={{
                            hours: renderTimeViewClock,
                            minutes: renderTimeViewClock,
                            seconds: renderTimeViewClock,
                        }}
                    />
                </DemoContainer>
            </LocalizationProvider>
        </ThemeProvider>
    );
}