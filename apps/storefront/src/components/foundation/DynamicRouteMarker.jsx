import { connection } from "next/server";

export async function DynamicRouteMarker() {
  await connection();
  return null;
};