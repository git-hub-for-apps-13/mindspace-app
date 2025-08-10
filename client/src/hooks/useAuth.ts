import { useQuery } from "@tanstack/react-query";

interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
}

export function useAuth() {
  // Authentication completely disabled for development
  return {
    user: {
      id: 1,
      email: "dev@example.com",
      firstName: "Dev",
      lastName: "User"
    },
    isLoading: false,
    isAuthenticated: true,
    error: null,
  };
}