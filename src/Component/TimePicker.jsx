import dayjs from 'dayjs';
import { DemoContainer, DemoItem } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { StaticTimePicker } from '@mui/x-date-pickers/StaticTimePicker';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import useThemeMUI from '@/hooks/useThemeMUI';

export default function ResponsiveTimePickers({ time, setTime }) {
  const theme = useThemeMUI()
  console.log(theme,'time');
  const value = typeof time === 'string' ? dayjs(time, 'HH:mm') : time;

  const handleAccept = (value) => {
    setTime(value); 
  };

  const handleClose = () => {
    setTime(null); 
  };


  return (
    <ThemeProvider theme={theme}>
      <CssBaseline /> {/* Moved here */}
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DemoContainer
          components={[
            'TimePicker',
            'MobileTimePicker',
            'DesktopTimePicker',
            'StaticTimePicker',
          ]}
        >
          <DemoItem>
            <StaticTimePicker onAccept={handleAccept}
              displayStaticWrapperAs="desktop"
              value={value || null}
              onChange={(value) => setTime(value)}
              defaultValue={value ? value : dayjs(`${new Date()}`)} />
          </DemoItem>
        </DemoContainer>
      </LocalizationProvider>
    </ThemeProvider>
  );
}