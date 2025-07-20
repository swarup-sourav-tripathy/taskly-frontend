
import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from "recharts"

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"
import dayjs from "dayjs"

export const description = "A bar chart with a label"



const chartConfig = {
    taskCount: {
        label: "Task Complete",
        color: "var(--chart-1)",
    },
}

export function ChartBarLabel({ dayCount, weekEnd, weekStart }) {
    const chartData = [
        { day: "Sunday", taskCount: dayCount.Sun },
        { day: "Monday", taskCount: dayCount.Mon },
        { day: "TuesDay", taskCount: dayCount.Tue },
        { day: "WednesDay", taskCount: dayCount.Wed },
        { day: "ThrushDay", taskCount: dayCount.Thu },
        { day: "FriDay", taskCount: dayCount.Fri },
        { day: "Saturday", taskCount: dayCount.Sat },

    ]

    console.log(weekEnd, weekStart, "week2");


    return (
        <Card className=" bg-gray-100/40 dark:bg-cyan-900/20  
  border border-gray-200 dark:border-cyan-800/50  
  backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Completed Tasks</CardTitle>
                <CardDescription>{`${dayjs(weekStart).format('MMM DD')} - ${dayjs(weekEnd).format('MMM DD')}`}</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig}>
                    <BarChart
                        accessibilityLayer
                        data={chartData}
                        margin={{
                            top: 20,
                        }}
                    >
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="day"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tickFormatter={(value) => value.slice(0, 3)}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Bar dataKey="taskCount" fill="var(--color-taskCount)" radius={8}>
                            <LabelList
                                position="top"
                                offset={12}
                                className="fill-foreground"
                                fontSize={12}
                            />
                        </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>

        </Card>
    )
}
