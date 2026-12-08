import { useMemo } from "react";
import { teams } from "../../data/teamsData.js";
import { TEAM_THUMBS } from "../../assets/images/Teams/index.js";
import RainIntro from "../../components/ui/RainIntro.jsx";

const TeamIntroData = {
  title: "MEET THE MINDS BEHIND REALXR",
  description:
    "The creators, builders, and spatial visionaries pushing the absolute boundaries of reality.",
};

const toRainImages = (list) =>
  list.flatMap((team) =>
    team.members.map((member) => ({
      id: `${team.id}-${member.name}`,
      name: member.name,
      role: member.role,
      url: member.img,
      thumb: TEAM_THUMBS[member.img] || member.img,
    }))
  );

const TEAM_RAIN_CONFIG = {
  scaleRange: [0.4, 1.1],
  durationRange: [9, 18],
  rotationRange: [-25, 25],
  fallRotationRange: [-20, 20],
  opacityRange: [0.25, 0.9],
  spawnY: -250,
  exitYOffset: 250,
};

const TeamIntro = ({ content }) => {
  const teamList = content && content.length ? content : teams;
  const rainImages = useMemo(() => toRainImages(teamList), [teamList]);

  return (
    <RainIntro
      images={rainImages}
      title={TeamIntroData.title}
      subTitle={TeamIntroData.description}
      pinEnd="+=1400"
      cardClassName="w-28 h-28 sm:w-36 sm:h-36 md:w-48 md:h-48 rounded-2xl shadow-xl bg-gray-100 border border-black/5"
      textContainerClassName="max-w-6xl"
      titleClassName="text-black syne-800 font-black tracking-tighter uppercase text-5xl sm:text-7xl md:text-[5vw] leading-[0.88] mb-6"
      defaultAlt="Team Member"
      rainConfig={TEAM_RAIN_CONFIG}
    />
  );
};

export default TeamIntro;
