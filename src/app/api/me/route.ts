import { getSessionMember } from "@/lib/session";

export async function GET() {
  const member = await getSessionMember();
  return Response.json(member && { name: member.name, role: member.role }, {
    headers: { "Cache-Control": "no-store" },
  });
}
