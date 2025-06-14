import { ContactForm } from "@/types/contactForm/ContactForm";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
export const submitContactForm = async (body: ContactForm) => {
  return await fetch(`${baseUrl}/feedback`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
};
