import React from 'react'
import Container from '@/Component/conatiner/container'
import { useTheme } from "@/components/theme-provider"
import { Button } from '@/components/ui/button'

export default function Home() {
    const { theme } = useTheme()
    return (
        <div>
            <Container>
                <div className={theme === "dark" ? "dark" : ""}>
                    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200">
                        {/* Theme Toggle Button */}
                        <div className="p-4 text-right">

                        </div>

                        {/* Hero Section */}
                        <section className="bg-indigo-100 dark:bg-gray-800 text-center py-20">
                            <h2 className="text-4xl font-extrabold">Organize Your Day Effortlessly</h2>
                            <p className="mt-4 text-lg">Stay on top of your tasks with Taskly.</p>
                            <div className="mt-6 space-x-4 flex items-center justify-center">
                                <img src='/images-removebg-preview.png' className='w-[5rem] h-[5rem]' />
                            </div>
                            <a href={'https://swarup-sourav-tripathy.github.io/privacy-policy'}>
                                <Button className=" mt-5
    px-8 py-3.5 
    text-base font-semibold text-white
    bg-indigo-600 hover:bg-indigo-700
    rounded-xl
    shadow-lg hover:shadow-xl
    transform hover:-translate-y-0.5
    transition-all duration-300
    focus:outline-none focus:ring-4 focus:ring-indigo-500/30
                            ">
                                    Learn More
                                </Button>
                            </a>

                        </section>

                        {/* Features Section */}
                        <section id="features" className="py-20 container mx-auto">
                            <h3 className="text-3xl font-bold text-center">Features</h3>
                            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                                    <h4 className="text-xl font-semibold">Task Organization</h4>
                                    <p className="mt-2">Create, update, and prioritize tasks.</p>
                                </div>
                                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                                    <h4 className="text-xl font-semibold">Custom Categories</h4>
                                    <p className="mt-2">Organize tasks with different categories.</p>
                                </div>
                                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                                    <h4 className="text-xl font-semibold">Dark Mode</h4>
                                    <p className="mt-2">Choose between light and dark modes.</p>
                                </div>
                            </div>
                        </section>

                        {/* Footer */}
                        <footer className="bg-gray-500 dark:bg-blue-800 text-white py-6">
                            <div className="container mx-auto flex justify-center items-center">
                                <p>&copy; {new Date().getFullYear()} Taskly. All rights reserved.</p>
                            </div>
                        </footer>
                    </div>
                </div>
            </Container>
        </div>
    )
}
