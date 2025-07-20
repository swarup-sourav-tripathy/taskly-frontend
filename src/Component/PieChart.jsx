import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart } from "recharts"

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

export const description = "A donut chart with text"

const chartConfig = {
    General: {
        label: "General",
        color: "var(--chart-5)",
    },
    Work: {
        label: "Work",
        color: "var(--chart-1)",
    },
    Personal: {
        label: "Personal",
        color: "var(--chart-2)",
    },
    Wishlist: {
        label: "Wishlist",
        color: "var(--chart-3)",
    },
    Birthday: {
        label: "Birthday",
        color: "var(--chart-4)",
    },
}

export function ChartPieDonutText({ categoryData }) {

    const chartData = categoryData.map((cat) =>
        ({ taskCategory: `${cat.category}`, taskNumber: cat.uncompleted, fill: `var(--color-${cat.category})` }),
    )

    console.log(chartData, "DATA");


    const totalTasks = React.useMemo(() => {
        return chartData.reduce((acc, curr) => acc + curr.taskNumber, 0)
    }, [chartData])

    // console.log(totalVisitors,"total");


    return (
        <Card className="flex flex-col bg-gray-100/40 dark:bg-cyan-900/20  
  border border-gray-200 dark:border-cyan-800/50  
  backdrop-blur-sm">
            <CardHeader className="items-center pb-2 sm:pb-0 px-3 sm:px-6 pt-3 sm:pt-6">
                <CardTitle className="text-sm sm:text-base lg:text-lg text-center">
                    Pending Tasks
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 pb-2 sm:pb-0 px-2 sm:px-6">
                <ChartContainer
                    config={chartConfig}
                    className="mx-auto aspect-square w-[220px] sm:w-[280px] md:w-[320px] lg:w-[350px] h-[250px] sm:h-[280px] md:h-[300px] lg:h-[330px] max-h-[250px] sm:max-h-[280px] md:max-h-[300px] lg:max-h-[350px]"
                >
                    <PieChart>
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Pie
                            data={chartData}
                            dataKey="taskNumber"
                            nameKey="taskCategory"
                            innerRadius={50}
                            strokeWidth={3}
                            className="sm:strokeWidth-4 md:strokeWidth-5"
                        >
                            <Label
                                content={({ viewBox }) => {
                                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                        return (
                                            <text
                                                x={viewBox.cx}
                                                y={viewBox.cy}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                            >
                                                <tspan
                                                    x={viewBox.cx}
                                                    y={viewBox.cy}
                                                    className="fill-foreground text-xl sm:text-2xl lg:text-3xl font-bold"
                                                >
                                                    {totalTasks.toLocaleString()}
                                                </tspan>
                                                <tspan
                                                    x={viewBox.cx}
                                                    y={(viewBox.cy || 0) + 18}
                                                    className="fill-muted-foreground text-xs sm:text-sm"
                                                >
                                                    Tasks(Category)
                                                </tspan>
                                            </text>
                                        )
                                    }
                                }}
                            />
                        </Pie>
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
