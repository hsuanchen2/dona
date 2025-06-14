import { Metadata } from "next";
import Contact from "./Contact";
export async function generateMetadata(): Promise<Metadata> {
  try {
    return {
      title: "聯絡我們 | dona.tw",
      description: "聯絡我們 | dona.tw",
    };
  } catch (error) {
    console.error("Metadata generation error:", error);
    return {
      title: "聯絡我們",
      description: "聯絡我們 | dona.tw",
    };
  }
}

export default function Page() {
  return <Contact />;
}
