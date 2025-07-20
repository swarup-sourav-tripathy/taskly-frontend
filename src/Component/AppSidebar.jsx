import { Calendar, Home, User, Star, MenuSquareIcon, Menu, LockIcon, ListTodoIcon, Cake, Heart, ListTodo, Workflow } from "lucide-react"
import { NavLink } from "react-router-dom"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { Sheet, SheetContent } from "@/components/ui/sheet"

import { useUser, UserButton, SignedIn } from "@clerk/clerk-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

// Menu items.
const items = [
  {
    title: "Home",
    url: "/",
    icon: Home,
  },
  {
    title: "Task",
    url: "/todo",
    icon: ListTodoIcon,
  },
  {
    title: "Calendar",
    url: "/calendar",
    icon: Calendar,
  },
  {
    title: "User",
    url: "/user",
    icon: User,
  },
  {
    title: "Starred Task",
    url: "/starredtask",
    icon: Star,
  },
]

export const category = [
  {
    title: "General",
    url: "/category/general",
    icon: ListTodo,
  },
  {
    title: "Work",
    url: "/category/work",
    icon: Workflow,
  },
  {
    title: "Personal",
    url: "/category/personal",
    icon: LockIcon,
  },
  {
    title: "Wishlist",
    url: "/category/wishlist",
    icon: Heart,
  },
  {
    title: "Birthday",
    url: "/category/birthday",
    icon: Cake,
  },
]

export function AppSidebar() {
  const { user } = useUser();

  return (
    
    <Sidebar variant="sidebar" className="bg-gray-100 bg-card md:dark:bg-gray-900 text-gray-900 md:dark:text-gray-100">
      <SidebarContent>
        {/* Logo Section */}
        <SidebarGroupLabel className="bg-gradient-to-br from-blue-500 to-emerald-500 bg-cover bg-center rounded-none h-[8rem] font-bold text-3xl text-white flex items-center justify-center shadow-md">
          Taskly
        </SidebarGroupLabel>

        {/* Header Menu */}
        

        {/* Sidebar Menu Items */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <NavLink
                    to={item.url}
                    className={({ isActive }) =>
                      isActive
                        ? "bg-blue-500 dark:bg-blue-600 text-white"
                        : "bg-transparent hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100"
                    }
                  >
                    {({ isActive }) => (
                      <SidebarMenuButton
                        className={`flex items-center space-x-2 py-2 px-3 rounded-md shadow-sm duration-150 ${isActive
                          ? "bg-blue-500 hover:bg-blue-600 dark:hover:bg-blue-700 dark:bg-blue-600 text-white hover:text-white"
                          : "bg-transparent hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100"
                          }`}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    )}
                  </NavLink>
                </SidebarMenuItem>
              ))}

              {/* Accordion for Categories */}
              <SidebarMenuItem>
                <Accordion type="single" collapsible className="space-y-4">
                  <AccordionItem value="item-1">
                    <AccordionTrigger className="w-full">
                      <div className="flex flex-row items-center justify-start ml-3 ">
                        <MenuSquareIcon className="mr-4 " />
                        <span>Category</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-2 ">
                      {category.map((item) => (
                        <NavLink
                          key={item.title}
                          to={item.url}
                          className={({ isActive }) =>
                            isActive
                              ? "bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 text-white "
                              : "bg-transparent hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 "
                          }
                        >
                          {({ isActive }) => (
                            <SidebarMenuButton
                              className={`flex items-center space-x-2  py-2 px-3 rounded-md shadow-sm mb-1  duration-150 ${isActive
                                ? "bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white hover:text-white"
                                : "bg-transparent hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100"
                                }`}
                            >
                              <item.icon />
                              <span>{item.title}</span>
                            </SidebarMenuButton>
                          )}
                        </NavLink>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </SidebarMenuItem>

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="flex items-center space-x-2 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 py-2 px-3 rounded-md">
              <SignedIn>
                <UserButton />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {user ? user.username || user.primaryEmailAddress.emailAddress : ""}
                </p>
              </SignedIn>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>

  )
}
