import { useMemo } from "react";
import { eventsData } from "../../data/eventsData.js";
import RainIntro from "../../components/ui/RainIntro.jsx";

const Moments = ({ images = [], title, subTitle }) => {
  const fallbackImages = useMemo(() => {
    return (eventsData?.events || []).flatMap((event) =>
      (event.thumbs || event.images || []).slice(0, 3)
    );
  }, []);

  const imageList = images?.length ? images : fallbackImages;

  return (
    <RainIntro
      images={imageList}
      title={title}
      subTitle={subTitle}
      pinEnd="+=1200"
      cardClassName="w-24 h-24 sm:w-36 sm:h-36 md:w-44 md:h-44 rounded shadow-sm bg-gray-50"
      textContainerClassName="max-w-5xl"
      titleClassName="text-black syne-800 font-black tracking-tighter max uppercase text-4xl sm:text-7xl md:text-[5vw] leading-[0.88] mb-6"
      defaultAlt="Captured Moment"
    />
  );
};

export default Moments;
