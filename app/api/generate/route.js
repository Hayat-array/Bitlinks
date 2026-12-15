import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { normalizeDestination, normalizeSlug } from "@/lib/short-links.mjs";

// POST /api/generate — create a new short URL (tied to logged-in user)
export async function POST(request) {
  try {
    const body = await request.json();
    const { userEmail } = body;
    const url = normalizeDestination(body.url);
    const shorturl = normalizeSlug(body.shorturl);

    if (!url || !shorturl) {
      return NextResponse.json(
        { success: false, message: "Enter a valid http(s) URL and a 3–64 character back-half (letters, numbers, - or _). Reserved routes cannot be used." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("bitlinks");
    const collection = db.collection("url");

    // Check if the short URL is already taken
    const existing = await collection.findOne({ shorturl });
    if (existing) {
      return NextResponse.json({ success: false, error: true, message: "Short URL already exists! Choose another." }, { status: 409 });
    }

    await collection.insertOne({
      url,
      shorturl,
      userEmail: userEmail || null,   // link to user
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, error: false, shorturl, message: "URL Generated Successfully!" }, { status: 201 });
  } catch (err) {
    console.error("Short URL creation failed", err);
    return NextResponse.json({ success: false, error: true, message: "Unable to save the link. Please try again." }, { status: 500 });
  }
}

// GET /api/generate?email=user@example.com — fetch all URLs for a user
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json({ success: false, message: "Email is required." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("bitlinks");
    const urls = await db
      .collection("url")
      .find({ userEmail: email })
      .sort({ createdAt: -1 })
      .toArray();

    // Strip MongoDB _id for cleanliness
    const cleaned = urls.map(({ _id, ...rest }) => rest);
    return NextResponse.json({ success: true, urls: cleaned });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}