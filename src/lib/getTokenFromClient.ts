// import { authClient } from "./auth-client";

// export const getTokenFromClient = async () => {
//   const { data } = await authClient.token();

//   const token = data?.token;
//   return token;
// };

import { authClient } from "./auth-client";

export const getTokenFromClient = async () => {
  try {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      console.log("No active session or JWT token found.");
      return null;
    }

    return data.token;
  } catch (error) {
    console.error("Failed to get JWT token:", error);
    return null;
  }
};
