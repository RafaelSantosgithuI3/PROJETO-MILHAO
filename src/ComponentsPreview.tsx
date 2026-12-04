import React from "react";
import { AbsoluteFill } from "remotion";
import { Astronaut } from "./components/Astronaut";
import { BackgroundBase, BackgroundVariant } from "./components/BackgroundBase";
import { BrokenAntenna, CoffeeMug, IntercomRadio, OxygenTank } from "./components/Props";
import { HELENA } from "./episodio1/helpers";

// Composição TEMPORÁRIA apenas para validar o visual dos componentes.

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      marginTop: 10,
      fontSize: 22,
      fontWeight: 800,
      color: "#1a1a1a",
      textAlign: "center",
      fontFamily: "Arial, sans-serif",
    }}
  >
    {children}
  </div>
);

const backgrounds: { variant: BackgroundVariant; alert: boolean; label: string }[] = [
  { variant: "control-room", alert: false, label: "control-room" },
  { variant: "corridor", alert: false, label: "corridor" },
  { variant: "window-storm", alert: false, label: "window-storm" },
  { variant: "control-room", alert: true, label: "control-room + alertMode" },
];

export const ComponentsPreview: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#f3ead7"
      }}
    >
      {/* Linha 1: cenários */}
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "space-evenly",
        }}
      >
        {backgrounds.map((bg) => (
          <div key={bg.label}>
            <div
              style={{
                position: "relative",
                width: 440,
                height: 248,
                border: "4px solid #1a1a1a",
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              <BackgroundBase variant={bg.variant} alertMode={bg.alert} />
            </div>
            <Label>{bg.label}</Label>
          </div>
        ))}
      </div>

      {/* Linha 2: personagens e objetos */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "space-evenly",
          alignItems: "flex-end",
        }}
      >
        <div>
          <Astronaut suitColor="#f28c28" expression="normal" isTalking isWalking size={360} />
          <Label>normal · fala · anda</Label>
        </div>
        <div>
          <Astronaut suitColor="#f5f5f5" expression="scared" hasHelmet size={360} />
          <Label>scared · capacete</Label>
        </div>
        <div>
          <Astronaut suitColor="#3a86ff" expression="sad" isTalking facing="left" size={360} />
          <Label>sad · fala · esquerda</Label>
        </div>
        <div>
          <Astronaut {...HELENA} expression="normal" facing="left" size={360} />
          <Label>Dra. Helena</Label>
        </div>
        <div>
          <IntercomRadio isBlinking size={190} />
          <Label>IntercomRadio</Label>
        </div>
        <div>
          <CoffeeMug size={190} />
          <Label>CoffeeMug</Label>
        </div>
        <div>
          <OxygenTank size={230} />
          <Label>OxygenTank</Label>
        </div>
        <div>
          <BrokenAntenna size={220} />
          <Label>BrokenAntenna</Label>
        </div>
      </div>
    </AbsoluteFill>
  );
};
