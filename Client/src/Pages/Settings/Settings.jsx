import { useParams } from "react-router";
import { SplitLayout } from "@/Components/common";
import SettingsMenu from "./molecules/SettingsMenu";
import SettingsPanel from "./molecules/SettingsPanel";
import { SETTINGS_SECTIONS } from "./utils/sections";

/** The open section comes from the URL. Desktop shows the first one by default. */
export default function Settings() {
  const { section: sectionKey } = useParams();
  const openSection = SETTINGS_SECTIONS.find(
    (section) => section.key === sectionKey,
  );
  const section = openSection ?? SETTINGS_SECTIONS[0];

  return (
    <SplitLayout
      showDetail={Boolean(openSection)}
      detailKey={section.key}
      sidebar={
        !section.fullPage && (
          <SettingsMenu sections={SETTINGS_SECTIONS} activeKey={section.key} />
        )
      }
    >
      {section.fullPage ? (
        <section.Component />
      ) : (
        <SettingsPanel section={section} />
      )}
    </SplitLayout>
  );
}
