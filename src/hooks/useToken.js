import { useAuth, useUser } from "@clerk/clerk-react";
import { useCallback, useEffect, useState } from "react";

function useToken () {
  const { getToken } = useAuth();
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, isSignedIn } = useUser();

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const fetchedToken = await getToken();
        setToken(fetchedToken);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch token:", error);
        setLoading(false);
      }
    };

    fetchToken();
  }, [isSignedIn ,getToken]);
 
  return {getToken, token , loading};
}

export default useToken;
