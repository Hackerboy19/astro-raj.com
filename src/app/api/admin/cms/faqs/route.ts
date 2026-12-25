import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { audit } from "@/lib/admin/audit";
import { requirePermission } from "@/lib/admin/auth";
import { cleanFaqs, getFaqDoc, publishFaqs, restoreFaqVersion, saveFaqDraft } from "@/lib/cms/faqs";

const deny = () => NextResponse.json({ message: "Not authorised." }, { status: 401 });
const failed = (e: unknown) =>
  NextResponse.json({ message: e instanceof Error ? e.message : "Could not save." }, { status: 503 });

export async function GET() {
  if (!(await requirePermission("content:edit"))) return deny();
  return NextResponse.json(await getFaqDoc());
}

export async function PUT(req: Request) {
  const user = await requirePermission("content:edit");
  if (!user) return deny();
  const items = cleanFaqs((await req.json().catch(() => ({}))).items);
  if (!items) return NextResponse.json({ message: "Each FAQ needs a question and an answer." }, { status: 422 });
  try {
    await saveFaqDraft(items);
  } catch (e) {
    return failed(e);
  }
  await audit(user.username, "Saved FAQ draft", "cms/faqs");
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  const user = await requirePermission("content:edit");
  if (!user) return deny();
  const body = await req.json().catch(() => ({}));
  try {
    if (body.action === "publish") {
      await publishFaqs(user.name);
      revalidatePath("/");
      await audit(user.username, "Published FAQs", "cms/faqs");
    } else if (body.action === "restore" && Number.isInteger(body.index)) {
      if (!(await restoreFaqVersion(body.index))) return NextResponse.json({ message: "Version not found." }, { status: 404 });
      await audit(user.username, `Restored FAQ version ${body.index + 1} to draft`, "cms/faqs");
    } else {
      return NextResponse.json({ message: "Unknown action." }, { status: 400 });
    }
  } catch (e) {
    return failed(e);
  }
  return NextResponse.json({ ok: true });
}
