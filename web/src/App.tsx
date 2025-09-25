import {Navbar} from "./components/navbar";
import {createBrowserRouter, Outlet, RouterProvider} from "react-router-dom";
import {HomePage} from "./pages/home-page";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {ReactQueryDevtools} from "@tanstack/react-query-devtools";
import {ChatUIProvider} from "./contexts/ChatContext";

const router = createBrowserRouter([
    {
        path: "/",
        element: (
            <>
                <Navbar />
                <div className={"px-8 pt-4 pb-16"}>
                    <Outlet />
                </div>
            </>
        ),
        children: [
            {
                path: "/",
                element: <HomePage />,
            },
        ]
    }
]);

function App() {
    return <QueryClientProvider client={new QueryClient()}>
        <ChatUIProvider>
            <RouterProvider router={router} />
            <ReactQueryDevtools />
        </ChatUIProvider>
    </QueryClientProvider>
}

export default App;
