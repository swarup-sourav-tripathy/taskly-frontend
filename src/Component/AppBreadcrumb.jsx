import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { useLocation } from "react-router-dom";
import { Link } from "react-router-dom";
import { useTheme } from "@/components/theme-provider";

const routeLabels = {
    "/": "Home",
    "/calendar": "Calendar",
    "/user": "User",
    "/starredtask": "Starred Task",
    "/todo":"Task"
};

const formatSegment = (segment) => {
    return segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase();
};

const matchRoutePattern = (pathname, routes) => {
    for (const route in routes) {
        const pattern = route.replace(/:id/g, "([^/]+)");
        const regex = new RegExp(`^${pattern}$`);
        if (regex.test(pathname)) {
            return routes[route];
        }
    }
    return null;
};

function Appbreadcrumb() {
    const location = useLocation();
    const pathSegments = location.pathname.split("/").filter(Boolean);
    const { theme } = useTheme()

    if (location.pathname === "/") {
        pathSegments.unshift("");
    }

    const breadcrumbs = pathSegments.map((segment, index) => {
        const href = `/${pathSegments.slice(0, index + 1).join("/")}`;
        const routeLabel = matchRoutePattern(href, routeLabels);
        const label = routeLabel || formatSegment(segment);

        return { href, label };
    });

    return (
        <div className={`px-4 py-2 ${theme === "dark" ? "dark" : ""}`}>
            <Breadcrumb>
                <BreadcrumbList>
                    {breadcrumbs.map((breadcrumb, index) => (
                        <BreadcrumbItem key={index}>
                            {/* First item is plain text, others are links */}
                            {index === 0 ? (
                                <span className="text-gray-600 dark:text-gray-600">
                                    {breadcrumb.label}
                                </span>
                            ) : (
                                <BreadcrumbLink asChild>
                                    <Link
                                        to={breadcrumb.href}
                                        className="text-gray-600 hover:text-blue-500 dark:text-gray-600 dark:hover:text-blue-400 transition-colors duration-200"
                                    >
                                        {breadcrumb.label}
                                    </Link>
                                </BreadcrumbLink>
                            )}
                            {index < breadcrumbs.length - 1 && (
                                <BreadcrumbSeparator className="text-gray-400 mx-2" />
                            )}
                        </BreadcrumbItem>
                    ))}
                </BreadcrumbList>
            </Breadcrumb>
        </div>
    );
}

export default Appbreadcrumb;