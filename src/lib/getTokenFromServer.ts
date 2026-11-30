// import { headers } from "next/headers";
// import { auth } from "./auth";

// export const getTokenFromServer = async () => {
//   const jwtToken = await auth.api.getToken({
//     headers: await headers(),
//   });
//   const token = jwtToken?.token;

//   return token;
// };

import { headers } from "next/headers";
import { auth } from "./auth";

export const getTokenFromServer = async () => {
  try {
    const jwtToken = await auth.api.getToken({
      headers: await headers(),
    });

    const token = jwtToken?.token;

    if (!token) {
      console.log("No active session or JWT token found.");
      return null;
    }

    return token;
  } catch (error) {
    console.error("Failed to get JWT token:", error);
    return null;
  }
};
