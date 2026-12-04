import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { ComponentsPreview } from "./ComponentsPreview";
import { Episodio1 } from "./Episodio1";
import { Episodio2 } from "./Episodio2";
import { Episodio3 } from "./Episodio3";
import { EP1_DURATION_SEC, EP1_FPS } from "./data/ep1Scenes";
import { EP2_DURATION_FRAMES, EP2_FPS } from "./data/ep2Scenes";
import { EP3_DURATION_FRAMES, EP3_FPS } from "./data/ep3Scenes";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="Episodio1"
        component={Episodio1}
        durationInFrames={EP1_DURATION_SEC * EP1_FPS}
        fps={EP1_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Episodio2"
        component={Episodio2}
        durationInFrames={EP2_DURATION_FRAMES}
        fps={EP2_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Episodio3"
        component={Episodio3}
        durationInFrames={EP3_DURATION_FRAMES}
        fps={EP3_FPS}
        width={1080}
        height={1920}
      />
      {/* Composição temporária para validar o visual dos componentes */}
      <Composition
        id="ComponentsPreview"
        component={ComponentsPreview}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
