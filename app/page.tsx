import { getPublicWebsiteData } from "@/lib/cms";
import { EdexWorkspace } from "@/components/edex/EdexWorkspace";

export default async function Home() {
  const {
    settings,
    projects,
    skills,
    education,
    certificates,
    participations,
    experiments,
    interests,
    musicTracks,
  } = await getPublicWebsiteData();

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#050505]">
      <EdexWorkspace
        settings={settings}
        projects={projects}
        skills={skills}
        education={education}
        certificates={certificates}
        participations={participations}
        experiments={experiments}
        interests={interests}
        musicTracks={musicTracks}
      />
    </main>
  );
}
