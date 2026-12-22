import { getServerTranslations } from "@/i18n/server";
import getCurrentUser from "@/app/actions/getCurrentUser";
import ClientOnly from "@/components/ClientOnly";
import EmptyState from "@/components/EmptyState";
import ProfileClient from "./ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const currentUser = await getCurrentUser();
  const t = getServerTranslations("EmptyState");

  if (!currentUser) {
    return (
      <ClientOnly>
        <EmptyState
          title={t("unauthorizedTitle")}
          subtitle={t("unauthorizedSubtitle")}
        />
      </ClientOnly>
    );
  }

  return (
    <ClientOnly>
      <ProfileClient currentUser={currentUser} />
    </ClientOnly>
  );
}
