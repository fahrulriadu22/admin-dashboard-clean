import { useState, useEffect } from "react";
import { createClient } from "../utils/supabase/client";
import { User } from "@supabase/supabase-js";

export interface CurrentUser {
   id: string;
   email?: string;
   user_metadata?: {
      full_name?: string;
      name?: string;
   };
   app_metadata?: {
      provider?: string;
   };
}

export function useCurrentUser() {
   const [user, setUser] = useState<CurrentUser | null>(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      const supabase = createClient();

      // Get initial user
      const getUser = async () => {
         try {
            const {
               data: { user },
               error,
            } = await supabase.auth.getUser();

            if (error) {
               setError(error.message);
               return;
            }

            if (user) {
               setUser({
                  id: user.id,
                  email: user.email,
                  user_metadata: user.user_metadata,
                  app_metadata: user.app_metadata,
               });
            }
         } catch (err) {
            setError(
               err instanceof Error ? err.message : "Failed to fetch user"
            );
         } finally {
            setLoading(false);
         }
      };

      getUser();

      // Listen for auth changes
      const {
         data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
         if (session?.user) {
            setUser({
               id: session.user.id,
               email: session.user.email,
               user_metadata: session.user.user_metadata,
               app_metadata: session.user.app_metadata,
            });
         } else {
            setUser(null);
         }
         setLoading(false);
      });

      return () => subscription.unsubscribe();
   }, []);

   return { user, loading, error };
}
