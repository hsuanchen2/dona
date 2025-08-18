import { ContactForm } from "@/types/contactForm/ContactForm";
import { getApiBaseUrl } from "@/utils/gloabl/apiConfig";

const baseUrl = getApiBaseUrl();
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
