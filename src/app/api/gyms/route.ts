import gyms from "../../../../public/gyms.json";
export const dynamic = "force-static";
export function GET() {
  return Response.json(gyms);
}
