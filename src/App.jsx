import { useEffect, useState } from "react";
import React from "react";
import "./App.css";
import { SidebarProvider, SidebarTrigger } from "./components/ui/sidebar.jsx";
import { AppSidebar } from "./Component/AppSidebar.jsx";
import Appbreadcrumb from "./Component/AppBreadcrumb.jsx";
import { Separator } from "./components/ui/separator";
import { Outlet } from "react-router-dom";
import { Moon, Sun } from "lucide-react"
import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserButton,
  useUser
} from "@clerk/clerk-react";

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTheme } from "@/components/theme-provider"
import { useTodoNotifications } from "./hooks/useTodoNotification";


function App() {

  const { setTheme } = useTheme()
  const [open, setOpen] = useState(true);
  const { user } = useUser();
  useTodoNotifications();

  return (
    <>
      <SidebarProvider
        open={open}
        onOpenChange={setOpen}
      >
        <div className="flex h-screen w-full bg-background">
          {/* Sidebar */}
          <AppSidebar className="h-screen w-[250px] bg-card fixed top-0 left-0 z-10" />

          {/* Main Content */}
          <div className="flex-1 flex flex-col bg-gray-100 ">
            {/* Header */}
            <header className="flex items-center justify-between bg-white shadow-md p-2 sm:p-4 sticky top-0 z-20">
              {/* Left side */}
              <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto">
                <SidebarTrigger className="dark:text-black dark:hover:bg-gray-400 shrink-0" />
                <Separator className="h-6 border-l border-gray-300 hidden sm:block" orientation="vertical" />

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="h-6 w-6">
                      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                      <span className="sr-only">Toggle theme</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setTheme("light")}>
                      Light
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("dark")}>
                      Dark
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("system")}>
                      System
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Separator className="h-6 border-l border-gray-300 hidden sm:block" orientation="vertical" />
                <div className="overflow-x-auto">
                  <Appbreadcrumb />
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                {/* Connection Status Indicator */}
                <SignedIn>
                  <div className="flex items-center gap-1">
                    <div 
                      id="heartbeat-indicator"
                      className="w-2 h-2 bg-green-500 rounded-full opacity-30 transition-all duration-200"
                      title="Connection Status"
                    />
                    <span className="text-xs text-gray-500 hidden lg:block">Live</span>
                    <span id="heartbeat-time" className="text-xs text-gray-400 hidden xl:block"></span>
                    <div 
                      id="sw-status"
                      className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600"
                      title="Service Worker Status"
                    >
                      SW Loading...
                    </div>
                  </div>
                </SignedIn>
                
                <SignedOut>
                  <SignInButton className="text-gray-600 hover:underline text-sm sm:text-base" />
                </SignedOut>
                <SignedIn>
                  <div className="flex items-center gap-2">
                    <UserButton />
                    <p className="text-xs sm:text-sm text-gray-700 hidden sm:block">
                      {user ? user.username || user.primaryEmailAddress.emailAddress : ""}
                    </p>
                  </div>
                </SignedIn>
              </div>
            </header>
            <main className="p-4 flex-1">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </>
  );
}

export default App;
