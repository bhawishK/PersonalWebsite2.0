import { redirect } from "next/navigation";
import { isAdmin } from "../auth";
import Editor from "./Editor";
import sections from "./seed.json";
import source from "./source.json";

export const metadata = { title: "Résumé editor · Bhawish Kumar" };
export const dynamic = "force-dynamic";

export default async function ResumePage() {
  if (!(await isAdmin())) redirect("/personal");
  return <Editor sections={sections} source={source} />;
}

