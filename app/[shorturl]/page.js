import { redirect } from "next/navigation";
import clientPromise from "@/lib/mongodb";

export default async function Page({ params }) {
  const { shorturl } = await params;
  const client = await clientPromise;
  const doc = await client.db("bitlinks").collection("url").findOne({ shorturl });

  if (doc?.url) {
    redirect(doc.url);
  }
  // Never redirect to an undefined NEXT_PUBLIC_HOST URL.
  redirect("/");
}
