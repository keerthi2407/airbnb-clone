import { getRequestConfig } from "next-intl/server";
import { getMessages, getRequestLocale } from "./server";

export default getRequestConfig(async () => {
  const locale = getRequestLocale();
  const messages = getMessages(locale);

  return {
    locale,
    messages,
    timeZone: "Asia/Kolkata",
  };
});
