import React, { useEffect, useState } from 'react'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { useNavigate } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import useToken from '@/hooks/useToken'

 function AuthLayout({ children }) {
    const [progress, setProgress] = useState(0)
    const location = useLocation()
    const {token , loading} =  useToken()
    const navigate = useNavigate()
    const { toast } = useToast()

    // Fetch token on mount
    useEffect(() => {
        const handleAuth = async () => {
            setProgress(30);

            if (token) {
                setProgress(70);

                if (location.pathname === "/") {
                    navigate("/todo");
                    toast({
                        title: "Signed In",
                        description: "You are signed in",
                        variant: "default",
                    });
                }
            } else {
                navigate("/");
                toast({
                    title: "Signed Out",
                    description: "You are signed out, please sign in to continue",
                    variant: "destructive",
                });
            }

           
        };

        handleAuth();
    }, [token, location.pathname, navigate, toast]);



    return loading ? (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <Progress
                value={progress}
                className="w-3/4 h-2 bg-gray-200 rounded-lg"
                indicatorClass="bg-indigo-600"
            />
        </div>
    ) : (
        <>{children}</>
    )
}

export default AuthLayout
