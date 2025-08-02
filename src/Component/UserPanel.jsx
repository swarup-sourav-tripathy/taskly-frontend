import React, { useEffect, useState } from 'react'
import { useTheme } from '@/components/theme-provider'
import { ChartBarLabel } from './BarChart'
import { ChartPieDonutText } from './PieChart'
import { StatCard } from './StatCard'
import axios from 'axios'
import useToken from '@/hooks/useToken'
import { AxiosError } from 'axios'
import { useToast } from '@/hooks/use-toast'
import { API_BASE_URL } from '@/lib/constant'

function UserPanel() {
    const { theme } = useTheme()
    const { getToken } = useToken()
    const { toast } = useToast()
    const [dayCount, setDayCount] = useState({})
    const [weekEnd, setWeekEnd] = useState(null)
    const [weekStart, setWeekStart] = useState(null)
    const [categoryData, setCategoryData] = useState([])
    const [completed, setCompleted] = useState(0)
    const [nonCompleted, setNonCompleted] = useState(0)

    const fetchCompletedTodoCount = async () => {
        try {
            const token = await getToken()
            const response = await axios.get(`${API_BASE_URL}/api/v1/taskly/todo/getcompletedtodo`,
                { headers: { Authorization: `Bearer ${token}` } })

            console.log(response.data, "res");
            setDayCount(response.data.data.dayCounts)
            console.log(weekEnd, weekStart, "week");

            setWeekEnd(() => response.data.data.weekEnd)
            setWeekStart(() => response.data.data.weekStart)

        } catch (error) {
            console.log(error, "Error while fetching todo count.");
            const axiosError = error instanceof AxiosError;
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        }
    }

    const fetchNonCompletedTodoCount = async () => {
        try {
            const token = await getToken()
            const response = await axios.get(`${API_BASE_URL}/api/v1/taskly/todo/getnoncompletedtodo`,
                { headers: { Authorization: `Bearer ${token}` } })

            console.log(response.data, "res2");
            setCategoryData(response.data.data.categoryData)
            setCompleted(() => response.data.data.completed)
            setNonCompleted(() => response.data.data.unCompleted)

        } catch (error) {
            console.log(error, "Error while fetching todo count.");
            const axiosError = error instanceof AxiosError;
            toast({
                title: "Error to get response!!",
                description: axiosError?.response?.data?.message || "An unexpected error occurred.",
                variant: "destructive",
            });
        }
    }

    useEffect(() => {
        fetchCompletedTodoCount()
        fetchNonCompletedTodoCount()
    }, [])

    return (
        <div className='text-black'>
            <div className={`${theme === "dark" ? "dark" : ""}`}>
                <div className="bg-[#f0f0f0] dark:bg-[#203a74] h-full min-h-screen py-4 sm:py-6 lg:py-8 transition-colors">
                    <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-2 sm:py-3 text-gray-900 dark:text-white">
                        {/* Responsive Title */}
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-center mb-4 sm:mb-6 lg:mb-8 mt-1 sm:mt-2">
                            User Dashboard
                        </h1>

                        <div className='flex flex-col space-y-4 sm:space-y-6'>
                            {/* Stats Cards Row - Responsive Grid */}
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6'>
                                <StatCard
                                    title="Completed Tasks"
                                    value={completed}
                                    icon={
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    }
                                />
                                <StatCard
                                    title="Pending Tasks"
                                    value={nonCompleted}
                                    icon={
                                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                    }
                                />
                            </div>

                            {/* Charts Row - Responsive Stacking */}
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                                <div className="w-full">
                                    <ChartBarLabel dayCount={dayCount} weekEnd={weekEnd} weekStart={weekStart} />
                                </div>
                                <div className="w-full">
                                    <ChartPieDonutText categoryData={categoryData} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserPanel