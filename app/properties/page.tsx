import { getServerTranslations } from "@/i18n/server";
import ClientOnly from "@/components/ClientOnly";
import EmptyState from "@/components/EmptyState";
import getCurrentUser from "../actions/getCurrentUser";
import getListings from "../actions/getListings";
import PropertiesClient from "./PropertiesClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = {};

const PropertiesPage = async (props: Props) => {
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

  const listings = await getListings({ userId: currentUser.id });

  if (listings.length === 0) {
    return (
      <ClientOnly>
        <EmptyState
          title={t("noPropertiesTitle")}
          subtitle={t("noPropertiesSubtitle")}
        />
      </ClientOnly>
    );
  }
  return (
    <ClientOnly>
      <PropertiesClient listings={listings} currentUser={currentUser} />
    </ClientOnly>
  );
};

export default PropertiesPage;
